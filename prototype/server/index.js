import express from 'express';
import { randomUUID } from 'node:crypto';
import { Store } from './store.js';

export function classifyBloodPressure(systolic, diastolic) {
  if (systolic >= 180 || diastolic >= 120) return { level: 'emergency', label: 'Crise hipertensiva', color: 'red' };
  if (systolic >= 140 || diastolic >= 90) return { level: 'high', label: 'Tensão elevada', color: 'amber' };
  if (systolic < 90 || diastolic < 60) return { level: 'low', label: 'Tensão baixa', color: 'blue' };
  return { level: 'normal', label: 'Dentro dos valores de referência', color: 'green' };
}

export function hasVitalAnomaly({ heartRate, oxygen, temperature }) {
  return heartRate < 50 || heartRate > 110 || oxygen < 92 || temperature < 35 || temperature >= 38;
}

const text = (value, max = 300) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;
const phone = (value) => typeof value === 'string' && /^[+\d][\d\s()-]{7,19}$/.test(value);
const date = (value) => typeof value === 'string' && !Number.isNaN(Date.parse(value));
const integer = (value, min, max) => Number.isInteger(Number(value)) && Number(value) >= min && Number(value) <= max;
const now = () => new Date().toISOString();

export function createApp(store) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Cuida+ API', sprint: 2 }));
  app.get('/api/state', (_req, res) => res.json(store.state));

  app.put('/api/configuration', async (req, res) => {
    if (!['home', 'institution'].includes(req.body.configuration)) return res.status(400).json({ error: 'Escolha a configuração Casa ou Instituição.' });
    store.state.configuration = req.body.configuration;
    await store.save();
    res.json({ configuration: store.state.configuration });
  });

  app.put('/api/elder', async (req, res) => {
    const { name, birthDate, phone: contactPhone, address, conditions = '', notes = '' } = req.body;
    if (!text(name, 120) || !date(birthDate) || !phone(contactPhone) || !text(address, 250)) return res.status(400).json({ error: 'Preencha nome, data de nascimento, telefone e morada com valores válidos.' });
    if (new Date(birthDate) >= new Date()) return res.status(400).json({ error: 'A data de nascimento deve ser anterior à data atual.' });
    store.state.elder = { ...store.state.elder, name: name.trim(), birthDate, phone: contactPhone.trim(), address: address.trim(), conditions: conditions.trim(), notes: notes.trim() };
    await store.save();
    res.json(store.state.elder);
  });

  app.post('/api/contacts', async (req, res) => {
    const { name, relationship, phone: contactPhone, email = '', priority } = req.body;
    if (!text(name, 120) || !text(relationship, 80) || !phone(contactPhone) || ![1, 2, 3].includes(Number(priority))) return res.status(400).json({ error: 'Indique nome, parentesco, telefone válido e prioridade entre 1 e 3.' });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'O email não é válido.' });
    const contact = { id: randomUUID(), name: name.trim(), relationship: relationship.trim(), phone: contactPhone.trim(), email: email.trim(), priority: Number(priority) };
    store.state.contacts.push(contact);
    store.state.contacts.sort((a, b) => a.priority - b.priority);
    await store.save();
    res.status(201).json(contact);
  });

  app.delete('/api/contacts/:id', async (req, res) => {
    const index = store.state.contacts.findIndex((item) => item.id === req.params.id);
    if (index < 0) return res.status(404).json({ error: 'Contacto não encontrado.' });
    store.state.contacts.splice(index, 1);
    await store.save();
    res.status(204).end();
  });

  app.post('/api/readings', async (req, res) => {
    const systolic = Number(req.body.systolic);
    const diastolic = Number(req.body.diastolic);
    const pulse = Number(req.body.pulse);
    if (!integer(systolic, 50, 260) || !integer(diastolic, 30, 180) || !integer(pulse, 30, 220)) return res.status(400).json({ error: 'Verifique os valores de sistólica, diastólica e pulso.' });
    const reading = { id: randomUUID(), systolic, diastolic, pulse, measuredAt: now() };
    store.state.readings.unshift(reading);
    await store.save();
    res.status(201).json({ ...reading, classification: classifyBloodPressure(systolic, diastolic) });
  });

  app.post('/api/falls/simulate', async (_req, res) => {
    const active = store.state.falls.find((fall) => fall.status === 'active');
    if (active) return res.status(409).json({ error: 'Já existe um alerta de queda ativo.', fall: active });
    const fall = {
      id: randomUUID(), detectedAt: now(), status: 'active', source: 'Acelerómetro (simulação)',
      confidence: 0.96, location: 'Sala de estar',
      notifications: store.state.contacts.map((contact) => ({ contactId: contact.id, name: contact.name, channel: 'SMS simulado', status: 'sent' }))
    };
    store.state.falls.unshift(fall);
    await store.save();
    res.status(201).json(fall);
  });

  app.post('/api/falls/:id/resolve', async (req, res) => {
    const fall = store.state.falls.find((item) => item.id === req.params.id);
    if (!fall) return res.status(404).json({ error: 'Alerta não encontrado.' });
    if (fall.status !== 'active') return res.status(409).json({ error: 'Este alerta já foi encerrado.' });
    const outcome = req.body.outcome;
    if (!['confirmed', 'false_alarm'].includes(outcome)) return res.status(400).json({ error: 'Indique se foi queda confirmada ou falso alarme.' });
    fall.status = outcome;
    fall.resolvedAt = now();
    await store.save();
    res.json(fall);
  });

  app.post('/api/medications', async (req, res) => {
    const { name, dose, schedule } = req.body;
    const stock = Number(req.body.stock);
    if (!text(name, 100) || !text(dose, 40) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(schedule || '') || !integer(stock, 0, 500)) return res.status(400).json({ error: 'Indique medicamento, dose, horário válido e stock entre 0 e 500.' });
    const medication = { id: randomUUID(), name: name.trim(), dose: dose.trim(), schedule, stock, active: true };
    store.state.medications.push(medication);
    store.state.medications.sort((a, b) => a.schedule.localeCompare(b.schedule));
    await store.save();
    res.status(201).json(medication);
  });

  app.post('/api/medications/:id/dispense', async (req, res) => {
    const medication = store.state.medications.find((item) => item.id === req.params.id);
    if (!medication) return res.status(404).json({ error: 'Medicamento não encontrado.' });
    if (medication.stock <= 0) return res.status(409).json({ error: 'Não existe stock disponível. É necessário pedir reposição.' });
    if (store.state.dispenses.some((item) => item.medicationId === medication.id && item.status === 'pending')) return res.status(409).json({ error: 'Já existe uma dose deste medicamento por recolher.' });
    medication.stock -= 1;
    const dispense = { id: randomUUID(), medicationId: medication.id, medicationName: medication.name, dose: medication.dose, dispensedAt: now(), status: 'pending' };
    store.state.dispenses.unshift(dispense);
    await store.save();
    res.status(201).json(dispense);
  });

  app.post('/api/dispenses/:id/resolve', async (req, res) => {
    const dispense = store.state.dispenses.find((item) => item.id === req.params.id);
    if (!dispense) return res.status(404).json({ error: 'Registo de dose não encontrado.' });
    if (dispense.status !== 'pending') return res.status(409).json({ error: 'Esta dose já foi resolvida.' });
    if (!['taken', 'missed'].includes(req.body.outcome)) return res.status(400).json({ error: 'Indique recolha ou omissão da dose.' });
    dispense.status = req.body.outcome;
    dispense.resolvedAt = now();
    if (dispense.status === 'missed') dispense.notifications = store.state.contacts.map((contact) => ({ name: contact.name, channel: 'SMS simulado' }));
    await store.save();
    res.json(dispense);
  });

  app.post('/api/safety/simulate', async (req, res) => {
    if (!['gas', 'smoke'].includes(req.body.type)) return res.status(400).json({ error: 'Escolha uma simulação de gás ou fumo.' });
    if (store.state.safety.incidents.some((item) => item.status === 'active')) return res.status(409).json({ error: 'Já existe um incidente doméstico ativo.' });
    const type = req.body.type;
    store.state.safety.sensors = type === 'gas' ? { gasPpm: 180, smokeLevel: 0 } : { gasPpm: 0, smokeLevel: 85 };
    store.state.safety.gasValveOpen = false;
    store.state.safety.stoveOn = false;
    const incident = { id: randomUUID(), type, detectedAt: now(), status: 'active', actions: ['Válvula de gás fechada', 'Fogão desligado', 'Cuidador notificado (simulação)'] };
    store.state.safety.incidents.unshift(incident);
    await store.save();
    res.status(201).json(incident);
  });

  app.post('/api/safety/:id/resolve', async (req, res) => {
    const incident = store.state.safety.incidents.find((item) => item.id === req.params.id);
    if (!incident) return res.status(404).json({ error: 'Incidente não encontrado.' });
    if (incident.status !== 'active') return res.status(409).json({ error: 'Este incidente já foi resolvido.' });
    incident.status = 'resolved';
    incident.resolvedAt = now();
    store.state.safety.sensors = { gasPpm: 0, smokeLevel: 0 };
    await store.save();
    res.json(incident);
  });

  app.post('/api/vitals', async (req, res) => {
    const heartRate = Number(req.body.heartRate);
    const oxygen = Number(req.body.oxygen);
    const temperature = Number(req.body.temperature);
    if (!integer(heartRate, 30, 220) || !integer(oxygen, 50, 100) || typeof temperature !== 'number' || !Number.isFinite(temperature) || temperature < 30 || temperature > 45) return res.status(400).json({ error: 'Verifique frequência cardíaca, oxigénio e temperatura.' });
    const vital = { id: randomUUID(), heartRate, oxygen, temperature, measuredAt: now(), anomaly: hasVitalAnomaly({ heartRate, oxygen, temperature }) };
    store.state.vitals.unshift(vital);
    await store.save();
    res.status(201).json(vital);
  });

  app.post('/api/emergencies', async (req, res) => {
    if (req.body.consent !== true) return res.status(400).json({ error: 'É necessário autorizar a partilha dos dados mínimos.' });
    if (!text(req.body.reason, 160)) return res.status(400).json({ error: 'Descreva o motivo da emergência.' });
    if (store.state.emergencies.some((item) => item.status === 'sent')) return res.status(409).json({ error: 'Já existe um pedido à espera de resposta externa.' });
    const emergency = {
      id: randomUUID(), reference: `EMS-${randomUUID().slice(0, 8).toUpperCase()}`, reason: req.body.reason.trim(),
      createdAt: now(), status: 'sent', service: 'Serviço de emergência simulado',
      sharedData: { name: store.state.elder.name, conditions: store.state.elder.conditions, location: store.state.elder.address },
      fallId: req.body.fallId || null
    };
    store.state.emergencies.unshift(emergency);
    await store.save();
    res.status(201).json(emergency);
  });

  app.post('/api/emergencies/:id/acknowledge', async (req, res) => {
    const emergency = store.state.emergencies.find((item) => item.id === req.params.id);
    if (!emergency) return res.status(404).json({ error: 'Pedido de emergência não encontrado.' });
    if (emergency.status !== 'sent') return res.status(409).json({ error: 'Este pedido já foi confirmado.' });
    emergency.status = 'acknowledged';
    emergency.acknowledgedAt = now();
    emergency.externalMessage = 'Equipa atribuída. Resposta externa simulada.';
    await store.save();
    res.json(emergency);
  });

  app.post('/api/reset', async (_req, res) => res.json(await store.reset()));
  app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({ error: 'Ocorreu um erro interno. Tente novamente.' });
  });
  return app;
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());
if (isMain) {
  const store = await new Store().init();
  const port = Number(process.env.API_PORT || 3001);
  createApp(store).listen(port, '127.0.0.1', () => console.log(`Cuida+ API: http://127.0.0.1:${port}`));
}
