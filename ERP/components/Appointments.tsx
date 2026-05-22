'use client';
import { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { getTodayStr, generateTimeSlots, formatCurrency, generateId } from '@/lib/utils';
import { Appointment, Service } from '@/lib/types';
import { ChevronLeft, ChevronRight, Plus, X, Check, Clock, User, Phone, Scissors, AlertCircle } from 'lucide-react';

type ModalMode = 'view' | 'edit' | 'new' | 'complete';

export default function Appointments() {
  const { appointments, services, clients, barbers, workingHours, addAppointment, updateAppointment, deleteAppointment, completeAppointment } = useStore();
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [modalApt, setModalApt] = useState<Appointment | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>('view');
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [completeModal, setCompleteModal] = useState<Appointment | null>(null);

  // Get working hours for selected date day of week
  const dateObj = new Date(selectedDate + 'T12:00:00');
  const dow = dateObj.getDay();
  const wh = workingHours.find(w => w.dayOfWeek === dow) ?? workingHours[1];
  const slots = wh.open ? generateTimeSlots(wh.start, wh.end, wh.slotDuration) : [];

  // Filter appointments for selected date
  const dayApts = appointments.filter(a => a.date === selectedDate);

  const getAptForSlot = (time: string) =>
    dayApts.find(a => a.time === time);

  const navigateDate = (dir: number) => {
    const d = new Date(selectedDate + 'T12:00:00');
    d.setDate(d.getDate() + dir);
    setSelectedDate(d.toISOString().split('T')[0]);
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

  const formattedDate = dateObj.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  const isToday = selectedDate === getTodayStr();

  const completed = dayApts.filter(a => a.status === 'completed').length;
  const pending = dayApts.filter(a => a.status === 'pending').length;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Agendamentos</h1>
          <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>Gestão da agenda operacional</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 px-3 py-1 rounded-lg text-sm" style={{ background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)', color: '#fbbf24' }}>
            <Clock size={14} /> {pending} pendente{pending !== 1 ? 's' : ''}
          </div>
          <div className="flex items-center gap-1 px-3 py-1 rounded-lg text-sm" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', color: '#22c55e' }}>
            <Check size={14} /> {completed} concluído{completed !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Date navigator */}
      <div className="card-surface p-4">
        <div className="flex items-center justify-between gap-4">
          <button onClick={() => navigateDate(-1)} className="p-2 rounded-lg transition-colors" style={{ color: '#c9a84c', border: '1px solid rgba(201,168,76,0.2)' }}>
            <ChevronLeft size={18} />
          </button>
          <div className="text-center">
            <p className="font-semibold capitalize" style={{ color: '#f5f0e8' }}>{formattedDate}</p>
            {isToday && <span className="tag-gold text-xs mt-1 inline-block">Hoje</span>}
          </div>
          <button onClick={() => navigateDate(1)} className="p-2 rounded-lg transition-colors" style={{ color: '#c9a84c', border: '1px solid rgba(201,168,76,0.2)' }}>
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
              const apt = getAptForSlot(time);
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

      {/* List view */}
      {dayApts.length > 0 && (
        <div className="card-surface p-5">
          <h3 className="font-medium mb-4" style={{ color: '#f5f0e8' }}>Lista de Atendimentos</h3>
          <div className="space-y-2">
            {dayApts.sort((a, b) => a.time.localeCompare(b.time)).map(apt => (
              <AppointmentRow
                key={apt.id}
                apt={apt}
                services={services}
                onClick={() => { setModalApt(apt); setModalMode('view'); }}
                onComplete={() => handleComplete(apt)}
              />
            ))}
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

function SlotCard({ time, apt, status, onClick }: { time: string; apt?: Appointment; status: string; onClick: () => void }) {
  const statusClass = status === 'completed' ? 'status-completed' : status === 'pending' ? 'status-pending' : 'status-free';
  return (
    <button
      onClick={onClick}
      className={`rounded-xl p-3 text-left transition-all hover:scale-105 hover:shadow-lg ${statusClass}`}
      style={{ minHeight: 72 }}
    >
      <p className="text-sm font-mono font-bold mb-1">{time}</p>
      {apt ? (
        <>
          <p className="text-xs font-medium truncate">{apt.clientName ?? 'Cliente'}</p>
          <p className="text-xs opacity-70 mt-0.5 truncate">
            {status === 'completed' ? 'Concluído' : 'Pendente'}
          </p>
        </>
      ) : (
        <p className="text-xs opacity-50">Livre</p>
      )}
    </button>
  );
}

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
      {apt.totalValue && <span className="text-sm font-medium shrink-0" style={{ color: '#c9a84c' }}>{formatCurrency(apt.totalValue)}</span>}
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
              <Row label="Cliente" value={apt.clientName ?? '—'} />
              <Row label="Telefone" value={apt.clientPhone ?? '—'} />
              <Row label="Data / Hora" value={`${apt.date} às ${apt.time}`} />
              <Row label="Serviços" value={svcNames.join(', ') || '—'} />
              <Row label="Observações" value={apt.notes || '—'} />
              <Row label="Valor" value={apt.totalValue ? formatCurrency(apt.totalValue) : '—'} />
              <Row label="Status" value={apt.status === 'completed' ? 'Concluído' : apt.status === 'pending' ? 'Pendente' : 'Livre'} />
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={onEdit} className="btn-ghost flex-1">Editar</button>
              {apt.status === 'pending' && (
                <button onClick={onComplete} className="btn-gold flex-1">Finalizar</button>
              )}
              <button onClick={onDelete} className="px-4 py-2 rounded-lg text-red-400 border border-red-400/30 hover:bg-red-400/10 transition-colors">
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
          title={`Editar — ${apt.time}`}
          onClose={onClose}
          onChange={setForm}
          onSave={() => onSave(form)}
        />
      </div>
    </div>
  );
}

function NewAppointmentModal({ date, time, services, clients, barbers, onClose, onSave }: any) {
  const [form, setForm] = useState({
    id: generateId(),
    date, time,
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
          title={`Novo Agendamento — ${time}`}
          onClose={onClose}
          onChange={setForm}
          onSave={() => onSave(form)}
        />
      </div>
    </div>
  );
}

function EditForm({ form, services, clients, barbers, title, onClose, onChange, onSave }: any) {
  const toggleService = (id: string) => {
    const cur: string[] = form.services ?? [];
    if (cur.includes(id)) {
      onChange({ ...form, services: cur.filter((s: string) => s !== id) });
    } else {
      onChange({ ...form, services: [...cur, id] });
    }
  };
  const total = (form.services ?? []).reduce((sum: number, sid: string) => {
    const svc = services.find((s: Service) => s.id === sid);
    return sum + (svc?.price ?? 0);
  }, 0);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-serif text-xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>{title}</h2>
        <button onClick={onClose} style={{ color: '#6b5c40' }}><X size={20} /></button>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-field">Nome do Cliente</label>
            <input className="input-dark" value={form.clientName ?? ''} onChange={e => onChange({ ...form, clientName: e.target.value })} placeholder="Nome completo" />
          </div>
          <div>
            <label className="label-field">Telefone</label>
            <input className="input-dark" value={form.clientPhone ?? ''} onChange={e => onChange({ ...form, clientPhone: e.target.value })} placeholder="(11) 99999-9999" />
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
              const sel = (form.services ?? []).includes(svc.id);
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
          <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)' }}>
            <span style={{ color: '#a09070' }}>Total estimado</span>
            <span className="font-bold text-lg font-serif" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif' }}>{formatCurrency(total)}</span>
          </div>
        )}
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
          <button onClick={onSave} className="btn-gold flex-1">Salvar</button>
        </div>
      </div>
    </div>
  );
}

function CompleteModal({ apt, services, onClose, onConfirm }: {
  apt: Appointment; services: Service[]; onClose: () => void; onConfirm: (serviceIds: string[], total: number) => void;
}) {
  const [selected, setSelected] = useState<string[]>(apt.services ?? []);

  const toggle = (id: string) => {
    setSelected(sel => sel.includes(id) ? sel.filter(s => s !== id) : [...sel, id]);
  };

  const total = selected.reduce((sum, sid) => {
    const svc = services.find(s => s.id === sid);
    return sum + (svc?.price ?? 0);
  }, 0);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-serif text-xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>
              Finalizar Atendimento
            </h2>
            <button onClick={onClose} style={{ color: '#6b5c40' }}><X size={20} /></button>
          </div>
          <p className="text-sm mb-5" style={{ color: '#6b5c40' }}>
            Cliente: <span style={{ color: '#a09070' }}>{apt.clientName}</span> · {apt.time}
          </p>

          <p className="text-xs font-medium uppercase tracking-wide mb-3" style={{ color: '#6b5c40' }}>Selecione os serviços realizados</p>
          <div className="space-y-2 max-h-64 overflow-y-auto">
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
                    <div className="w-5 h-5 rounded flex items-center justify-center" style={{ background: sel ? '#c9a84c' : 'transparent', border: sel ? 'none' : '1px solid rgba(255,255,255,0.2)' }}>
                      {sel && <Check size={12} color="#0d0d0d" />}
                    </div>
                    <span style={{ color: sel ? '#f5f0e8' : '#a09070' }}>{svc.name}</span>
                  </div>
                  <span className="font-medium" style={{ color: sel ? '#c9a84c' : '#6b5c40' }}>{formatCurrency(svc.price)}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 p-4 rounded-xl" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
            <div className="flex items-center justify-between">
              <span className="font-medium" style={{ color: '#f5f0e8' }}>Total a Cobrar</span>
              <span className="text-2xl font-bold font-serif" style={{ color: '#22c55e', fontFamily: 'Playfair Display, serif' }}>{formatCurrency(total)}</span>
            </div>
            <p className="text-xs mt-1" style={{ color: '#6b5c40' }}>{selected.length} serviço{selected.length !== 1 ? 's' : ''} selecionado{selected.length !== 1 ? 's' : ''}</p>
          </div>

          <div className="flex gap-3 mt-5">
            <button onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
            <button
              onClick={() => onConfirm(selected, total)}
              disabled={selected.length === 0}
              className="btn-gold flex-1 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              <Check size={16} /> Confirmar e Lançar
            </button>
          </div>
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
