import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultFile = path.join(dirname, 'data', 'db.json');

export const initialState = () => ({
  configuration: 'institution',
  elder: {
    id: 'elder-1', name: 'Maria Silva', birthDate: '1946-05-12',
    phone: '912 345 678', address: 'Rua das Flores, 12, Porto',
    conditions: 'Hipertensão', notes: 'Usa andarilho. Prefere contacto telefónico.'
  },
  contacts: [
    { id: 'contact-1', name: 'Ana Silva', relationship: 'Filha', phone: '913 456 789', email: 'ana.silva@example.com', priority: 1 },
    { id: 'contact-2', name: 'João Silva', relationship: 'Filho', phone: '914 567 890', email: 'joao.silva@example.com', priority: 2 }
  ],
  readings: [
    { id: 'reading-1', systolic: 128, diastolic: 78, pulse: 72, measuredAt: '2026-10-25T08:30:00.000Z' },
    { id: 'reading-2', systolic: 135, diastolic: 82, pulse: 75, measuredAt: '2026-10-24T18:15:00.000Z' },
    { id: 'reading-3', systolic: 131, diastolic: 80, pulse: 70, measuredAt: '2026-10-24T08:20:00.000Z' }
  ],
  falls: [],
  medications: [
    { id: 'med-1', name: 'Lisinopril', dose: '10 mg', schedule: '08:00', stock: 12, active: true },
    { id: 'med-2', name: 'Metformina', dose: '500 mg', schedule: '12:30', stock: 20, active: true }
  ],
  dispenses: [],
  safety: {
    gasValveOpen: true,
    stoveOn: true,
    sensors: { gasPpm: 0, smokeLevel: 0 },
    incidents: []
  },
  vitals: [
    { id: 'vital-1', heartRate: 72, oxygen: 97, temperature: 36.5, measuredAt: '2026-12-05T08:30:00.000Z', anomaly: false }
  ],
  emergencies: []
});

export class Store {
  constructor(file = process.env.DB_FILE || defaultFile) {
    this.file = file;
    this.state = initialState();
  }

  async init() {
    try {
      const saved = JSON.parse(await fs.readFile(this.file, 'utf8'));
      const base = initialState();
      this.state = { ...base, ...saved, safety: { ...base.safety, ...saved.safety } };
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await this.save();
    }
    return this;
  }

  async save() {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    const temporary = `${this.file}.tmp`;
    await fs.writeFile(temporary, JSON.stringify(this.state, null, 2));
    await fs.rename(temporary, this.file);
  }

  async reset() {
    this.state = initialState();
    await this.save();
    return this.state;
  }
}
