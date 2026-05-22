'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Service, Barber } from '@/lib/types';
import { formatCurrency, generateId, getDayName } from '@/lib/utils';
import { Plus, Edit2, Trash2, Check, X, ShieldCheck, Clock, Users, Scissors, DollarSign } from 'lucide-react';

type Section = 'services' | 'hours' | 'barbers' | 'goals';

export default function Rules() {
  const [section, setSection] = useState<Section>('services');

  const sections = [
    { id: 'services' as Section, label: 'Serviços & Preços', icon: Scissors },
    { id: 'hours' as Section, label: 'Horários', icon: Clock },
    { id: 'barbers' as Section, label: 'Barbeiros', icon: Users },
    { id: 'goals' as Section, label: 'Metas', icon: DollarSign },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <ShieldCheck size={24} style={{ color: '#c9a84c' }} />
        <div>
          <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Regras do Sistema</h1>
          <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>Acesso exclusivo do Administrador</p>
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex gap-2 flex-wrap">
        {sections.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setSection(id)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{
              background: section === id ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.04)',
              border: section === id ? '1px solid rgba(201,168,76,0.4)' : '1px solid rgba(255,255,255,0.08)',
              color: section === id ? '#c9a84c' : '#6b5c40',
            }}>
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {section === 'services' && <ServicesSection />}
      {section === 'hours' && <HoursSection />}
      {section === 'barbers' && <BarbersSection />}
      {section === 'goals' && <GoalsSection />}
    </div>
  );
}

function ServicesSection() {
  const { services, addService, updateService, deleteService } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Service>>({});
  const [showNew, setShowNew] = useState(false);
  const [newSvc, setNewSvc] = useState({ name: '', price: '', duration: '30' });

  const startEdit = (svc: Service) => { setEditing(svc.id); setEditData({ ...svc }); };
  const saveEdit = () => { if (editing) { updateService(editing, editData); setEditing(null); } };

  return (
    <div className="card-surface overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'rgba(201,168,76,0.1)' }}>
        <h3 className="font-medium" style={{ color: '#f5f0e8' }}>Tabela de Serviços e Preços</h3>
        <button onClick={() => setShowNew(!showNew)} className="btn-gold flex items-center gap-2 text-sm py-2">
          <Plus size={15} /> Novo Serviço
        </button>
      </div>

      {showNew && (
        <div className="p-5 border-b" style={{ borderColor: 'rgba(201,168,76,0.1)', background: 'rgba(201,168,76,0.04)' }}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="label-field">Nome do Serviço</label>
              <input className="input-dark" value={newSvc.name} onChange={e => setNewSvc({ ...newSvc, name: e.target.value })} placeholder="Ex: Corte Masculino" />
            </div>
            <div>
              <label className="label-field">Preço (R$)</label>
              <input className="input-dark" type="number" value={newSvc.price} onChange={e => setNewSvc({ ...newSvc, price: e.target.value })} placeholder="0,00" />
            </div>
            <div>
              <label className="label-field">Duração (min)</label>
              <input className="input-dark" type="number" value={newSvc.duration} onChange={e => setNewSvc({ ...newSvc, duration: e.target.value })} placeholder="30" />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => setShowNew(false)} className="btn-ghost text-sm py-2">Cancelar</button>
            <button
              onClick={() => {
                if (newSvc.name && newSvc.price) {
                  addService({ id: generateId(), name: newSvc.name, price: parseFloat(newSvc.price), duration: parseInt(newSvc.duration) || 30, active: true });
                  setNewSvc({ name: '', price: '', duration: '30' });
                  setShowNew(false);
                }
              }}
              className="btn-gold text-sm py-2">
              Adicionar
            </button>
          </div>
        </div>
      )}

      <table className="w-full text-sm">
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(201,168,76,0.1)' }}>
            {['Serviço', 'Preço', 'Duração', 'Status', ''].map(h => (
              <th key={h} className="text-left px-5 py-3 text-xs font-medium uppercase tracking-wide" style={{ color: '#6b5c40' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {services.map(svc => (
            <tr key={svc.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <td className="px-5 py-3">
                {editing === svc.id ? (
                  <input className="input-dark text-sm py-1" value={editData.name ?? ''} onChange={e => setEditData({ ...editData, name: e.target.value })} />
                ) : (
                  <span style={{ color: '#f5f0e8' }}>{svc.name}</span>
                )}
              </td>
              <td className="px-5 py-3">
                {editing === svc.id ? (
                  <input className="input-dark text-sm py-1 w-24" type="number" value={editData.price ?? ''} onChange={e => setEditData({ ...editData, price: parseFloat(e.target.value) })} />
                ) : (
                  <span style={{ color: '#c9a84c' }}>{formatCurrency(svc.price)}</span>
                )}
              </td>
              <td className="px-5 py-3">
                {editing === svc.id ? (
                  <input className="input-dark text-sm py-1 w-20" type="number" value={editData.duration ?? ''} onChange={e => setEditData({ ...editData, duration: parseInt(e.target.value) })} />
                ) : (
                  <span style={{ color: '#a09070' }}>{svc.duration} min</span>
                )}
              </td>
              <td className="px-5 py-3">
                <button onClick={() => updateService(svc.id, { active: !svc.active })}
                  className="text-xs px-3 py-1 rounded-full"
                  style={{
                    background: svc.active ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                    border: svc.active ? '1px solid rgba(34,197,94,0.3)' : '1px solid rgba(239,68,68,0.3)',
                    color: svc.active ? '#22c55e' : '#ef4444',
                  }}>
                  {svc.active ? 'Ativo' : 'Inativo'}
                </button>
              </td>
              <td className="px-5 py-3">
                {editing === svc.id ? (
                  <div className="flex gap-2">
                    <button onClick={saveEdit} style={{ color: '#22c55e' }}><Check size={16} /></button>
                    <button onClick={() => setEditing(null)} style={{ color: '#ef4444' }}><X size={16} /></button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(svc)} style={{ color: '#a09070' }}><Edit2 size={15} /></button>
                    <button onClick={() => deleteService(svc.id)} style={{ color: '#6b5c40' }}><Trash2 size={15} /></button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HoursSection() {
  const { workingHours, updateWorkingHours } = useStore();
  return (
    <div className="card-surface overflow-hidden">
      <div className="p-5 border-b" style={{ borderColor: 'rgba(201,168,76,0.1)' }}>
        <h3 className="font-medium" style={{ color: '#f5f0e8' }}>Horários de Funcionamento</h3>
        <p className="text-sm mt-1" style={{ color: '#6b5c40' }}>Configure os horários e duração dos slots de agendamento</p>
      </div>
      <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
        {workingHours.map(wh => (
          <div key={wh.dayOfWeek} className="flex flex-col sm:flex-row sm:items-center gap-4 p-5">
            <div className="w-24 shrink-0">
              <span className="font-medium" style={{ color: '#f5f0e8' }}>{getDayName(wh.dayOfWeek)}</span>
            </div>
            <button
              onClick={() => updateWorkingHours(wh.dayOfWeek, { open: !wh.open })}
              className="text-sm px-3 py-1.5 rounded-lg w-20 shrink-0"
              style={{
                background: wh.open ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                border: wh.open ? '1px solid rgba(34,197,94,0.3)' : '1px solid rgba(239,68,68,0.3)',
                color: wh.open ? '#22c55e' : '#ef4444',
              }}>
              {wh.open ? 'Aberto' : 'Fechado'}
            </button>
            {wh.open && (
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <label className="text-xs" style={{ color: '#6b5c40' }}>Abertura</label>
                  <input
                    type="time"
                    className="input-dark py-1 px-2 text-sm w-28"
                    value={wh.start}
                    onChange={e => updateWorkingHours(wh.dayOfWeek, { start: e.target.value })}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs" style={{ color: '#6b5c40' }}>Fechamento</label>
                  <input
                    type="time"
                    className="input-dark py-1 px-2 text-sm w-28"
                    value={wh.end}
                    onChange={e => updateWorkingHours(wh.dayOfWeek, { end: e.target.value })}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs" style={{ color: '#6b5c40' }}>Slot (min)</label>
                  <input
                    type="number"
                    className="input-dark py-1 px-2 text-sm w-20"
                    value={wh.slotDuration}
                    onChange={e => updateWorkingHours(wh.dayOfWeek, { slotDuration: parseInt(e.target.value) || 30 })}
                    min={10} max={120}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function BarbersSection() {
  const { barbers, addBarber, updateBarber } = useStore();
  const [showNew, setShowNew] = useState(false);
  const [newB, setNewB] = useState({ name: '', username: '', since: '', commission: '50' });

  return (
    <div className="card-surface overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'rgba(201,168,76,0.1)' }}>
        <h3 className="font-medium" style={{ color: '#f5f0e8' }}>Barbeiros Cadastrados</h3>
        <button onClick={() => setShowNew(!showNew)} className="btn-gold flex items-center gap-2 text-sm py-2">
          <Plus size={15} /> Novo Barbeiro
        </button>
      </div>

      {showNew && (
        <div className="p-5 border-b" style={{ borderColor: 'rgba(201,168,76,0.1)', background: 'rgba(201,168,76,0.04)' }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label-field">Nome Completo</label><input className="input-dark" value={newB.name} onChange={e => setNewB({ ...newB, name: e.target.value })} /></div>
            <div><label className="label-field">Usuário Login</label><input className="input-dark" value={newB.username} onChange={e => setNewB({ ...newB, username: e.target.value })} /></div>
            <div><label className="label-field">Barbeiro desde (ano)</label><input className="input-dark" type="number" value={newB.since} onChange={e => setNewB({ ...newB, since: e.target.value })} /></div>
            <div><label className="label-field">Comissão (%)</label><input className="input-dark" type="number" value={newB.commission} onChange={e => setNewB({ ...newB, commission: e.target.value })} /></div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => setShowNew(false)} className="btn-ghost text-sm py-2">Cancelar</button>
            <button onClick={() => {
              if (newB.name) {
                addBarber({ id: generateId(), name: newB.name, username: newB.username, since: parseInt(newB.since) || undefined, active: true, commission: parseFloat(newB.commission) || 50 });
                setNewB({ name: '', username: '', since: '', commission: '50' });
                setShowNew(false);
              }
            }} className="btn-gold text-sm py-2">Adicionar</button>
          </div>
        </div>
      )}

      <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
        {barbers.map(b => (
          <div key={b.id} className="flex items-center gap-4 p-5">
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold"
              style={{ background: 'rgba(201,168,76,0.15)', color: '#c9a84c' }}>{b.name.charAt(0)}</div>
            <div className="flex-1">
              <p className="font-medium" style={{ color: '#f5f0e8' }}>{b.name}</p>
              <p className="text-xs" style={{ color: '#6b5c40' }}>
                @{b.username} · {b.since ? `Desde ${b.since}` : ''} · Comissão {b.commission ?? 50}%
              </p>
            </div>
            <button onClick={() => updateBarber(b.id, { active: !b.active })}
              className="text-xs px-3 py-1.5 rounded-lg"
              style={{
                background: b.active ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                border: b.active ? '1px solid rgba(34,197,94,0.3)' : '1px solid rgba(239,68,68,0.3)',
                color: b.active ? '#22c55e' : '#ef4444',
              }}>
              {b.active ? 'Ativo' : 'Inativo'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function GoalsSection() {
  const { goals, updateGoal } = useStore();
  const [editing, setEditing] = useState<{ [id: string]: string }>({});

  return (
    <div className="card-surface p-5">
      <h3 className="font-medium mb-4" style={{ color: '#f5f0e8' }}>Configuração de Metas</h3>
      <div className="space-y-4">
        {goals.map(g => {
          const label = g.type === 'daily' ? 'Meta Diária' : g.type === 'weekly' ? 'Meta Semanal' : 'Meta Mensal';
          const isEditing = editing[g.id] !== undefined;
          return (
            <div key={g.id} className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div>
                <p className="font-medium" style={{ color: '#f5f0e8' }}>{label}</p>
                <p className="text-xs" style={{ color: '#6b5c40' }}>Atualizado automaticamente no período</p>
              </div>
              <div className="flex items-center gap-3">
                {isEditing ? (
                  <>
                    <span style={{ color: '#6b5c40' }}>R$</span>
                    <input
                      className="input-dark w-28 py-1 text-right"
                      value={editing[g.id]}
                      onChange={e => setEditing({ ...editing, [g.id]: e.target.value })}
                    />
                    <button onClick={() => {
                      const val = parseFloat(editing[g.id].replace(',', '.'));
                      if (!isNaN(val) && val > 0) updateGoal(g.id, { target: val });
                      const { [g.id]: _, ...rest } = editing;
                      setEditing(rest);
                    }} style={{ color: '#22c55e' }}><Check size={16} /></button>
                    <button onClick={() => {
                      const { [g.id]: _, ...rest } = editing;
                      setEditing(rest);
                    }} style={{ color: '#ef4444' }}><X size={16} /></button>
                  </>
                ) : (
                  <>
                    <span className="text-lg font-bold font-serif" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif' }}>{formatCurrency(g.target)}</span>
                    <button onClick={() => setEditing({ ...editing, [g.id]: String(g.target) })} style={{ color: '#6b5c40' }}><Edit2 size={15} /></button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
