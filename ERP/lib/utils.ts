import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(value);
}

export function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

export function generateTimeSlots(start: string, end: string, duration: number): string[] {
  const slots: string[] = [];
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  let current = sh * 60 + sm;
  const endMin = eh * 60 + em;
  while (current < endMin) {
    const h = Math.floor(current / 60).toString().padStart(2, '0');
    const m = (current % 60).toString().padStart(2, '0');
    slots.push(`${h}:${m}`);
    current += duration;
  }
  return slots;
}

export function getDayName(dayOfWeek: number): string {
  const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  return days[dayOfWeek];
}

export function getWeekRange(): { start: string; end: string } {
  const now = new Date();
  const day = now.getDay();
  const startDate = new Date(now);
  startDate.setDate(now.getDate() - day);
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);
  return {
    start: startDate.toISOString().split('T')[0],
    end: endDate.toISOString().split('T')[0],
  };
}

export function getMonthRange(): { start: string; end: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  };
}

export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function getPeriodRange(
  period: string,
  customStart?: string,
  customEnd?: string
): { start: string; end: string } {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  switch (period) {
    case 'daily':     return { start: today, end: today };
    case 'weekly':    return getWeekRange();
    case 'biweekly':  { const s = new Date(now); s.setDate(now.getDate() - 13); return { start: s.toISOString().split('T')[0], end: today }; }
    case 'monthly':   return getMonthRange();
    case 'quarterly': { const s = new Date(now); s.setMonth(now.getMonth() - 3);  return { start: s.toISOString().split('T')[0], end: today }; }
    case 'semiannual':{ const s = new Date(now); s.setMonth(now.getMonth() - 6);  return { start: s.toISOString().split('T')[0], end: today }; }
    case 'annual':    { const s = new Date(now); s.setFullYear(now.getFullYear() - 1); return { start: s.toISOString().split('T')[0], end: today }; }
    case 'custom':    return { start: customStart ?? today, end: customEnd ?? today };
    default:          return { start: today, end: today };
  }
}
