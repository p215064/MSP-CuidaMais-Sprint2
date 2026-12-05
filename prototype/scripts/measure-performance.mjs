import { createApp } from '../server/index.js';
import { Store } from '../server/store.js';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const temporary = path.join(root, 'server', 'data', 'performance-run');
await mkdir(temporary, { recursive: true });
const store = await new Store(path.join(temporary, 'db.json')).init();
const server = createApp(store).listen(0, '127.0.0.1');
await new Promise((resolve) => server.once('listening', resolve));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

async function measure(url, options, count) {
  const durations = [];
  for (let index = 0; index < count; index += 1) {
    const start = performance.now();
    const response = await fetch(`${base}${url}`, options);
    await response.json();
    if (!response.ok) throw new Error(`${response.status} em ${url}`);
    durations.push(performance.now() - start);
  }
  durations.sort((a, b) => a - b);
  return {
    samples: count,
    medianMs: Number(durations[Math.floor(count * 0.5)].toFixed(2)),
    p95Ms: Number(durations[Math.min(count - 1, Math.ceil(count * 0.95) - 1)].toFixed(2)),
    maxMs: Number(durations[count - 1].toFixed(2)),
  };
}

try {
  const results = {
    scope: 'API local, operações síncronas, sem dispositivos nem serviços externos',
    measurements: {
      fallAlert: null,
      bloodPressureReading: await measure('/api/readings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ systolic: 128, diastolic: 78, pulse: 72 }) }, 60),
      vitalReading: await measure('/api/vitals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ heartRate: 72, oxygen: 97, temperature: 36.5 }) }, 60),
    },
  };
  const fallDurations = [];
  for (let index = 0; index < 30; index += 1) {
    const start = performance.now();
    const response = await fetch(`${base}/api/falls/simulate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    const fall = await response.json();
    fallDurations.push(performance.now() - start);
    await fetch(`${base}/api/falls/${fall.id}/resolve`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ outcome: 'false_alarm' }) });
  }
  fallDurations.sort((a, b) => a - b);
  results.measurements.fallAlert = {
    samples: 30,
    medianMs: Number(fallDurations[15].toFixed(2)),
    p95Ms: Number(fallDurations[28].toFixed(2)),
    maxMs: Number(fallDurations[29].toFixed(2)),
  };
  results.targetCheck = {
    fallAlertUnder2000Ms: results.measurements.fallAlert.p95Ms < 2000,
    bloodPressureUnder1000Ms: results.measurements.bloodPressureReading.p95Ms < 1000,
    vitalReadingUnder1000Ms: results.measurements.vitalReading.p95Ms < 1000,
  };
  const output = path.join(root, '..', 'images', 'prototype', 'desempenho.json');
  await writeFile(output, JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
} finally {
  await new Promise((resolve) => server.close(resolve));
  await rm(temporary, { recursive: true, force: true });
}
