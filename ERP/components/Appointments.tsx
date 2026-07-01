'use client';
import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { getTodayStr, generateTimeSlots, formatCurrency, generateId } from '@/lib/utils';
import { Appointment, Service } from '@/lib/types';
import { ChevronLeft, ChevronRight, Plus, X, Check, Clock, CalendarDays, RefreshCw } from 'lucide-react';

type ModalMode = 'view' | 'edit' | 'new' | 'complete';

// ─── Mini Calendar ─────────────────────────────────────────────────────────────
function MiniCalendar({ selected, onSelect, onClose }: {
  selected: string;
  onSelect: (d: string) => void;
  onClose: () => void;
}) {
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date(selected + 'T12:00:00');
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const { year, month } = viewDate;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = getTodayStr();

  const monthNames = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
                      'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  const dayNames   = ['D','S','T','Q','Q','S','S'];

  const prevMonth = () => setViewDate(({ year, month }) =>
    month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 });
  const nextMonth = () => setViewDate(({ year, month }) =>
    month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 });

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="absolute top-full left-0 mt-2 z-50 rounded-2xl p-4 shadow-2xl"
      style={{
        background: 'linear-gradient(135deg, #1e1c18, #171510)',
        border: '1px solid rgba(201,168,76,0.3)',
        minWidth: 260,
      }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="p-1 rounded-lg" style={{ color: '#c9a84c' }}>
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-semibold" style={{ color: '#f5f0e8' }}>
          {monthNames[month]} {year}
        </span>
        <button onClick={nextMonth} className="p-1 rounded-lg" style={{ color: '#c9a84c' }}>
          <ChevronRight size={16} />
        </button>
      </div>
      {/* Day names */}
      <div className="grid grid-cols-7 mb-1">
        {dayNames.map((d, i) => (
          <div key={i} className="text-center text-xs py-1" style={{ color: '#6b5c40' }}>{d}</div>
        ))}
      </div>
      {/* Day cells */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, i) => {
          if (!day) return <div key={i} />;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isSelected = dateStr === selected;
          const isToday    = dateStr === today;
          return (
            <button key={i}
              onClick={() => { onSelect(dateStr); onClose(); }}
              className="w-8 h-8 mx-auto rounded-full text-xs flex items-center justify-center transition-all"
              style={{
                background: isSelected ? '#c9a84c' : isToday ? 'rgba(201,168,76,0.15)' : 'transparent',
                color: isSelected ? '#0d0d0d' : isToday ? '#c9a84c' : '#a09070',
                fontWeight: isSelected || isToday ? 700 : 400,
              }}>
              {day}
            </button>
          );
        })}
      </div>
      <button onClick={onClose} className="mt-3 w-full text-xs py-1.5 rounded-lg"
        style={{ color: '#6b5c40', border: '1px solid rgba(255,255,255,0.08)' }}>
        Fechar
      </button>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function Appointments() {
  const { appointments, services, clients, barbers, workingHours, addAppointment, updateAppointment, deleteAppointment, completeAppointment, fetchAppointments } = useStore();
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [showCalendar, setShowCalendar]   = useState(false);
  const [modalApt,     setModalApt]       = useState<Appointment | null>(null);
  const [modalMode,    setModalMode]      = useState<ModalMode>('view');
  const [selectedSlot, setSelectedSlot]   = useState<string | null>(null);
  const [completeModal, setCompleteModal] = useState<Appointment | null>(null);
  const [listFilter,   setListFilter]    = useState<'all' | 'pending' | 'completed'>('all');
  const [refreshing,   setRefreshing]     = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAppointments();
    setRefreshing(false);
  }, [fetchAppointments]);

  useEffect(() => {
    const id = setInterval(handleRefresh, 30000);
    return () => clearInterval(id);
  }, [handleRefresh]);

  const dateObj  = new Date(selectedDate + 'T12:00:00');
  const dow      = dateObj.getDay();
  const wh       = workingHours.find(w => w.dayOfWeek === dow)
                ?? { dayOfWeek: dow, open: false, start: '09:00', end: '19:00', slotDuration: 30 };
  const slots    = wh.open ? generateTimeSlots(wh.start, wh.end, wh.slotDuration) : [];

  const dayApts = appointments.filter(a => a.date === selectedDate);

  const getAptForSlot = (time: string) => dayApts.find(a => a.time === time);

  const navigateDate = (dir: number) => {
    const d = new Date(selectedDate + 'T12:00:00');
    d.setDate(d.getDate() + dir);
    setSelectedDate(d.toISOString().split('T')[0]);
    setShowCalendar(false);
  };

  const openSlot = (time: string) => {
    const apt = getAptForSlot(time);
    if (apt) {
      setModalApt(apt);
      setModalMode('view');
    } else {
      setSelectedSlot(time);
      setModalApt(null);
      setModalMode('new');
    }
  };

  const handleComplete = (apt: Appointment) => {
    setModalApt(null);
    setCompleteModal(apt);
  };

  const formattedDate = dateObj.toLocaleDateString('pt-PT', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  const isToday = selectedDate === getTodayStr();

  const completed = dayApts.filter(a => a.status === 'completed').length;
  const pending   = dayApts.filter(a => a.status === 'pending').length;

  const filteredList = listFilter === 'pending'   ? dayApts.filter(a => a.status === 'pending') :
                       listFilter === 'completed' ? dayApts.filter(a => a.status === 'completed') :
                       dayApts;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Refresh progress bar */}
      {refreshing && (
        <div className="fixed top-0 left-0 right-0 z-50 overflow-hidden" style={{ height: 2 }}>
          <div style={{
            height: '100%',
            background: 'linear-gradient(90deg,transparent 0%,#c9a84c 40%,#e5c060 50%,#c9a84c 60%,transparent 100%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.2s linear infinite',
          }} />
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Agendamentos</h1>
          <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>Gestão da agenda operacional</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setListFilter('pending')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-all"
            style={{
              background: listFilter === 'pending' ? 'rgba(251,191,36,0.2)' : 'rgba(251,191,36,0.08)',
              border: '1px solid rgba(251,191,36,0.3)', color: '#fbbf24',
            }}>
            <Clock size={13} /> {pending} pendente{pending !== 1 ? 's' : ''}
          </button>
          <button
            onClick={() => setListFilter('completed')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-all"
            style={{
              background: listFilter === 'completed' ? 'rgba(34,197,94,0.2)' : 'rgba(34,197,94,0.08)',
              border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e',
            }}>
            <Check size={13} /> {completed} concluído{completed !== 1 ? 's' : ''}
          </button>
          {listFilter !== 'all' && (
            <button onClick={() => setListFilter('all')} className="p-1.5 rounded-lg" style={{ color: '#6b5c40' }}>
              <X size={14} />
            </button>
          )}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            title={refreshing ? 'A atualizar...' : 'Atualizar agendamentos'}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              color:      refreshing ? '#0d0d0d' : '#c9a84c',
              background: refreshing ? 'linear-gradient(135deg,#c9a84c,#b8860b)' : 'transparent',
              border:     '1px solid rgba(201,168,76,0.3)',
              boxShadow:  refreshing ? '0 0 14px rgba(201,168,76,0.35)' : 'none',
            }}>
            <RefreshCw size={12} />
            <span className="hidden sm:inline">{refreshing ? 'A atualizar…' : 'Atualizar'}</span>
          </button>
        </div>
      </div>

      {/* Date navigator with mini calendar */}
      <div className="card-surface p-4">
        <div className="flex items-center justify-between gap-4">
          <button onClick={() => navigateDate(-1)} className="p-2 rounded-lg transition-colors"
            style={{ color: '#c9a84c', border: '1px solid rgba(201,168,76,0.2)' }}>
            <ChevronLeft size={18} />
          </button>

          <div className="relative flex-1 text-center">
            <div className="flex items-center justify-center gap-3">
              <div>
                <p className="font-semibold capitalize" style={{ color: '#f5f0e8' }}>{formattedDate}</p>
                {isToday && <span className="tag-gold text-xs mt-1 inline-block">Hoje</span>}
              </div>
              <button
                onClick={() => setShowCalendar(v => !v)}
                className="p-2 rounded-xl transition-all hover:scale-105"
                style={{ background: 'rgba(201,168,76,0.1)', color: '#c9a84c', border: '1px solid rgba(201,168,76,0.2)' }}>
                <CalendarDays size={16} />
              </button>
            </div>

            {showCalendar && (
              <div className="absolute left-1/2 -translate-x-1/2" style={{ zIndex: 50 }}>
                <MiniCalendar
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  onClose={() => setShowCalendar(false)}
                />
              </div>
            )}
          </div>

          <button onClick={() => navigateDate(1)} className="p-2 rounded-lg transition-colors"
            style={{ color: '#c9a84c', border: '1px solid rgba(201,168,76,0.2)' }}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Slots grid — cinema style */}
      {!wh.open ? (
        <div className="card-surface p-10 text-center">
          <p className="text-lg font-medium" style={{ color: '#6b5c40' }}>Barbearia fechada neste dia</p>
        </div>
      ) : (
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium" style={{ color: '#f5f0e8' }}>Horários — {wh.start} às {wh.end}</h3>
            <div className="flex items-center gap-4 text-xs" style={{ color: '#6b5c40' }}>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded status-free inline-block" />Livre</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded status-pending inline-block" />Pendente</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded status-completed inline-block" />Concluído</span>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {slots.map(time => {
              const apt    = getAptForSlot(time);
              const status = apt?.status ?? 'free';
              return (
                <SlotCard
                  key={time}
                  time={time}
                  apt={apt}
                  status={status}
                  onClick={() => openSlot(time)}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Appointment list */}
      {dayApts.length > 0 && (
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium" style={{ color: '#f5f0e8' }}>
              {listFilter === 'all' ? 'Lista de Atendimentos' :
               listFilter === 'pending' ? 'Pendentes' : 'Concluídos'}
            </h3>
            <button onClick={() => { setModalMode('new'); setSelectedSlot(slots[0] ?? '08:00'); }}
              className="btn-gold flex items-center gap-1.5 text-sm px-3 py-1.5">
              <Plus size={14} /> Novo
            </button>
          </div>
          <div className="space-y-2">
            {filteredList
              .sort((a, b) => a.time.localeCompare(b.time))
              .map(apt => (
                <AppointmentRow
                  key={apt.id}
                  apt={apt}
                  services={services}
                  onClick={() => { setModalApt(apt); setModalMode('view'); }}
                  onComplete={() => handleComplete(apt)}
                />
              ))}
            {filteredList.length === 0 && (
              <p className="text-sm text-center py-4" style={{ color: '#6b5c40' }}>
                Nenhum registo para este filtro
              </p>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {(modalMode === 'view' || modalMode === 'edit') && modalApt && (
        <AppointmentModal
          apt={modalApt}
          mode={modalMode}
          services={services}
          clients={clients}
          barbers={barbers}
          onClose={() => setModalApt(null)}
          onEdit={() => setModalMode('edit')}
          onSave={(updates: Partial<Appointment>) => { updateAppointment(modalApt.id, updates); setModalApt(null); }}
          onDelete={() => { deleteAppointment(modalApt.id); setModalApt(null); }}
          onComplete={() => handleComplete(modalApt)}
        />
      )}
      {modalMode === 'new' && selectedSlot && (
        <NewAppointmentModal
          date={selectedDate}
          time={selectedSlot}
          slots={slots}
          services={services}
          clients={clients}
          barbers={barbers}
          onClose={() => { setSelectedSlot(null); setModalMode('view'); }}
          onSave={(apt: Appointment) => { addAppointment(apt); setSelectedSlot(null); setModalMode('view'); }}
        />
      )}
      {completeModal && (
        <CompleteModal
          apt={completeModal}
          services={services}
          onClose={() => setCompleteModal(null)}
          onConfirm={(serviceIds, total) => {
            completeAppointment(completeModal.id, serviceIds, total);
            setCompleteModal(null);
          }}
        />
      )}
    </div>
  );
}

// ─── Slot card ─────────────────────────────────────────────────────────────────
function SlotCard({ time, apt, status, onClick }: { time: string; apt?: Appointment; status: string; onClick: () => void }) {
  const cls = status === 'completed' ? 'status-completed' : status === 'pending' ? 'status-pending' : 'status-free';
  return (
    <button onClick={onClick}
      className={`rounded-xl p-3 text-left transition-all hover:scale-105 hover:shadow-lg ${cls}`}
      style={{ minHeight: 72 }}>
      <p className="text-sm font-mono font-bold mb-1">{time}</p>
      {apt ? (
        <>
          <p className="text-xs font-medium truncate">{apt.clientName ?? 'Cliente'}</p>
          <p className="text-xs opacity-70 mt-0.5 truncate">
            {status === 'completed' ? 'Concluído' : 'Pendente'}
          </p>
        </>
      ) : (
        <p className="text-xs opacity-40 flex items-center gap-1"><Plus size={10} />Livre</p>
      )}
    </button>
  );
}

// ─── Appointment row ───────────────────────────────────────────────────────────
function AppointmentRow({ apt, services, onClick, onComplete }: {
  apt: Appointment; services: Service[]; onClick: () => void; onComplete: () => void;
}) {
  const svcNames = apt.services.map(sid => services.find(s => s.id === sid)?.name ?? sid).join(', ');
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl transition-colors cursor-pointer hover:bg-white/5"
      onClick={onClick}
      style={{ border: '1px solid rgba(255,255,255,0.05)' }}>
      <span className="text-sm font-mono font-bold w-14 shrink-0" style={{ color: '#c9a84c' }}>{apt.time}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" style={{ color: '#f5f0e8' }}>{apt.clientName ?? '—'}</p>
        <p className="text-xs truncate" style={{ color: '#6b5c40' }}>{svcNames || 'Sem serviços'}</p>
      </div>
      {apt.totalValue != null && (
        <span className="text-sm font-medium shrink-0" style={{ color: '#c9a84c' }}>{formatCurrency(apt.totalValue)}</span>
      )}
      <span className={`text-xs px-2 py-1 rounded-full shrink-0 ${
        apt.status === 'completed' ? 'status-completed' : apt.status === 'pending' ? 'status-pending' : 'status-free'
      }`}>
        {apt.status === 'completed' ? 'Concluído' : apt.status === 'pending' ? 'Pendente' : 'Livre'}
      </span>
      {apt.status === 'pending' && (
        <button onClick={e => { e.stopPropagation(); onComplete(); }}
          className="text-xs px-2 py-1 rounded-lg shrink-0"
          style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)' }}>
          Finalizar
        </button>
      )}
    </div>
  );
}

// ─── Appointment view/edit modal ───────────────────────────────────────────────
function AppointmentModal({ apt, mode, services, clients, barbers, onClose, onEdit, onSave, onDelete, onComplete }: any) {
  const [form, setForm] = useState({ ...apt });
  const svcNames = apt.services.map((sid: string) => services.find((s: Service) => s.id === sid)?.name ?? sid);

  if (mode === 'view') {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <div className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>
                Agendamento — {apt.time}
              </h2>
              <button onClick={onClose} style={{ color: '#6b5c40' }}><X size={20} /></button>
            </div>
            <div className="space-y-3 text-sm">
              <Row label="Cliente"    value={apt.clientName ?? '—'} />
              <Row label="Telefone"   value={apt.clientPhone ?? '—'} />
              <Row label="Data / Hora" value={`${apt.date} às ${apt.time}`} />
              <Row label="Serviços"   value={svcNames.join(', ') || '—'} />
              <Row label="Observações" value={apt.notes || '—'} />
              <Row label="Valor"      value={apt.totalValue != null ? formatCurrency(apt.totalValue) : '—'} />
              <Row label="Status"     value={apt.status === 'completed' ? 'Concluído' : apt.status === 'pending' ? 'Pendente' : 'Livre'} />
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={onEdit}   className="btn-ghost flex-1">Editar</button>
              {apt.status === 'pending' && (
                <button onClick={onComplete} className="btn-gold flex-1">Finalizar</button>
              )}
              <button onClick={onDelete}
                className="px-4 py-2 rounded-lg text-red-400 border border-red-400/30 hover:bg-red-400/10 transition-colors">
                Excluir
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <EditForm
          form={form}
          services={services}
          clients={clients}
          barbers={barbers}
          slots={[]}
          title={`Editar — ${apt.time}`}
          onClose={onClose}
          onChange={setForm}
          onSave={() => onSave(form)}
        />
      </div>
    </div>
  );
}

// ─── New appointment modal ─────────────────────────────────────────────────────
function NewAppointmentModal({ date, time, slots, services, clients, barbers, onClose, onSave }: any) {
  const [form, setForm] = useState({
    id: generateId(),
    date,
    time,
    clientId: '', clientName: '', clientPhone: '',
    barberId: barbers[0]?.id ?? 'b1',
    services: [] as string[],
    status: 'pending' as const,
    notes: '',
    createdAt: getTodayStr(),
    totalValue: 0,
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <EditForm
          form={form}
          services={services}
          clients={clients}
          barbers={barbers}
          slots={slots}
          title={`Novo Agendamento`}
          onClose={onClose}
          onChange={setForm}
          onSave={() => onSave(form)}
        />
      </div>
    </div>
  );
}

// ─── Edit form (shared) ────────────────────────────────────────────────────────
function EditForm({ form, services, slots, title, onClose, onChange, onSave }: any) {
  // Normalize stored service names → IDs (site bookings store names)
  const resolveServiceIds = (raw: string[]) => raw.map((v: string) => {
    const byId = services.find((s: Service) => s.id === v);
    if (byId) return byId.id;
    const byName = services.find((s: Service) => s.name === v);
    if (byName) return byName.id;
    return v;
  });
  const resolvedServices = resolveServiceIds(form.services ?? []);

  const toggleService = (id: string) => {
    onChange({ ...form, services: resolvedServices.includes(id) ? resolvedServices.filter((s: string) => s !== id) : [...resolvedServices, id] });
  };
  const total = resolvedServices.reduce((sum: number, sid: string) => {
    return sum + (services.find((s: Service) => s.id === sid)?.price ?? 0);
  }, 0);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-serif text-xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>{title}</h2>
        <button onClick={onClose} style={{ color: '#6b5c40' }}><X size={20} /></button>
      </div>
      <div className="space-y-4">
        {/* Time selector (for new appointments) */}
        {slots.length > 0 && (
          <div>
            <label className="label-field">Horário</label>
            <select className="input-dark" value={form.time} onChange={e => onChange({ ...form, time: e.target.value })}>
              {slots.map((t: string) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-field">Nome do Cliente</label>
            <input className="input-dark" value={form.clientName ?? ''} onChange={e => onChange({ ...form, clientName: e.target.value })} placeholder="Nome completo" />
          </div>
          <div>
            <label className="label-field">Telefone</label>
            <input className="input-dark" value={form.clientPhone ?? ''} onChange={e => onChange({ ...form, clientPhone: e.target.value })} placeholder="+351 9XX XXX XXX" />
          </div>
        </div>
        <div>
          <label className="label-field">Observações</label>
          <textarea className="input-dark resize-none" rows={2} value={form.notes ?? ''} onChange={e => onChange({ ...form, notes: e.target.value })} placeholder="Preferências, observações..." />
        </div>
        <div>
          <label className="label-field mb-2 block">Serviços</label>
          <div className="grid grid-cols-2 gap-2">
            {services.filter((s: Service) => s.active).map((svc: Service) => {
              const sel = resolvedServices.includes(svc.id);
              return (
                <button key={svc.id} onClick={() => toggleService(svc.id)}
                  className="flex items-center justify-between p-3 rounded-xl text-sm text-left transition-all"
                  style={{
                    background: sel ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.03)',
                    border: sel ? '1px solid rgba(201,168,76,0.5)' : '1px solid rgba(255,255,255,0.08)',
                    color: sel ? '#c9a84c' : '#a09070',
                  }}>
                  <span>{svc.name}</span>
                  <span className="font-medium">{formatCurrency(svc.price)}</span>
                </button>
              );
            })}
          </div>
        </div>
        {total > 0 && (
          <div className="flex items-center justify-between p-3 rounded-xl"
            style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)' }}>
            <span style={{ color: '#a09070' }}>Total estimado</span>
            <span className="font-bold text-lg font-serif" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif' }}>{formatCurrency(total)}</span>
          </div>
        )}
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
          <button onClick={onSave}  className="btn-gold flex-1">Salvar</button>
        </div>
      </div>
    </div>
  );
}

// ─── Complete modal ────────────────────────────────────────────────────────────
function CompleteModal({ apt, services, onClose, onConfirm }: {
  apt: Appointment; services: Service[]; onClose: () => void; onConfirm: (serviceIds: string[], total: number) => void;
}) {
  // Resolve service names → IDs (site sends names; ERP may use different IDs)
  const resolveIds = (raw: string[]) => raw.map(v => {
    const byId   = services.find(s => s.id   === v);
    if (byId)   return byId.id;
    const byName = services.find(s => s.name === v);
    if (byName) return byName.id;
    return v;
  });

  const [selected, setSelected] = useState<string[]>(() => resolveIds(apt.services ?? []));
  const [editMode, setEditMode] = useState((apt.services ?? []).length === 0);

  const toggle = (id: string) => setSelected(sel => sel.includes(id) ? sel.filter(s => s !== id) : [...sel, id]);
  const total = selected.reduce((sum, sid) => sum + (services.find(s => s.id === sid)?.price ?? 0), 0);
  const selectedSvcs = selected.map(sid => services.find(s => s.id === sid)).filter((s): s is Service => !!s);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-serif text-xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>
              Finalizar Atendimento
            </h2>
            <button onClick={onClose} style={{ color: '#6b5c40' }}><X size={20} /></button>
          </div>

          {/* Client info */}
          <div className="flex items-center gap-2 mb-5 flex-wrap">
            <p className="text-sm" style={{ color: '#6b5c40' }}>
              Cliente: <span style={{ color: '#a09070' }}>{apt.clientName}</span> · {apt.time}
            </p>
            {apt.source === 'site' && (
              <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(201,168,76,0.15)', color: '#c9a84c', border: '1px solid rgba(201,168,76,0.3)' }}>
                Agendado pelo site
              </span>
            )}
          </div>

          {!editMode ? (
            // ── CONFIRMATION VIEW — serviços já definidos, só confirmar ─────────
            <>
              <p className="text-xs font-medium uppercase tracking-wide mb-3" style={{ color: '#6b5c40' }}>
                {apt.source === 'site' ? 'Serviços solicitados — confirme e finalize' : 'Serviços realizados'}
              </p>
              <div className="space-y-2 mb-5">
                {selectedSvcs.length > 0 ? selectedSvcs.map(svc => (
                  <div key={svc.id} className="flex items-center justify-between p-3.5 rounded-xl"
                    style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded flex items-center justify-center shrink-0" style={{ background: '#c9a84c' }}>
                        <Check size={12} color="#0d0d0d" />
                      </div>
                      <span className="text-sm" style={{ color: '#f5f0e8' }}>{svc.name}</span>
                    </div>
                    <span className="font-medium text-sm shrink-0" style={{ color: '#c9a84c' }}>{formatCurrency(svc.price)}</span>
                  </div>
                )) : (
                  <div className="py-4 text-center text-sm" style={{ color: '#6b5c40' }}>Nenhum serviço selecionado</div>
                )}
              </div>

              {/* Total */}
              <div className="p-4 rounded-xl mb-5" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
                <div className="flex items-center justify-between">
                  <span className="font-medium" style={{ color: '#f5f0e8' }}>Total a Cobrar</span>
                  <span className="text-2xl font-bold font-serif" style={{ color: '#22c55e', fontFamily: 'Playfair Display, serif' }}>{formatCurrency(total)}</span>
                </div>
                <p className="text-xs mt-1" style={{ color: '#6b5c40' }}>
                  {selected.length} serviço{selected.length !== 1 ? 's' : ''}
                </p>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setEditMode(true)} className="btn-ghost flex-1">Editar Serviços</button>
                <button
                  onClick={() => onConfirm(selected, total)}
                  disabled={selected.length === 0}
                  className="btn-gold flex-1 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  <Check size={16} /> Confirmar Venda
                </button>
              </div>
            </>
          ) : (
            // ── EDIT VIEW — seleção manual de serviços ────────────────────────
            <>
              <p className="text-xs font-medium uppercase tracking-wide mb-3" style={{ color: '#6b5c40' }}>
                Selecione os serviços realizados
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto mb-4">
                {services.filter(s => s.active).map(svc => {
                  const sel = selected.includes(svc.id);
                  return (
                    <button key={svc.id} onClick={() => toggle(svc.id)}
                      className="flex items-center justify-between w-full p-3.5 rounded-xl text-sm transition-all"
                      style={{
                        background: sel ? 'rgba(201,168,76,0.12)' : 'rgba(255,255,255,0.03)',
                        border: sel ? '1px solid rgba(201,168,76,0.4)' : '1px solid rgba(255,255,255,0.06)',
                      }}>
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded flex items-center justify-center"
                          style={{ background: sel ? '#c9a84c' : 'transparent', border: sel ? 'none' : '1px solid rgba(255,255,255,0.2)' }}>
                          {sel && <Check size={12} color="#0d0d0d" />}
                        </div>
                        <span style={{ color: sel ? '#f5f0e8' : '#a09070' }}>{svc.name}</span>
                      </div>
                      <span className="font-medium" style={{ color: sel ? '#c9a84c' : '#6b5c40' }}>{formatCurrency(svc.price)}</span>
                    </button>
                  );
                })}
              </div>

              {total > 0 && (
                <div className="flex items-center justify-between p-3 rounded-xl mb-4"
                  style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)' }}>
                  <span className="text-sm" style={{ color: '#a09070' }}>Total</span>
                  <span className="font-bold font-serif" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif' }}>{formatCurrency(total)}</span>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
                <button
                  onClick={() => setEditMode(false)}
                  className="btn-gold flex-1 flex items-center justify-center gap-2">
                  <Check size={16} /> Confirmar Seleção
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="w-28 shrink-0 text-xs font-medium uppercase tracking-wide" style={{ color: '#6b5c40' }}>{label}</span>
      <span style={{ color: '#f5f0e8' }}>{value}</span>
    </div>
  );
}
