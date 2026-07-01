'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Service } from '@/lib/types';
import { formatCurrency, generateId } from '@/lib/utils';
import { Plus, X, Edit2, Check, Scissors, Clock, DollarSign } from 'lucide-react';

export default function Services() {
  const { services, addService, updateService, deleteService, financialRecords } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editSvc, setEditSvc] = useState<Service | null>(null);
  const [form, setForm] = useState({ name: '', price: '', duration: '30' });

  // Sales count per service name
  const salesCount: Record<string, number> = {};
  financialRecords.forEach(r => r.services.forEach(sv => { salesCount[sv] = (salesCount[sv] || 0) + 1; }));

  const openNew = () => { setEditSvc(null); setForm({ name: '', price: '', duration: '30' }); setShowForm(true); };
  const openEdit = (s: Service) => { setEditSvc(s); setForm({ name: s.name, price: String(s.price), duration: String(s.duration) }); setShowForm(true); };

  const handleSave = () => {
    const price = parseFloat(form.price.replace(',', '.'));
    const duration = parseInt(form.duration) || 30;
    if (!form.name || isNaN(price)) return;
    if (editSvc) {
      updateService(editSvc.id, { name: form.name, price, duration });
    } else {
      addService({ id: generateId(), name: form.name, price, duration, active: true });
    }
    setShowForm(false);
  };

  const active = services.filter(s => s.active);
  const inactive = services.filter(s => !s.active);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Serviços</h1>
          <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>{active.length} serviços ativos</p>
        </div>
        <button onClick={openNew} className="btn-gold flex items-center gap-2">
          <Plus size={16} /> Novo Serviço
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Serviços Ativos" value={String(active.length)} icon={Scissors} />
        <StatCard label="Serviço + Caro"   value={formatCurrency(services.length > 0 ? Math.max(...services.map(s => s.price))    : 0)} icon={DollarSign} />
        <StatCard label="Serviço + Rápido" value={services.length > 0 ? `${Math.min(...services.map(s => s.duration))} min` : '—'}        icon={Clock} />
        <StatCard label="Preço Médio"       value={formatCurrency(services.length > 0 ? services.reduce((s, sv) => s + sv.price, 0) / services.length : 0)} icon={DollarSign} />
      </div>

      {/* Active services grid */}
      <div>
        <h2 className="text-sm font-medium uppercase tracking-wide mb-3" style={{ color: '#6b5c40' }}>Serviços Ativos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {active.map(svc => {
            const sold = salesCount[svc.name] ?? 0;
            return (
              <ServiceCard
                key={svc.id}
                svc={svc}
                sold={sold}
                onEdit={() => openEdit(svc)}
                onToggle={() => updateService(svc.id, { active: false })}
                onDelete={() => deleteService(svc.id)}
              />
            );
          })}
        </div>
      </div>

      {inactive.length > 0 && (
        <div>
          <h2 className="text-sm font-medium uppercase tracking-wide mb-3" style={{ color: '#6b5c40' }}>Serviços Inativos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 opacity-60">
            {inactive.map(svc => (
              <ServiceCard
                key={svc.id}
                svc={svc}
                sold={0}
                onEdit={() => openEdit(svc)}
                onToggle={() => updateService(svc.id, { active: true })}
                onDelete={() => deleteService(svc.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-serif text-xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>
                  {editSvc ? 'Editar Serviço' : 'Novo Serviço'}
                </h2>
                <button onClick={() => setShowForm(false)} style={{ color: '#6b5c40' }}><X size={20} /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="label-field">Nome do Serviço *</label>
                  <input className="input-dark" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex: Corte Masculino" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-field">Preço (€) *</label>
                    <input className="input-dark" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="45.00" step="0.01" />
                  </div>
                  <div>
                    <label className="label-field">Duração (min)</label>
                    <input className="input-dark" type="number" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="30" min="5" />
                  </div>
                </div>
                {form.price && (
                  <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)' }}>
                    <p className="text-xs" style={{ color: '#6b5c40' }}>Prévia</p>
                    <p className="text-xl font-bold font-serif" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif' }}>
                      {formatCurrency(parseFloat(form.price) || 0)}
                    </p>
                  </div>
                )}
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowForm(false)} className="btn-ghost flex-1">Cancelar</button>
                  <button onClick={handleSave} className="btn-gold flex-1" disabled={!form.name || !form.price}>Salvar</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ServiceCard({ svc, sold, onEdit, onToggle, onDelete }: {
  svc: Service; sold: number; onEdit: () => void; onToggle: () => void; onDelete: () => void;
}) {
  return (
    <div className="card-surface p-5 relative overflow-hidden" style={{ borderLeft: `3px solid ${svc.active ? '#c9a84c' : '#6b5c40'}` }}>
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold pr-2" style={{ color: '#f5f0e8' }}>{svc.name}</h3>
        <div className="flex gap-1 shrink-0">
          <button onClick={onEdit} className="p-1.5 rounded-lg" style={{ color: '#a09070', background: 'rgba(255,255,255,0.05)' }}><Edit2 size={13} /></button>
          <button onClick={onDelete} className="p-1.5 rounded-lg" style={{ color: '#6b5c40', background: 'rgba(255,255,255,0.05)' }}><X size={13} /></button>
        </div>
      </div>
      <p className="text-2xl font-bold font-serif mb-3" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif' }}>
        {formatCurrency(svc.price)}
      </p>
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1" style={{ color: '#6b5c40' }}>
          <Clock size={12} /> {svc.duration} min
        </div>
        {sold > 0 && <span className="tag-gold">{sold}x vendido</span>}
      </div>
      <button onClick={onToggle}
        className="mt-3 w-full text-xs py-1.5 rounded-lg transition-all"
        style={{
          background: svc.active ? 'rgba(239,68,68,0.08)' : 'rgba(34,197,94,0.08)',
          border: svc.active ? '1px solid rgba(239,68,68,0.2)' : '1px solid rgba(34,197,94,0.2)',
          color: svc.active ? '#ef444470' : '#22c55e70',
        }}>
        {svc.active ? 'Desativar' : 'Ativar'}
      </button>
    </div>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: string; icon: React.ElementType }) {
  return (
    <div className="card-surface p-4">
      <div className="flex items-center gap-2 mb-1">
        <Icon size={14} style={{ color: '#c9a84c' }} />
        <p className="text-xs" style={{ color: '#6b5c40' }}>{label}</p>
      </div>
      <p className="text-lg font-bold font-serif" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>{value}</p>
    </div>
  );
}
