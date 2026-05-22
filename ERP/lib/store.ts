import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Appointment, Client, Service, Goal, FinancialRecord, Barber, WorkingHours } from './types';

const DEFAULT_SERVICES: Service[] = [
  { id: 's1', name: 'Corte Masculino', price: 45, duration: 30, active: true },
  { id: 's2', name: 'Barba', price: 35, duration: 20, active: true },
  { id: 's3', name: 'Corte + Barba', price: 70, duration: 50, active: true },
  { id: 's4', name: 'Sobrancelha', price: 15, duration: 10, active: true },
  { id: 's5', name: 'Pigmentação', price: 60, duration: 40, active: true },
  { id: 's6', name: 'Acabamento', price: 25, duration: 15, active: true },
  { id: 's7', name: 'Hidratação Capilar', price: 40, duration: 30, active: true },
  { id: 's8', name: 'Relaxamento', price: 55, duration: 40, active: true },
  { id: 's9', name: 'Luzes / Mechas', price: 120, duration: 90, active: true },
  { id: 's10', name: 'Corte Infantil', price: 35, duration: 25, active: true },
];

const DEFAULT_BARBERS: Barber[] = [
  { id: 'b1', name: 'Davi Bertoni', username: 'BERTONI01', since: 1998, active: true, commission: 50 },
];

const DEFAULT_WORKING_HOURS: WorkingHours[] = [
  { dayOfWeek: 0, open: false, start: '08:00', end: '18:00', slotDuration: 30 },
  { dayOfWeek: 1, open: true,  start: '08:00', end: '19:00', slotDuration: 30 },
  { dayOfWeek: 2, open: true,  start: '08:00', end: '19:00', slotDuration: 30 },
  { dayOfWeek: 3, open: true,  start: '08:00', end: '19:00', slotDuration: 30 },
  { dayOfWeek: 4, open: true,  start: '08:00', end: '19:00', slotDuration: 30 },
  { dayOfWeek: 5, open: true,  start: '08:00', end: '19:00', slotDuration: 30 },
  { dayOfWeek: 6, open: true,  start: '08:00', end: '17:00', slotDuration: 30 },
];

const DEFAULT_GOALS: Goal[] = [
  { id: 'g1', type: 'daily',   target: 500,  period: 'daily' },
  { id: 'g2', type: 'weekly',  target: 2500, period: 'weekly' },
  { id: 'g3', type: 'monthly', target: 8000, period: 'monthly' },
];

// Sample clients
const DEFAULT_CLIENTS: Client[] = [
  { id: 'c1', name: 'Carlos Mendes', phone: '(11) 99887-6543', createdAt: '2024-01-10', totalVisits: 24, totalSpent: 1680, lastVisit: '2024-04-05', favoriteServices: ['s1', 's2'] },
  { id: 'c2', name: 'Rafael Souza', phone: '(11) 98765-4321', createdAt: '2023-11-05', totalVisits: 18, totalSpent: 1260, lastVisit: '2024-04-07', favoriteServices: ['s3'] },
  { id: 'c3', name: 'Thiago Alves', phone: '(11) 97654-3210', createdAt: '2024-02-20', totalVisits: 8, totalSpent: 560, lastVisit: '2024-04-01', favoriteServices: ['s1'] },
  { id: 'c4', name: 'Bruno Lima', phone: '(11) 96543-2109', createdAt: '2023-08-15', totalVisits: 36, totalSpent: 2520, lastVisit: '2024-04-08', favoriteServices: ['s3', 's4'] },
  { id: 'c5', name: 'Marcos Ferreira', phone: '(11) 95432-1098', createdAt: '2024-03-01', totalVisits: 4, totalSpent: 180, lastVisit: '2024-03-28', favoriteServices: ['s1'] },
];

// Sample appointments for today
function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}

const today = getTodayStr();
const DEFAULT_APPOINTMENTS: Appointment[] = [
  { id: 'a1', date: today, time: '08:00', clientId: 'c1', clientName: 'Carlos Mendes', clientPhone: '(11) 99887-6543', barberId: 'b1', services: ['s1', 's2'], status: 'completed', totalValue: 80, notes: '', createdAt: today, completedAt: today },
  { id: 'a2', date: today, time: '08:30', clientId: 'c2', clientName: 'Rafael Souza', clientPhone: '(11) 98765-4321', barberId: 'b1', services: ['s3'], status: 'completed', totalValue: 70, notes: '', createdAt: today, completedAt: today },
  { id: 'a3', date: today, time: '09:30', clientId: 'c4', clientName: 'Bruno Lima', clientPhone: '(11) 96543-2109', barberId: 'b1', services: ['s3', 's4'], status: 'pending', totalValue: 85, notes: 'Cliente VIP', createdAt: today },
  { id: 'a4', date: today, time: '10:30', clientId: 'c3', clientName: 'Thiago Alves', clientPhone: '(11) 97654-3210', barberId: 'b1', services: ['s1'], status: 'pending', totalValue: 45, notes: '', createdAt: today },
  { id: 'a5', date: today, time: '14:00', clientId: 'c5', clientName: 'Marcos Ferreira', clientPhone: '(11) 95432-1098', barberId: 'b1', services: ['s1'], status: 'pending', totalValue: 45, notes: '', createdAt: today },
];

const DEFAULT_FINANCIAL: FinancialRecord[] = [
  { id: 'f1', date: today, appointmentId: 'a1', clientId: 'c1', clientName: 'Carlos Mendes', services: ['Corte Masculino', 'Barba'], amount: 80, barberId: 'b1', type: 'income' },
  { id: 'f2', date: today, appointmentId: 'a2', clientId: 'c2', clientName: 'Rafael Souza', services: ['Corte + Barba'], amount: 70, barberId: 'b1', type: 'income' },
];

interface StoreState {
  currentUser: User | null;
  activeTab: string;
  appointments: Appointment[];
  clients: Client[];
  services: Service[];
  goals: Goal[];
  financialRecords: FinancialRecord[];
  barbers: Barber[];
  workingHours: WorkingHours[];

  // Auth
  login: (username: string, password: string) => boolean;
  logout: () => void;
  setActiveTab: (tab: string) => void;

  // Appointments
  addAppointment: (apt: Appointment) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;
  completeAppointment: (id: string, services: string[], total: number) => void;

  // Clients
  addClient: (client: Client) => void;
  updateClient: (id: string, updates: Partial<Client>) => void;
  deleteClient: (id: string) => void;

  // Services
  addService: (service: Service) => void;
  updateService: (id: string, updates: Partial<Service>) => void;
  deleteService: (id: string) => void;

  // Goals
  updateGoal: (id: string, updates: Partial<Goal>) => void;

  // Financial
  addFinancialRecord: (record: FinancialRecord) => void;

  // Barbers
  addBarber: (barber: Barber) => void;
  updateBarber: (id: string, updates: Partial<Barber>) => void;

  // Working Hours
  updateWorkingHours: (dayOfWeek: number, updates: Partial<WorkingHours>) => void;
}

const USERS: User[] = [
  { id: 'u1', name: 'Nathan Conservani', username: 'nathan', password: 'admin123', role: 'admin' },
  { id: 'u2', name: 'Davi Bertoni', username: 'BERTONI01', password: '2001', role: 'barber' },
];

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      activeTab: 'dashboard',
      appointments: DEFAULT_APPOINTMENTS,
      clients: DEFAULT_CLIENTS,
      services: DEFAULT_SERVICES,
      goals: DEFAULT_GOALS,
      financialRecords: DEFAULT_FINANCIAL,
      barbers: DEFAULT_BARBERS,
      workingHours: DEFAULT_WORKING_HOURS,

      login: (username, password) => {
        const user = USERS.find(
          u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
        );
        if (user) {
          set({ currentUser: user, activeTab: 'dashboard' });
          return true;
        }
        return false;
      },

      logout: () => set({ currentUser: null, activeTab: 'dashboard' }),

      setActiveTab: (tab) => set({ activeTab: tab }),

      addAppointment: (apt) => set(s => ({ appointments: [...s.appointments, apt] })),

      updateAppointment: (id, updates) => set(s => ({
        appointments: s.appointments.map(a => a.id === id ? { ...a, ...updates } : a)
      })),

      deleteAppointment: (id) => set(s => ({
        appointments: s.appointments.filter(a => a.id !== id)
      })),

      completeAppointment: (id, serviceIds, total) => {
        const state = get();
        const apt = state.appointments.find(a => a.id === id);
        if (!apt) return;

        const completedAt = new Date().toISOString().split('T')[0];
        const serviceNames = serviceIds.map(sid => {
          const svc = state.services.find(s => s.id === sid);
          return svc ? svc.name : sid;
        });

        // Update appointment
        set(s => ({
          appointments: s.appointments.map(a =>
            a.id === id ? { ...a, status: 'completed', services: serviceIds, totalValue: total, completedAt } : a
          ),
        }));

        // Add financial record
        const record: FinancialRecord = {
          id: `f_${Date.now()}`,
          date: completedAt,
          appointmentId: id,
          clientId: apt.clientId,
          clientName: apt.clientName,
          services: serviceNames,
          amount: total,
          barberId: apt.barberId,
          type: 'income',
        };
        set(s => ({ financialRecords: [...s.financialRecords, record] }));

        // Update client stats
        if (apt.clientId) {
          set(s => ({
            clients: s.clients.map(c => {
              if (c.id !== apt.clientId) return c;
              const favMap = new Map<string, number>();
              serviceIds.forEach(sid => favMap.set(sid, (favMap.get(sid) || 0) + 1));
              c.favoriteServices.forEach(sid => favMap.set(sid, (favMap.get(sid) || 0) + 1));
              const sorted = Array.from(favMap.entries()).sort((a, b) => b[1] - a[1]).map(e => e[0]);
              return {
                ...c,
                totalVisits: c.totalVisits + 1,
                totalSpent: c.totalSpent + total,
                lastVisit: completedAt,
                favoriteServices: sorted.slice(0, 5),
              };
            }),
          }));
        }
      },

      addClient: (client) => set(s => ({ clients: [...s.clients, client] })),
      updateClient: (id, updates) => set(s => ({
        clients: s.clients.map(c => c.id === id ? { ...c, ...updates } : c)
      })),
      deleteClient: (id) => set(s => ({ clients: s.clients.filter(c => c.id !== id) })),

      addService: (service) => set(s => ({ services: [...s.services, service] })),
      updateService: (id, updates) => set(s => ({
        services: s.services.map(sv => sv.id === id ? { ...sv, ...updates } : sv)
      })),
      deleteService: (id) => set(s => ({ services: s.services.filter(sv => sv.id !== id) })),

      updateGoal: (id, updates) => set(s => ({
        goals: s.goals.map(g => g.id === id ? { ...g, ...updates } : g)
      })),

      addFinancialRecord: (record) => set(s => ({
        financialRecords: [...s.financialRecords, record]
      })),

      addBarber: (barber) => set(s => ({ barbers: [...s.barbers, barber] })),
      updateBarber: (id, updates) => set(s => ({
        barbers: s.barbers.map(b => b.id === id ? { ...b, ...updates } : b)
      })),

      updateWorkingHours: (dayOfWeek, updates) => set(s => ({
        workingHours: s.workingHours.map(wh =>
          wh.dayOfWeek === dayOfWeek ? { ...wh, ...updates } : wh
        )
      })),
    }),
    { name: 'bertoni-erp-store' }
  )
);
