import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { Store } from './store.js';
import { createApp, classifyBloodPressure } from './index.js';

async function fixture() {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'cuida-test-'));
  const store = await new Store(path.join(directory, 'db.json')).init();
  const server = createApp(store).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  return { store, base, close: () => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }) };
}

async function call(base, route, method = 'GET', body) {
  const response = await fetch(`${base}${route}`, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  return { status: response.status, body: response.status === 204 ? null : await response.json() };
}

test('classifica tensão normal, elevada, baixa e crise', () => {
  assert.equal(classifyBloodPressure(120, 80).level, 'normal');
  assert.equal(classifyBloodPressure(145, 85).level, 'high');
  assert.equal(classifyBloodPressure(85, 55).level, 'low');
  assert.equal(classifyBloodPressure(185, 125).level, 'emergency');
});

test('atualiza o perfil e rejeita dados inválidos', async () => {
  const { base, close } = await fixture();
  const valid = await call(base, '/api/elder', 'PUT', { name: 'António Costa', birthDate: '1940-02-10', phone: '912 345 678', address: 'Porto', conditions: '', notes: '' });
  assert.equal(valid.status, 200);
  assert.equal(valid.body.name, 'António Costa');
  const invalid = await call(base, '/api/elder', 'PUT', { name: '', birthDate: '1940-02-10', phone: 'abc', address: '' });
  assert.equal(invalid.status, 400);
  await close();
});

test('adiciona contactos por prioridade e remove', async () => {
  const { base, close } = await fixture();
  const created = await call(base, '/api/contacts', 'POST', { name: 'Rita Costa', relationship: 'Neta', phone: '916 222 333', email: '', priority: 1 });
  assert.equal(created.status, 201);
  const state = await call(base, '/api/state');
  assert.equal(state.body.contacts.length, 3);
  assert.ok(state.body.contacts.some((contact) => contact.name === 'Rita Costa'));
  assert.deepEqual(state.body.contacts.map((contact) => contact.priority), [1, 1, 2]);
  const removed = await call(base, `/api/contacts/${created.body.id}`, 'DELETE');
  assert.equal(removed.status, 204);
  await close();
});

test('regista medição válida e valida limites', async () => {
  const { base, close } = await fixture();
  const created = await call(base, '/api/readings', 'POST', { systolic: 142, diastolic: 91, pulse: 76 });
  assert.equal(created.status, 201);
  assert.equal(created.body.classification.level, 'high');
  const invalid = await call(base, '/api/readings', 'POST', { systolic: 999, diastolic: 80, pulse: 70 });
  assert.equal(invalid.status, 400);
  await close();
});

test('deteta queda, notifica contactos e resolve sem duplicar alerta ativo', async () => {
  const { base, close } = await fixture();
  const fall = await call(base, '/api/falls/simulate', 'POST', {});
  assert.equal(fall.status, 201);
  assert.equal(fall.body.notifications.length, 2);
  assert.equal((await call(base, '/api/falls/simulate', 'POST', {})).status, 409);
  const resolved = await call(base, `/api/falls/${fall.body.id}/resolve`, 'POST', { outcome: 'false_alarm' });
  assert.equal(resolved.status, 200);
  assert.equal(resolved.body.status, 'false_alarm');
  await close();
});


test('alterna entre as duas configurações da linha de produto', async () => {
  const { base, close } = await fixture();
  const home = await call(base, '/api/configuration', 'PUT', { configuration: 'home' });
  assert.equal(home.status, 200);
  assert.equal(home.body.configuration, 'home');
  const institution = await call(base, '/api/configuration', 'PUT', { configuration: 'institution' });
  assert.equal(institution.body.configuration, 'institution');
  assert.equal((await call(base, '/api/configuration', 'PUT', { configuration: 'invalid' })).status, 400);
  await close();
});

test('liberta medicação, regista recolha e impede dose duplicada', async () => {
  const { base, close } = await fixture();
  const medication = await call(base, '/api/medications', 'POST', { name: 'Vitamina D', dose: '1000 UI', schedule: '09:00', stock: 2 });
  assert.equal(medication.status, 201);
  const dispense = await call(base, `/api/medications/${medication.body.id}/dispense`, 'POST', {});
  assert.equal(dispense.status, 201);
  assert.equal((await call(base, `/api/medications/${medication.body.id}/dispense`, 'POST', {})).status, 409);
  const resolved = await call(base, `/api/dispenses/${dispense.body.id}/resolve`, 'POST', { outcome: 'taken' });
  assert.equal(resolved.body.status, 'taken');
  await close();
});

test('deteta risco doméstico, fecha válvula e desliga fogão', async () => {
  const { base, close } = await fixture();
  const incident = await call(base, '/api/safety/simulate', 'POST', { type: 'gas' });
  assert.equal(incident.status, 201);
  let state = await call(base, '/api/state');
  assert.equal(state.body.safety.gasValveOpen, false);
  assert.equal(state.body.safety.stoveOn, false);
  const resolved = await call(base, `/api/safety/${incident.body.id}/resolve`, 'POST', {});
  assert.equal(resolved.body.status, 'resolved');
  state = await call(base, '/api/state');
  assert.equal(state.body.safety.sensors.gasPpm, 0);
  await close();
});

test('regista sinais vitais e assinala anomalia', async () => {
  const { base, close } = await fixture();
  const normal = await call(base, '/api/vitals', 'POST', { heartRate: 74, oxygen: 98, temperature: 36.6 });
  assert.equal(normal.body.anomaly, false);
  const anomaly = await call(base, '/api/vitals', 'POST', { heartRate: 128, oxygen: 89, temperature: 38.2 });
  assert.equal(anomaly.body.anomaly, true);
  assert.equal((await call(base, '/api/vitals', 'POST', { heartRate: 999, oxygen: 98, temperature: 36.5 })).status, 400);
  await close();
});

test('partilha dados mínimos com consentimento e reconcilia resposta externa', async () => {
  const { base, close } = await fixture();
  const denied = await call(base, '/api/emergencies', 'POST', { reason: 'Queda confirmada', consent: false });
  assert.equal(denied.status, 400);
  const emergency = await call(base, '/api/emergencies', 'POST', { reason: 'Queda confirmada', consent: true });
  assert.equal(emergency.status, 201);
  assert.ok(emergency.body.reference.startsWith('EMS-'));
  assert.deepEqual(Object.keys(emergency.body.sharedData), ['name', 'conditions', 'location']);
  const acknowledged = await call(base, `/api/emergencies/${emergency.body.id}/acknowledge`, 'POST', {});
  assert.equal(acknowledged.body.status, 'acknowledged');
  await close();
});
