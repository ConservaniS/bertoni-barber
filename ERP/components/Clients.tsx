'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Client } from '@/lib/types';
import { formatCurrency, formatDate, generateId, getTodayStr } from '@/lib/utils';
import { Search, Plus, X, User, TrendingUp, Star, Shield, Trash2 } from 'lucide-react';

export default function Clients() {
  const { clients, services, addClient, updateClient, deleteClient } = useStore();
  const [search,    setSearch]    = useState('');
  const [sortBy,    setSortBy]    = useState<'name' | 'visits' | 'spent' | 'lastVisit'>('visits');
  const [selected,  setSelected]  = useState<Client | null>(null);
  const [showForm,  setShowForm]  = useState(false);
  const [editClient, setEditClient] = useState<Client | null>(null);
  const [filterLoyal, setFilterLoyal] = useState(false);

  const loyalCount = clients.filter(c => c.isLoyal).length;

  const filtered = clients
    .filter(c => {
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search);
      const matchLoyal  = !filterLoyal || c.isLoyal;
      return matchSearch && matchLoyal;
    })
    .sort((a, b) => {
      if (sortBy === 'name')      return a.name.localeCompare(b.name);
      if (sortBy === 'visits')    return b.totalVisits - a.totalVisits;
      if (sortBy === 'spent')     return b.totalSpent - a.totalSpent;
      if (sortBy === 'lastVisit') return (b.lastVisit ?? '').localeCompare(a.lastVisit ?? '');
      return 0;
    });

  const ticketMedio = (c: Client) => c.totalVisits > 0 ? c.totalSpent / c.totalVisits : 0;

  const openEdit = (c: Client) => { setEditClient({ ...c }); setShowForm(true); };
  const openNew  = ()         => { setEditClient(null);      setShowForm(true); };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Clientes</h1>
          <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>{clients.length} clientes cadastrados</p>
        </div>
        <button onClick={openNew} className="btn-gold flex items-center gap-2">
          <Plus size={16} /> Novo Cliente
        </button>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#6b5c40' }} />
          <input
            className="input-dark pl-9"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nome ou telefone..."
          />
        </div>
        <select
          className="input-dark sm:w-44"
          value={sortBy}
          onChange={e => setSortBy(e.target.value as typeof sortBy)}>
          <option value="visits">Por visitas</option>
          <option value="spent">Por valor gasto</option>
          <option value="name">Por nome</option>
          <option value="lastVisit">Última visita</option>
        </select>
        <button
          onClick={() => setFilterLoyal(v => !v)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all"
          style={{
            background: filterLoyal ? 'rgba(201,168,76,0.2)' : 'rgba(201,168,76,0.05)',
            border: `1px solid rgba(201,168,76,${filterLoyal ? '0.5' : '0.15'})`,
            color: filterLoyal ? '#c9a84c' : '#6b5c40',
          }}>
          <Shield size={14} /> Fiéis ({loyalCount})
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Clientes',    value: String(clients.length),                                                                                         icon: User },
          { label: 'Clientes Fiéis',    value: String(loyalCount),                                                                                             icon: Shield },
          { label: 'Faturamento Total', value: formatCurrency(clients.reduce((s, c) => s + c.totalSpent, 0)),                                                  icon: TrendingUp },
          { label: 'Ticket Médio Geral',value: formatCurrency(clients.reduce((s,c)=>s+c.totalSpent,0) / (clients.reduce((s,c)=>s+c.totalVisits,0)||1)),         icon: Star },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card-surface p-4">
            <div className="flex items-center gap-2 mb-1">
              <Icon size={14} style={{ color: '#c9a84c' }} />
              <p className="text-xs" style={{ color: '#6b5c40' }}>{label}</p>
            </div>
            <p className="text-lg font-bold font-serif" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(201,168,76,0.1)' }}>
                {['Cliente', 'Telefone', 'Visitas', 'Total Gasto', 'Ticket Médio', 'Primeiro Corte', 'Última Visita', ''].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wide" style={{ color: '#6b5c40' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}
                  className="border-b cursor-pointer hover:bg-white/3 transition-colors"
                  style={{ borderColor: 'rgba(255,255,255,0.04)' }}
                  onClick={() => setSelected(c)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-8 h-8 shrink-0">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                          style={{ background: 'rgba(201,168,76,0.15)', color: '#c9a84c' }}>
                          {c.name.charAt(0)}
                        </div>
                        {c.isLoyal && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
                            style={{ background: '#c9a84c' }}>
                            <Shield size={8} color="#0d0d0d" />
                          </div>
                        )}
                      </div>
                      <span style={{ color: '#f5f0e8' }}>{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3" style={{ color: '#a09070' }}>{c.phone}</td>
                  <td className="px-4 py-3">
                    <span className="tag-gold">{c.totalVisits}x</span>
                  </td>
                  <td className="px-4 py-3" style={{ color: '#c9a84c' }}>{formatCurrency(c.totalSpent)}</td>
                  <td className="px-4 py-3" style={{ color: '#a09070' }}>{formatCurrency(ticketMedio(c))}</td>
                  <td className="px-4 py-3" style={{ color: '#6b5c40' }}>{c.firstCutDate ? formatDate(c.firstCutDate) : '—'}</td>
                  <td className="px-4 py-3" style={{ color: '#6b5c40' }}>{c.lastVisit ? formatDate(c.lastVisit) : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={e => { e.stopPropagation(); openEdit(c); }}
                        className="text-xs px-3 py-1 rounded-lg"
                        style={{ background: 'rgba(201,168,76,0.1)', color: '#c9a84c', border: '1px solid rgba(201,168,76,0.2)' }}>
                        Editar
                      </button>
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          if (window.confirm(`Excluir ${c.name}?`)) deleteClient(c.id);
                        }}
                        className="p-1.5 rounded-lg transition-colors"
                        style={{ color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-sm" style={{ color: '#6b5c40' }}>Nenhum cliente encontrado</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail modal */}
      {selected && (
        <ClientDetailModal
          client={selected}
          services={services}
          onClose={() => setSelected(null)}
          onEdit={() => { openEdit(selected); setSelected(null); }}
        />
      )}

      {/* Form modal */}
      {showForm && (
        <ClientFormModal
          client={editClient}
          onClose={() => setShowForm(false)}
          onSave={(data) => {
            if (editClient) {
              updateClient(editClient.id, data);
            } else {
              addClient({
                ...data,
                id: generateId(),
                createdAt: getTodayStr(),
                firstCutDate: getTodayStr(),
                totalVisits: 0,
                totalSpent: 0,
                favoriteServices: [],
                isLoyal: false,
                consecutiveVisits: 0,
              });
            }
            setShowForm(false);
          }}
          onDelete={editClient ? () => { deleteClient(editClient.id); setShowForm(false); } : undefined}
        />
      )}
    </div>
  );
}

function ClientDetailModal({ client, services, onClose, onEdit }: { client: Client; services: any[]; onClose: () => void; onEdit: () => void; }) {
  const favNames = client.favoriteServices.map(sid => services.find(s => s.id === sid)?.name ?? sid);
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold"
                  style={{ background: 'rgba(201,168,76,0.2)', border: '2px solid rgba(201,168,76,0.4)', color: '#c9a84c' }}>
                  {client.name.charAt(0)}
                </div>
                {client.isLoyal && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: '#c9a84c', border: '2px solid #161410' }}>
                    <Shield size={10} color="#0d0d0d" />
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>
                    {client.name}
                  </h2>
                  {client.isLoyal && (
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(201,168,76,0.15)', color: '#c9a84c', border: '1px solid rgba(201,168,76,0.3)' }}>
                      Cliente Fiel
                    </span>
                  )}
                </div>
                <p className="text-sm" style={{ color: '#6b5c40' }}>{client.phone}</p>
              </div>
            </div>
            <button onClick={onClose} style={{ color: '#6b5c40' }}><X size={20} /></button>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <StatBlock label="Visitas"       value={String(client.totalVisits)} />
            <StatBlock label="Total Gasto"   value={formatCurrency(client.totalSpent)} />
            <StatBlock label="Ticket Médio"  value={formatCurrency(client.totalVisits > 0 ? client.totalSpent / client.totalVisits : 0)} />
            <StatBlock label="Últimos 90 dias" value={`${client.consecutiveVisits ?? 0} visitas`} />
          </div>

          {/* Loyalty progress */}
          <div className="mb-4 p-3 rounded-xl" style={{ background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.12)' }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium uppercase tracking-wide" style={{ color: '#6b5c40' }}>Fidelidade</span>
              <span className="text-xs" style={{ color: '#c9a84c' }}>
                {client.isLoyal ? 'Cliente Fiel ✓' : `${client.consecutiveVisits ?? 0}/3 visitas recentes`}
              </span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${Math.min(100, ((client.consecutiveVisits ?? 0) / 3) * 100)}%` }} />
            </div>
            {client.firstCutDate && (
              <p className="text-xs mt-2" style={{ color: '#6b5c40' }}>
                Primeiro corte: {formatDate(client.firstCutDate)}
              </p>
            )}
          </div>

          {favNames.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-medium uppercase tracking-wide mb-2" style={{ color: '#6b5c40' }}>Serviços Favoritos</p>
              <div className="flex flex-wrap gap-2">
                {favNames.map(n => <span key={n} className="tag-gold">{n}</span>)}
              </div>
            </div>
          )}

          {client.notes && (
            <div className="mb-4 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <p className="text-xs font-medium uppercase tracking-wide mb-1" style={{ color: '#6b5c40' }}>Observações</p>
              <p className="text-sm" style={{ color: '#a09070' }}>{client.notes}</p>
            </div>
          )}

          <button onClick={onEdit} className="btn-gold w-full">Editar Cliente</button>
        </div>
      </div>
    </div>
  );
}

function StatBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.12)' }}>
      <p className="text-lg font-bold font-serif" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif' }}>{value}</p>
      <p className="text-xs" style={{ color: '#6b5c40' }}>{label}</p>
    </div>
  );
}

function ClientFormModal({ client, onClose, onSave, onDelete }: { client: Client | null; onClose: () => void; onSave: (d: any) => void; onDelete?: () => void; }) {
  const [form, setForm] = useState({
    name:          client?.name          ?? '',
    phone:         client?.phone         ?? '',
    email:         client?.email         ?? '',
    notes:         client?.notes         ?? '',
    firstCutDate:  client?.firstCutDate  ?? '',
  });
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>
              {client ? 'Editar Cliente' : 'Novo Cliente'}
            </h2>
            <button onClick={onClose} style={{ color: '#6b5c40' }}><X size={20} /></button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="label-field">Nome Completo *</label>
              <input className="input-dark" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nome do cliente" />
            </div>
            <div>
              <label className="label-field">Telefone *</label>
              <input className="input-dark" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+351 9XX XXX XXX" />
            </div>
            <div>
              <label className="label-field">E-mail</label>
              <input className="input-dark" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@exemplo.com" />
            </div>
            <div>
              <label className="label-field">Data do Primeiro Corte</label>
              <input className="input-dark" type="date" value={form.firstCutDate} onChange={e => setForm({ ...form, firstCutDate: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Observações</label>
              <textarea className="input-dark resize-none" rows={3} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Preferências, alergias, etc." />
            </div>
            <div className="flex gap-3 pt-2">
              {onDelete && (
                <button onClick={onDelete} className="px-4 py-2 rounded-lg text-red-400 border border-red-400/30 hover:bg-red-400/10 transition-colors text-sm">
                  Excluir
                </button>
              )}
              <button onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
              <button onClick={() => onSave(form)} className="btn-gold flex-1" disabled={!form.name || !form.phone}>Salvar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
