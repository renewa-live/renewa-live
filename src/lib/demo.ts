// In-memory backend for `npm run demo`. Sample records only; never part of a production build.
import { MATERIALS, type AdminData, type Backend, type Metrics } from './types';

const ago = (days: number) => new Date(Date.now() - days * 864e5).toISOString();
const uid = () => crypto.randomUUID();

let metrics: Metrics = { currentKg: 7450, targetKg: 10000, volunteersCount: 524, eventsCount: 112, communitiesCount: 4, schoolsCount: 3 };
const names = ['Sample Person A', 'Sample Person B', 'Sample Person C', 'Sample Person D', 'Sample Person E', 'Sample Person F'];
const cities = ['Hyderabad, Telangana', 'Bangalore, Karnataka', 'Mumbai, Maharashtra', 'Chennai, Tamil Nadu'];
const data: AdminData = {
  volunteers: names.map((name, i) => ({
    id: uid(), name, email: `sample${i + 1}@example.com`, phone: `+91 90000 0000${i}`, city: cities[i % 4],
    skills: ['Driving, lifting', 'Teaching', '', 'Event planning, Telugu'][i % 4], availability: 'Part-time (Weekends)',
    appliedRole: ['General Volunteer', 'School Eco-Teacher', 'Cleanup Crew'][i % 3],
    message: i % 2 ? '' : 'Sample message: I can help with sorting on Saturdays and have access to a small van.',
    status: (['Pending Review', 'Pending Review', 'Pre-qualified', 'Approved', 'Orientation Scheduled', 'Archived'] as const)[i],
    createdAt: ago(i * 1.7 + 0.1),
  })),
  initiatives: [
    { id: uid(), name: 'Sample Apartment Block', email: 'block@example.com', phone: '+91 90000 11111', city: cities[0], category: 'Apartment or housing society', message: 'Sample: 140 flats, dry waste is currently mixed at the gate.', status: 'New', createdAt: ago(0.6) },
    { id: uid(), name: 'Sample School', email: 'school@example.com', phone: '+91 90000 22222', city: cities[1], category: 'School or college', message: '', status: 'Contacted', createdAt: ago(6) },
  ],
  collections: Array.from({ length: 26 }, (_, i) => ({
    id: uid(), collected_on: ago(i * 2.1).slice(0, 10), material: MATERIALS[[2, 0, 1, 2, 4, 1, 3, 2, 5][i % 9]],
    kg: 24 + ((i * 37) % 130), source: ['Workshop', 'Campus block B', 'Madhapur drive'][i % 3], note: '', created_at: ago(i * 2.1),
  })),
  logs: [
    { id: uid(), type: 'collection', description: 'Collection logged: Metal', value: '24 kg', createdAt: ago(0.05) },
    { id: uid(), type: 'volunteer', description: 'Sample Person A applied to volunteer in Hyderabad, Telangana', value: null, createdAt: ago(0.1) },
    { id: uid(), type: 'initiative', description: 'Sample Apartment Block registered an initiative in Hyderabad, Telangana', value: null, createdAt: ago(0.6) },
  ],
};

const metricSubs = new Set<(m: Metrics) => void>();
const adminSubs = new Set<() => void>();
const wait = () => new Promise((r) => setTimeout(r, 150));
function log(type: string, description: string, value: string | null = null) {
  data.logs.unshift({ id: uid(), type, description, value, createdAt: new Date().toISOString() });
}
function changed(m: Partial<Metrics> = {}) {
  metrics = { ...metrics, ...m };
  metricSubs.forEach((f) => f(metrics));
  adminSubs.forEach((f) => f());
}
let admin: string | null = null;

export const backend: Backend = {
  getMetrics: async () => metrics,
  onMetrics: (cb) => (metricSubs.add(cb), () => void metricSubs.delete(cb)),
  async submitVolunteer(f) {
    await wait();
    data.volunteers.unshift({ ...f, id: uid(), status: 'Pending Review', createdAt: new Date().toISOString() });
    log('volunteer', `${f.name} applied to volunteer in ${f.city}`);
    changed();
  },
  async submitInitiative(f) {
    await wait();
    data.initiatives.unshift({ ...f, id: uid(), status: 'New', createdAt: new Date().toISOString() });
    log('initiative', `${f.name} registered an initiative in ${f.city}`);
    changed();
  },
  currentAdmin: async () => admin,
  async signIn(email, password) {
    await wait();
    if (password !== 'demo') throw new Error('That email and password do not match.');
    return (admin = email);
  },
  signOut: async () => void (admin = null),
  changePassword: wait as () => Promise<void>,
  loadAdmin: async () => structuredClone(data),
  onAdminChange: (cb) => (adminSubs.add(cb), () => void adminSubs.delete(cb)),
  async saveMetrics(m) {
    await wait();
    log('figures', 'Site figures updated');
    changed(m);
  },
  async addCollection(c) {
    await wait();
    data.collections.unshift({ ...c, id: uid(), created_at: new Date().toISOString() });
    data.collections.sort((a, b) => b.collected_on.localeCompare(a.collected_on));
    log('collection', `Collection logged: ${c.material}`, `${c.kg} kg`);
    changed({ currentKg: metrics.currentKg + c.kg });
  },
  async remove(table, id) {
    await wait();
    const list = data[table] as { id: string; kg?: number }[];
    const [gone] = list.splice(list.findIndex((r) => r.id === id), 1);
    changed(table === 'collections' ? { currentKg: metrics.currentKg - (gone.kg ?? 0) } : {});
  },
  async setStatus(table, id, status) {
    await wait();
    const row = (data[table] as { id: string; name: string; status: string }[]).find((r) => r.id === id)!;
    const was = row.status === 'Approved', is = status === 'Approved';
    row.status = status;
    log(table === 'volunteers' ? 'volunteer' : 'initiative', `${row.name} moved to ${status}`, status);
    changed(table === 'volunteers' ? { volunteersCount: metrics.volunteersCount + Number(is) - Number(was) } : {});
  },
};
