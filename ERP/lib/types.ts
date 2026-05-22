export type UserRole = 'admin' | 'barber';

export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
  role: UserRole;
  avatar?: string;
}

export type AppointmentStatus = 'free' | 'pending' | 'completed' | 'cancelled';

export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number; // minutes
  active: boolean;
}

export interface Appointment {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  clientId?: string;
  clientName?: string;
  clientPhone?: string;
  barberId: string;
  services: string[]; // service ids
  status: AppointmentStatus;
  totalValue?: number;
  notes?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  birthDate?: string;
  notes?: string;
  createdAt: string;
  totalVisits: number;
  totalSpent: number;
  lastVisit?: string;
  favoriteServices: string[];
}

export interface Goal {
  id: string;
  type: 'daily' | 'weekly' | 'monthly';
  target: number;
  period: string; // e.g., "2024-04" for monthly
}

export interface FinancialRecord {
  id: string;
  date: string;
  appointmentId?: string;
  clientId?: string;
  clientName?: string;
  services: string[];
  amount: number;
  barberId: string;
  type: 'income' | 'expense';
  description?: string;
}

export interface Barber {
  id: string;
  name: string;
  username: string;
  since?: number;
  active: boolean;
  commission?: number; // percentage
}

export interface WorkingHours {
  dayOfWeek: number; // 0=Sun, 1=Mon...
  open: boolean;
  start: string; // HH:MM
  end: string;   // HH:MM
  slotDuration: number; // minutes
}

export interface AppState {
  currentUser: User | null;
  activeTab: string;
}
