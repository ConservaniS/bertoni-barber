import { create } from 'zustand';
import { User, Appointment, Client, Service, Goal, FinancialRecord, Barber, WorkingHours } from './types';
import { supabase } from './supabase';

// ─── Credenciais (sem backend de auth por agora) ──────────────────────────────
const USERS: User[] = [
  { id: 'u1', name: 'Nathan Conservani', username: 'nathan',    password: 'admin123', role: 'admin' },
  { id: 'u2', name: 'Davi Bertoni',      username: 'BERTONI01', password: '2001',     role: 'barber' },
];

// ─── Cache de serviços em localStorage ───────────────────────────────────────
const SVC_CACHE_KEY = 'erp-services-v2';

function readCache(): Service[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(SVC_CACHE_KEY) ?? '[]'); }
  catch { return []; }
}
function writeCache(svcs: Service[]) {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(SVC_CACHE_KEY, JSON.stringify(svcs)); }
  catch {}
}

// ─── Serviços padrão (IDs = nomes exactos enviados pelo site) ─────────────────
const DEFAULT_SERVICES: Service[] = [
  { id: 'Corte Masculino', name: 'Corte Masculino', price: 18, duration: 30, active: true },
  { id: 'Barba',           name: 'Barba',           price: 10, duration: 20, active: true },
  { id: 'Acabamento',      name: 'Acabamento',      price: 13, duration: 15, active: true },
  { id: 'Corte + Barba',   name: 'Corte + Barba',   price: 27, duration: 45, active: true },
  { id: 'Degradê',         name: 'Degradê',         price: 20, duration: 35, active: true },
  { id: 'Corte Clássico',  name: 'Corte Clássico',  price: 18, duration: 30, active: true },
];

// ─── DB → TypeScript ──────────────────────────────────────────────────────────
function dbToApt(r: any): Appointment {
  return {
    id: r.id, date: r.date, time: r.time,
    clientId:    r.client_id    ?? undefined,
    clientName:  r.client_name  ?? undefined,
    clientPhone: r.client_phone ?? undefined,
    barberId:    r.barber_id    ?? 'b1',
    services:    r.services     ?? [],
    status:      r.status       ?? 'pending',
    totalValue:  r.total_value  ?? undefined,
    notes:       r.notes        ?? '',
    createdAt:   r.created_at   ?? '',
    completedAt: r.completed_at ?? undefined,
    source:      r.source       ?? 'erp',
  };
}

function aptToDb(a: Appointment) {
  return {
    id: a.id, date: a.date, time: a.time,
    client_id:    a.clientId    ?? null,
    client_name:  a.clientName  ?? null,
    client_phone: a.clientPhone ?? null,
    barber_id:    a.barberId,
    services:     a.services,
    status:       a.status,
    total_value:  a.totalValue  ?? null,
    notes:        a.notes       ?? null,
    created_at:   a.createdAt,
    completed_at: a.completedAt ?? null,
    source:       'erp',
  };
}

function dbToClient(r: any): Client {
  return {
    id: r.id, name: r.name, phone: r.phone ?? '',
    createdAt:         r.created_at         ?? '',
    totalVisits:       r.total_visits       ?? 0,
    totalSpent:        Number(r.total_spent ?? 0),
    lastVisit:         r.last_visit         ?? undefined,
    firstCutDate:      r.first_cut_date     ?? undefined,
    favoriteServices:  r.favorite_services  ?? [],
    isLoyal:           r.is_loyal           ?? false,
    consecutiveVisits: r.consecutive_visits ?? 0,
  };
}

function clientToDb(c: Client) {
  return {
    id: c.id, name: c.name, phone: c.phone,
    created_at:         c.createdAt,
    total_visits:       c.totalVisits,
    total_spent:        c.totalSpent,
    last_visit:         c.lastVisit         ?? null,
    first_cut_date:     c.firstCutDate      ?? null,
    favorite_services:  c.favoriteServices,
    is_loyal:           c.isLoyal           ?? false,
    consecutive_visits: c.consecutiveVisits ?? 0,
  };
}

function dbToFinRecord(r: any): FinancialRecord {
  return {
    id: r.id, date: r.date,
    appointmentId: r.appointment_id ?? undefined,
    clientId:      r.client_id      ?? undefined,
    clientName:    r.client_name    ?? undefined,
    services:      r.services       ?? [],
    amount:        Number(r.amount),
    barberId:      r.barber_id      ?? 'b1',
    type:          r.type           ?? 'income',
  };
}

function finRecordToDb(f: FinancialRecord) {
  return {
    id: f.id, date: f.date,
    appointment_id: f.appointmentId ?? null,
    client_id:      f.clientId      ?? null,
    client_name:    f.clientName    ?? null,
    services:       f.services,
    amount:         f.amount,
    barber_id:      f.barberId,
    type:           f.type,
  };
}

function dbToGoal(r: any): Goal {
  return { id: r.id, type: r.type, target: Number(r.target), period: r.period };
}

function dbToBarber(r: any): Barber {
  return {
    id: r.id, name: r.name, username: r.username ?? '',
    since:      r.since      ?? undefined,
    active:     r.active     ?? true,
    commission: r.commission ?? 50,
  };
}

function dbToService(r: any): Service {
  return {
    id:       r.id,
    name:     r.name,
    price:    Number(r.price),
    duration: Number(r.duration) || 30,
    active:   r.active !== false,
  };
}

function dbToWH(r: any): WorkingHours {
  return {
    dayOfWeek:    r.day_of_week,
    open:         r.open,
    start:        r.start_time,
    end:          r.end_time,
    slotDuration: r.slot_duration ?? 30,
  };
}

// ─── Store interface ──────────────────────────────────────────────────────────
interface StoreState {
  currentUser:     User | null;
  activeTab:       string;
  loading:         boolean;
  newBookingCount: number;

  appointments:    Appointment[];
  clients:         Client[];
  services:        Service[];
  goals:           Goal[];
  financialRecords:FinancialRecord[];
  barbers:         Barber[];
  workingHours:    WorkingHours[];

  login:                (username: string, password: string) => Promise<boolean>;
  logout:               () => void;
  setActiveTab:         (tab: string) => void;
  fetchAll:             () => Promise<void>;
  fetchAppointments:    () => Promise<void>;
  seedDefaultServices:  () => Promise<void>;
  subscribeRealtime:    () => void;
  clearNewBookings:     () => void;

  addAppointment:      (apt: Appointment) => void;
  updateAppointment:   (id: string, updates: Partial<Appointment>) => void;
  deleteAppointment:   (id: string) => void;
  completeAppointment: (id: string, services: string[], total: number) => void;

  addClient:    (client: Client) => void;
  updateClient: (id: string, updates: Partial<Client>) => void;
  deleteClient: (id: string) => void;

  addService:    (service: Service) => void;
  updateService: (id: string, updates: Partial<Service>) => void;
  deleteService: (id: string) => void;

  updateGoal:         (id: string, updates: Partial<Goal>) => void;
  addFinancialRecord: (record: FinancialRecord) => void;

  addBarber:    (barber: Barber) => void;
  updateBarber: (id: string, updates: Partial<Barber>) => void;

  updateWorkingHours: (dayOfWeek: number, updates: Partial<WorkingHours>) => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────
export const useStore = create<StoreState>()((set, get) => ({
  currentUser:     null,
  activeTab:       'dashboard',
  loading:         false,
  newBookingCount: 0,
  appointments:    [],
  clients:         [],
  services:        [],
  goals:           [],
  financialRecords:[],
  barbers:         [],
  workingHours:    [],

  // ── Auth ──────────────────────────────────────────────────────────────────
  login: async (username, password) => {
    const user = USERS.find(
      u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );
    if (!user) return false;
    set({ currentUser: user, activeTab: 'dashboard' });
    await get().fetchAll();
    if (get().services.length === 0) await get().seedDefaultServices();
    get().subscribeRealtime();
    return true;
  },

  logout: () => {
    supabase.removeAllChannels();
    set({
      currentUser: null, activeTab: 'dashboard', newBookingCount: 0,
      appointments: [], clients: [], services: [], goals: [],
      financialRecords: [], barbers: [], workingHours: [],
    });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  // ── Fetch all data from Supabase ─────────────────────────────────────────
  fetchAll: async () => {
    set({ loading: true });
    try {
      const [apts, cls, svcs, gls, fins, brs, whs] = await Promise.all([
        supabase.from('appointments').select('*').order('date').order('time'),
        supabase.from('clients').select('*').order('name'),
        supabase.from('services').select('*').order('name'),
        supabase.from('goals').select('*'),
        supabase.from('financial_records').select('*').order('date'),
        supabase.from('barbers').select('*'),
        supabase.from('working_hours').select('*').order('day_of_week'),
      ]);

      const state = get();

      // Only use Supabase data if query succeeded — keep existing state on error
      const dbClients = !cls.error ? (cls.data ?? []).map(dbToClient) : state.clients;
      const dbServices = !svcs.error ? (svcs.data ?? []).map(dbToService) : [];

      // Auto-create clients from appointments that have name/phone but no matching client
      const existingPhones = new Set(dbClients.map(c => c.phone).filter(Boolean));
      const autoClients: Client[] = [];
      const phoneToClientId = new Map<string, string>();
      if (!apts.error && apts.data) {
        for (const row of apts.data) {
          if (row.client_name && row.client_phone && !existingPhones.has(row.client_phone)) {
            existingPhones.add(row.client_phone);
            const clientId = `c_${String(row.client_phone).replace(/\D/g, '')}`;
            phoneToClientId.set(String(row.client_phone), clientId);
            autoClients.push({
              id:               clientId,
              name:             row.client_name,
              phone:            row.client_phone,
              createdAt:        (row.created_at ?? new Date().toISOString()).split('T')[0],
              totalVisits:      0,
              totalSpent:       0,
              favoriteServices: [],
              isLoyal:          false,
              consecutiveVisits:0,
            });
          }
        }
        if (autoClients.length > 0) {
          supabase.from('clients').upsert(autoClients.map(clientToDb), { onConflict: 'id' })
            .then(({ error }) => { if (error) console.error('auto-clients (fetchAll):', error.message); });
        }
      }

      // Fallback chain: DB → localStorage cache → in-memory → defaults
      const cached   = readCache();
      const inMemory = state.services;
      let finalServices: Service[];
      if (dbServices.length > 0) {
        finalServices = dbServices;
        writeCache(dbServices);
      } else if (cached.length > 0) {
        finalServices = cached;
        supabase.from('services').upsert(cached, { onConflict: 'id' })
          .then(({ error }) => { if (error) console.error('services re-seed:', error.message); });
      } else if (inMemory.length > 0) {
        finalServices = inMemory;
      } else {
        finalServices = DEFAULT_SERVICES;
        get().seedDefaultServices().catch(console.error);
      }

      // Only update each collection if the Supabase query succeeded (no error)
      // This prevents zeroing out data when Supabase is temporarily unreachable
      const update: Record<string, unknown> = { services: finalServices };
      if (!apts.error) {
        update.appointments = (apts.data ?? []).map(row => {
          const apt = dbToApt(row);
          // Link clientId from phone for site bookings that arrived without clientId
          if (!apt.clientId && apt.clientPhone && phoneToClientId.has(apt.clientPhone)) {
            const cid = phoneToClientId.get(apt.clientPhone)!;
            apt.clientId = cid;
            supabase.from('appointments').update({ client_id: cid }).eq('id', apt.id)
              .then(({ error }) => { if (error) console.error('link apt→client:', error.message); });
          }
          return apt;
        });
      }
      if (!cls.error)  update.clients      = [...dbClients, ...autoClients];
      if (!brs.error)  update.barbers      = (brs.data  ?? []).map(dbToBarber);
      if (!whs.error)  update.workingHours = (whs.data  ?? []).map(dbToWH);

      // Goals — auto-seed defaults if the table is empty
      if (!gls.error) {
        const loadedGoals = (gls.data ?? []).map(dbToGoal);
        if (loadedGoals.length === 0) {
          const defaultGoals: Goal[] = [
            { id: 'g1', type: 'daily',   target: 350,  period: 'daily'   },
            { id: 'g2', type: 'weekly',  target: 1800, period: 'weekly'  },
            { id: 'g3', type: 'monthly', target: 6000, period: 'monthly' },
          ];
          supabase.from('goals').upsert(defaultGoals, { onConflict: 'id' })
            .then(({ error }) => { if (error) console.error('seedGoals:', error.message); });
          update.goals = defaultGoals;
        } else {
          update.goals = loadedGoals;
        }
      }

      // Financial records — reconstruct missing entries for completed appointments
      if (!fins.error) {
        const loadedFins = (fins.data ?? []).map(dbToFinRecord);
        if (!apts.error && apts.data) {
          const recordedAptIds = new Set(loadedFins.map(r => r.appointmentId).filter(Boolean));
          const toReconstruct  = apts.data.filter(a =>
            a.status === 'completed' &&
            a.total_value != null &&
            Number(a.total_value) > 0 &&
            !recordedAptIds.has(a.id)
          );
          if (toReconstruct.length > 0) {
            const reconstructed: FinancialRecord[] = toReconstruct.map(a => ({
              id:            `f_${a.id}`,
              date:          a.completed_at ?? a.date,
              appointmentId: a.id,
              clientId:      a.client_id   ?? undefined,
              clientName:    a.client_name ?? undefined,
              services:      a.services    ?? [],
              amount:        Number(a.total_value),
              barberId:      a.barber_id   ?? 'b1',
              type:          'income' as const,
            }));
            supabase.from('financial_records')
              .upsert(reconstructed.map(finRecordToDb), { onConflict: 'id' })
              .then(({ error }) => { if (error) console.error('reconstruct fins:', error.message); });
            update.financialRecords = [...loadedFins, ...reconstructed];
          } else {
            update.financialRecords = loadedFins;
          }
        } else {
          update.financialRecords = loadedFins;
        }
      }

      set(update);
    } catch (err) {
      console.error('Supabase fetchAll error:', err);
    } finally {
      set({ loading: false });
    }
  },

  // ── Fetch only appointments (used by the 30s timer and refresh button) ──
  fetchAppointments: async () => {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .order('date')
      .order('time');
    if (!error && data) {
      set({ appointments: data.map(dbToApt) });
    }
  },

  // ── Real-time subscription ────────────────────────────────────────────────
  subscribeRealtime: () => {
    supabase.removeAllChannels();
    supabase
      .channel('appointments-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'appointments' }, ({ new: row }) => {
        const apt = dbToApt(row);
        set(s => {
          if (s.appointments.some(a => a.id === apt.id)) return s;
          const fromWebsite = (row as any).source === 'website' || (row as any).source === 'site';

          let newClients = s.clients;
          let patchedApt = apt;

          if (apt.clientName && apt.clientPhone) {
            const existingClient = s.clients.find(c => c.phone === apt.clientPhone);
            if (!existingClient) {
              // New client — create and link to appointment
              const newClientId = `c_${String(apt.clientPhone).replace(/\D/g, '')}`;
              patchedApt = { ...apt, clientId: newClientId };
              const newClient: Client = {
                id:               newClientId,
                name:             apt.clientName,
                phone:            apt.clientPhone,
                createdAt:        new Date().toISOString().split('T')[0],
                totalVisits:      0,
                totalSpent:       0,
                favoriteServices: [],
                isLoyal:          false,
                consecutiveVisits:0,
              };
              newClients = [...s.clients, newClient];
              supabase.from('clients').upsert(clientToDb(newClient), { onConflict: 'id' })
                .then(({ error }) => { if (error) console.error('auto-client (realtime):', error.message); });
              supabase.from('appointments').update({ client_id: newClientId }).eq('id', apt.id)
                .then(({ error }) => { if (error) console.error('link apt→client (realtime):', error.message); });
            } else if (!apt.clientId) {
              // Returning client — just link the appointment
              patchedApt = { ...apt, clientId: existingClient.id };
              supabase.from('appointments').update({ client_id: existingClient.id }).eq('id', apt.id)
                .then(({ error }) => { if (error) console.error('link apt→existing client:', error.message); });
            }
          }

          return {
            appointments: [...s.appointments, patchedApt].sort((a, b) =>
              a.date !== b.date ? a.date.localeCompare(b.date) : a.time.localeCompare(b.time)
            ),
            clients: newClients,
            newBookingCount: fromWebsite ? s.newBookingCount + 1 : s.newBookingCount,
          };
        });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'appointments' }, ({ new: row }) => {
        const apt = dbToApt(row);
        set(s => ({ appointments: s.appointments.map(a => a.id === apt.id ? apt : a) }));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'appointments' }, ({ old: row }) => {
        set(s => ({ appointments: s.appointments.filter(a => a.id !== (row as any).id) }));
      })
      .subscribe();
  },

  clearNewBookings: () => set({ newBookingCount: 0 }),

  seedDefaultServices: async () => {
    const { error } = await supabase.from('services').upsert(DEFAULT_SERVICES, { onConflict: 'id' });
    if (error) console.error('seedDefaultServices:', error.message);
    set({ services: DEFAULT_SERVICES });
    writeCache(DEFAULT_SERVICES);
  },

  // ── Appointments ──────────────────────────────────────────────────────────
  addAppointment: (apt) => {
    set(s => ({ appointments: [...s.appointments, apt] }));
    supabase.from('appointments').insert(aptToDb(apt)).then(({ error }) => {
      if (error) console.error('addAppointment:', error.message);
    });
  },

  updateAppointment: (id, updates) => {
    set(s => ({ appointments: s.appointments.map(a => a.id === id ? { ...a, ...updates } : a) }));
    const dbUp: Record<string, unknown> = {};
    if (updates.date        !== undefined) dbUp.date         = updates.date;
    if (updates.time        !== undefined) dbUp.time         = updates.time;
    if (updates.clientId    !== undefined) dbUp.client_id    = updates.clientId;
    if (updates.clientName  !== undefined) dbUp.client_name  = updates.clientName;
    if (updates.clientPhone !== undefined) dbUp.client_phone = updates.clientPhone;
    if (updates.barberId    !== undefined) dbUp.barber_id    = updates.barberId;
    if (updates.services    !== undefined) dbUp.services     = updates.services;
    if (updates.status      !== undefined) dbUp.status       = updates.status;
    if (updates.totalValue  !== undefined) dbUp.total_value  = updates.totalValue;
    if (updates.notes       !== undefined) dbUp.notes        = updates.notes;
    if (updates.completedAt !== undefined) dbUp.completed_at = updates.completedAt;
    supabase.from('appointments').update(dbUp).eq('id', id).then(({ error }) => {
      if (error) console.error('updateAppointment:', error.message);
    });
  },

  deleteAppointment: (id) => {
    set(s => ({ appointments: s.appointments.filter(a => a.id !== id) }));
    supabase.from('appointments').delete().eq('id', id).then(({ error }) => {
      if (error) console.error('deleteAppointment:', error.message);
    });
  },

  completeAppointment: (id, serviceIds, total) => {
    const state = get();
    const apt = state.appointments.find(a => a.id === id);
    if (!apt) return;

    const completedAt  = new Date().toISOString().split('T')[0];
    const serviceNames = serviceIds.map(sid => state.services.find(s => s.id === sid)?.name ?? sid);

    // Resolve client: by id first, then by phone (site bookings may arrive without clientId)
    const clientMatch = apt.clientId
      ? state.clients.find(c => c.id === apt.clientId)
      : apt.clientPhone
        ? state.clients.find(c => c.phone === apt.clientPhone)
        : null;
    const effectiveClientId = clientMatch?.id;

    // Update appointment locally + DB (also persist resolved clientId)
    set(s => ({
      appointments: s.appointments.map(a =>
        a.id === id
          ? { ...a, status: 'completed', services: serviceIds, totalValue: total, completedAt, clientId: effectiveClientId ?? a.clientId }
          : a
      ),
    }));
    supabase.from('appointments').update({
      status: 'completed', services: serviceIds,
      total_value: total, completed_at: completedAt,
      ...(effectiveClientId && !apt.clientId ? { client_id: effectiveClientId } : {}),
    }).eq('id', id).then(({ error }) => {
      if (error) console.error('completeAppointment (apt):', error.message);
    });

    // Financial record
    const record: FinancialRecord = {
      id:            `f_${Date.now()}`,
      date:          completedAt,
      appointmentId: id,
      clientId:      effectiveClientId ?? apt.clientId,
      clientName:    apt.clientName,
      services:      serviceNames,
      amount:        total,
      barberId:      apt.barberId,
      type:          'income',
    };
    set(s => ({ financialRecords: [...s.financialRecords, record] }));
    supabase.from('financial_records').insert(finRecordToDb(record)).then(({ error }) => {
      if (error) console.error('completeAppointment (fin):', error.message);
    });

    // Update client stats (works for both clientId and phone-only clients)
    if (effectiveClientId) {
      set(s => ({
        clients: s.clients.map(c => {
          if (c.id !== effectiveClientId) return c;
          const favMap = new Map<string, number>();
          serviceIds.forEach(sid => favMap.set(sid, (favMap.get(sid) ?? 0) + 1));
          c.favoriteServices.forEach(sid => favMap.set(sid, (favMap.get(sid) ?? 0) + 1));
          const sorted = Array.from(favMap.entries()).sort((a, b) => b[1] - a[1]).map(e => e[0]);
          const newVisits = (c.consecutiveVisits ?? 0) + 1;
          const updated: Client = {
            ...c,
            totalVisits:       c.totalVisits + 1,
            totalSpent:        c.totalSpent  + total,
            lastVisit:         completedAt,
            consecutiveVisits: newVisits,
            isLoyal:           newVisits >= 3,
            favoriteServices:  sorted.slice(0, 5),
          };
          supabase.from('clients').update(clientToDb(updated)).eq('id', c.id).then(({ error }) => {
            if (error) console.error('completeAppointment (client):', error.message);
          });
          return updated;
        }),
      }));
    }
  },

  // ── Clients ───────────────────────────────────────────────────────────────
  addClient: (client) => {
    set(s => ({ clients: [...s.clients, client] }));
    supabase.from('clients').insert(clientToDb(client)).then(({ error }) => {
      if (error) console.error('addClient:', error.message);
    });
  },

  updateClient: (id, updates) => {
    set(s => ({ clients: s.clients.map(c => c.id === id ? { ...c, ...updates } : c) }));
    const updated = get().clients.find(c => c.id === id);
    if (updated) {
      supabase.from('clients').update(clientToDb(updated)).eq('id', id).then(({ error }) => {
        if (error) console.error('updateClient:', error.message);
      });
    }
  },

  deleteClient: (id) => {
    set(s => ({ clients: s.clients.filter(c => c.id !== id) }));
    supabase.from('clients').delete().eq('id', id).then(({ error }) => {
      if (error) console.error('deleteClient:', error.message);
    });
  },

  // ── Services ──────────────────────────────────────────────────────────────
  addService: (service) => {
    set(s => {
      const updated = [...s.services, service];
      writeCache(updated);
      return { services: updated };
    });
    supabase.from('services').upsert(service, { onConflict: 'id' }).then(({ error }) => {
      if (error) console.error('addService:', error.message);
    });
  },

  updateService: (id, updates) => {
    set(s => {
      const updated = s.services.map(sv => sv.id === id ? { ...sv, ...updates } : sv);
      writeCache(updated);
      return { services: updated };
    });
    supabase.from('services').update(updates).eq('id', id).then(({ error }) => {
      if (error) console.error('updateService:', error.message);
    });
  },

  deleteService: (id) => {
    set(s => {
      const updated = s.services.filter(sv => sv.id !== id);
      writeCache(updated);
      return { services: updated };
    });
    supabase.from('services').delete().eq('id', id).then(({ error }) => {
      if (error) console.error('deleteService:', error.message);
    });
  },

  // ── Goals ─────────────────────────────────────────────────────────────────
  updateGoal: (id, updates) => {
    set(s => ({ goals: s.goals.map(g => g.id === id ? { ...g, ...updates } : g) }));
    supabase.from('goals').update(updates).eq('id', id).then(({ error }) => {
      if (error) console.error('updateGoal:', error.message);
    });
  },

  addFinancialRecord: (record) => {
    set(s => ({ financialRecords: [...s.financialRecords, record] }));
    supabase.from('financial_records').insert(finRecordToDb(record)).then(({ error }) => {
      if (error) console.error('addFinancialRecord:', error.message);
    });
  },

  // ── Barbers ───────────────────────────────────────────────────────────────
  addBarber: (barber) => {
    set(s => ({ barbers: [...s.barbers, barber] }));
    supabase.from('barbers').insert(barber).then(({ error }) => {
      if (error) console.error('addBarber:', error.message);
    });
  },

  updateBarber: (id, updates) => {
    set(s => ({ barbers: s.barbers.map(b => b.id === id ? { ...b, ...updates } : b) }));
    supabase.from('barbers').update(updates).eq('id', id).then(({ error }) => {
      if (error) console.error('updateBarber:', error.message);
    });
  },

  // ── Working Hours ─────────────────────────────────────────────────────────
  updateWorkingHours: (dayOfWeek, updates) => {
    set(s => ({
      workingHours: s.workingHours.map(wh =>
        wh.dayOfWeek === dayOfWeek ? { ...wh, ...updates } : wh
      ),
    }));
    const dbUp: Record<string, unknown> = {};
    if (updates.open         !== undefined) dbUp.open          = updates.open;
    if (updates.start        !== undefined) dbUp.start_time    = updates.start;
    if (updates.end          !== undefined) dbUp.end_time      = updates.end;
    if (updates.slotDuration !== undefined) dbUp.slot_duration = updates.slotDuration;
    supabase.from('working_hours').update(dbUp).eq('day_of_week', dayOfWeek).then(({ error }) => {
      if (error) console.error('updateWorkingHours:', error.message);
    });
  },
}));
