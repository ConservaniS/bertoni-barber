'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { formatCurrency, getTodayStr, getWeekRange, getMonthRange } from '@/lib/utils';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { TrendingUp, Users, Scissors, Calendar, Target, X, DollarSign, Pencil, Check } from 'lucide-react';
import { Appointment } from '@/lib/types';

const GOLD   = '#c9a84c';
const COPPER = '#b87333';
const GREEN  = '#22c55e';

type DetailModal = null | 'completed' | 'pending' | 'revenue' | 'clients';

export default function Dashboard() {
  const { appointments, financialRecords, clients, goals, services, updateGoal } = useStore();
  const [modal, setModal] = useState<DetailModal>(null);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState('');
  const today = getTodayStr();
  const week  = getWeekRange();
  const month = getMonthRange();

  const todayApts      = appointments.filter(a => a.date === today);
  const todayCompleted = todayApts.filter(a => a.status === 'completed');
  const todayPending   = todayApts.filter(a => a.status === 'pending');
  const todayIncome    = financialRecords.filter(r => r.date === today && r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const todayGoal      = goals.find(g => g.type === 'daily');
  const goalPct        = todayGoal ? Math.min(100, Math.round((todayIncome / todayGoal.target) * 100)) : 0;
  const ticketMedio    = todayCompleted.length > 0 ? todayIncome / todayCompleted.length : 0;
  const totalSlots     = 18;
  const occupancyRate  = Math.round((todayApts.length / totalSlots) * 100);

  const weekIncome  = financialRecords.filter(r => r.date >= week.start && r.date <= week.end && r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const monthIncome = financialRecords.filter(r => r.date >= month.start && r.date <= month.end && r.type === 'income').reduce((s, r) => s + r.amount, 0);

  const svcCount: Record<string, number> = {};
  financialRecords.forEach(r => r.services.forEach(sv => { svcCount[sv] = (svcCount[sv] || 0) + 1; }));
  const topServices = Object.entries(svcCount).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Stacked Line with Markers — last 7 days
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const ds = d.toISOString().split('T')[0];
    const dayName = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d.getDay()];
    const income = financialRecords.filter(r => r.date === ds && r.type === 'income').reduce((s, r) => s + r.amount, 0);
    const cuts   = appointments.filter(a => a.date === ds && a.status === 'completed').length;
    return { day: dayName, faturamento: income, cortes: cuts };
  });

  const COLORS = [GOLD, COPPER, '#8B5A2B', '#6b4c2a', '#4a3318'];
  const pieData = topServices.map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Dashboard</h1>
          <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>
            {new Date().toLocaleDateString('pt-PT', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="tag-gold flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Sistema Ativo
        </div>
      </div>

      {/* KPI Cards — clickable */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Faturamento Hoje"
          value={formatCurrency(todayIncome)}
          icon={DollarSign} color={GOLD}
          sub={`Meta: ${formatCurrency(todayGoal?.target ?? 350)}`}
          trend={goalPct}
          onClick={() => setModal('revenue')}
        />
        <KPICard
          title="Cortes Realizados"
          value={String(todayCompleted.length)}
          icon={Scissors} color={GREEN}
          sub={`${todayPending.length} pendentes`}
          onClick={() => setModal('completed')}
        />
        <KPICard
          title="Cortes Pendentes"
          value={String(todayPending.length)}
          icon={Calendar} color={COPPER}
          sub="agendados hoje"
          onClick={() => setModal('pending')}
        />
        <KPICard
          title="Ticket Médio"
          value={formatCurrency(ticketMedio)}
          icon={TrendingUp} color="#8B5A2B"
          sub="Por atendimento"
          onClick={() => setModal('revenue')}
        />
      </div>

      {/* Meta do dia */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Target size={18} style={{ color: GOLD }} />
            <span className="font-medium" style={{ color: '#f5f0e8' }}>Meta Diária</span>
          </div>
          <div className="flex items-center gap-3">
            {editingGoal ? (
              <div className="flex items-center gap-2">
                <span className="text-sm" style={{ color: '#6b5c40' }}>R$</span>
                <input
                  type="number"
                  value={goalInput}
                  onChange={e => setGoalInput(e.target.value)}
                  className="input-dark text-sm font-bold text-right"
                  style={{ width: 90, color: GOLD, padding: '4px 8px' }}
                  autoFocus
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      const v = parseFloat(goalInput);
                      if (v > 0 && todayGoal) updateGoal(todayGoal.id, { target: v });
                      setEditingGoal(false);
                    }
                    if (e.key === 'Escape') setEditingGoal(false);
                  }}
                />
                <button
                  onClick={() => {
                    const v = parseFloat(goalInput);
                    if (v > 0 && todayGoal) updateGoal(todayGoal.id, { target: v });
                    setEditingGoal(false);
                  }}
                  className="p-1 rounded-lg"
                  style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e' }}>
                  <Check size={14} />
                </button>
                <button onClick={() => setEditingGoal(false)} style={{ color: '#6b5c40' }}>
                  <X size={14} />
                </button>
              </div>
            ) : (
              <>
                <span className="text-2xl font-bold font-serif" style={{ color: GOLD, fontFamily: 'Playfair Display, serif' }}>{goalPct}%</span>
                <span className="text-sm" style={{ color: '#6b5c40' }}>atingido</span>
                <button
                  onClick={() => { setGoalInput(String(todayGoal?.target ?? 350)); setEditingGoal(true); }}
                  title="Editar meta diária"
                  className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
                  style={{ color: '#6b5c40' }}>
                  <Pencil size={13} />
                </button>
              </>
            )}
          </div>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${goalPct}%` }} />
        </div>
        <div className="flex justify-between mt-2 text-xs" style={{ color: '#6b5c40' }}>
          <span>{formatCurrency(todayIncome)} faturado</span>
          <span>Meta: {formatCurrency(todayGoal?.target ?? 350)}</span>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Stacked Line with Markers */}
        <div className="card-surface p-5 lg:col-span-2">
          <h3 className="font-medium mb-4 flex items-center gap-2" style={{ color: '#f5f0e8' }}>
            <TrendingUp size={16} style={{ color: GOLD }} /> Desempenho Semanal
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="day" tick={{ fill: '#6b5c40', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left"  tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `€${v}`} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1e1c18', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, color: '#f5f0e8' }}
                formatter={(v: number, name: string) => [name === 'faturamento' ? formatCurrency(v) : v, name === 'faturamento' ? 'Faturamento' : 'Cortes']}
              />
              <Line yAxisId="left"  type="monotone" dataKey="faturamento" stroke={GOLD}   strokeWidth={2} dot={{ r: 4, fill: GOLD }}   activeDot={{ r: 6 }} />
              <Line yAxisId="right" type="monotone" dataKey="cortes"      stroke={COPPER} strokeWidth={2} dot={{ r: 4, fill: COPPER }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-5 mt-3 text-xs" style={{ color: '#6b5c40' }}>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 inline-block rounded" style={{ background: GOLD }} />Faturamento</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 inline-block rounded" style={{ background: COPPER }} />Cortes</span>
          </div>
        </div>

        {/* Top Serviços */}
        <div className="card-surface p-5">
          <h3 className="font-medium mb-4 flex items-center gap-2" style={{ color: '#f5f0e8' }}>
            <Scissors size={16} style={{ color: GOLD }} /> Top Serviços
          </h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" strokeWidth={0}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e1c18', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, color: '#f5f0e8' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {topServices.slice(0, 4).map(([name, count], i) => (
                  <div key={name} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i] }} />
                    <span className="text-xs truncate flex-1" style={{ color: '#a09070' }}>{name}</span>
                    <span className="text-xs font-medium" style={{ color: GOLD }}>{count}x</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-center py-8" style={{ color: '#6b5c40' }}>Sem dados ainda</p>
          )}
        </div>
      </div>

      {/* Comparativos + Agenda */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card-surface p-5">
          <h3 className="font-medium mb-4" style={{ color: '#f5f0e8' }}>Comparativos de Faturamento</h3>
          <div className="space-y-4">
            <ComparativoItem label="Hoje"       value={todayIncome}  max={todayGoal?.target ?? 350} />
            <ComparativoItem label="Esta Semana" value={weekIncome}   max={goals.find(g => g.type === 'weekly')?.target ?? 1800} />
            <ComparativoItem label="Este Mês"    value={monthIncome}  max={goals.find(g => g.type === 'monthly')?.target ?? 6000} />
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium flex items-center gap-2" style={{ color: '#f5f0e8' }}>
              <Calendar size={16} style={{ color: GOLD }} /> Agenda de Hoje
            </h3>
            <button onClick={() => setModal('clients')} className="text-xs" style={{ color: GOLD }}>
              Ver todos
            </button>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {todayApts.length === 0 ? (
              <p className="text-sm" style={{ color: '#6b5c40' }}>Nenhum agendamento hoje</p>
            ) : todayApts.sort((a, b) => a.time.localeCompare(b.time)).map(apt => (
              <div key={apt.id} className="flex items-center gap-3 p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <span className="text-sm font-mono font-medium w-12 shrink-0" style={{ color: GOLD }}>{apt.time}</span>
                <span className="text-sm truncate flex-1" style={{ color: '#f5f0e8' }}>{apt.clientName ?? 'Cliente'}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  apt.status === 'completed' ? 'status-completed' :
                  apt.status === 'pending'   ? 'status-pending'   : 'status-free'
                }`}>
                  {apt.status === 'completed' ? 'Concluído' : apt.status === 'pending' ? 'Pendente' : 'Livre'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detail Modals */}
      {modal && (
        <DetailModal
          modal={modal}
          onClose={() => setModal(null)}
          todayCompleted={todayCompleted}
          todayPending={todayPending}
          todayApts={todayApts}
          todayIncome={todayIncome}
          financialRecords={financialRecords.filter(r => r.date === today && r.type === 'income')}
          services={services}
        />
      )}
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function KPICard({ title, value, icon: Icon, color, sub, trend, onClick }: {
  title: string; value: string; icon: React.ElementType; color: string;
  sub?: string; trend?: number; onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="card-surface p-4 lg:p-5 text-left w-full transition-all hover:scale-[1.02]"
      style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
          <Icon size={20} style={{ color }} />
        </div>
        {trend !== undefined && (
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${color}15`, color }}>
            {trend}%
          </span>
        )}
      </div>
      <p className="text-xs font-medium uppercase tracking-wide mb-1" style={{ color: '#6b5c40' }}>{title}</p>
      <p className="text-xl lg:text-2xl font-bold font-serif" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>{value}</p>
      {sub && <p className="text-xs mt-1" style={{ color: '#6b5c40' }}>{sub}</p>}
      {onClick && <p className="text-xs mt-2" style={{ color: `${color}80` }}>Clique para detalhes →</p>}
    </button>
  );
}

function ComparativoItem({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span style={{ color: '#a09070' }}>{label}</span>
        <span style={{ color: '#f5f0e8' }}>{formatCurrency(value)}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs mt-1" style={{ color: '#6b5c40' }}>{pct}% da meta ({formatCurrency(max)})</p>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl p-4 text-center" style={{ background: `${color}08`, border: `1px solid ${color}20` }}>
      <p className="text-lg font-bold font-serif" style={{ color, fontFamily: 'Playfair Display, serif' }}>{value}</p>
      <p className="text-xs mt-1" style={{ color: '#6b5c40' }}>{label}</p>
    </div>
  );
}

function DetailModal({ modal, onClose, todayCompleted, todayPending, todayApts, todayIncome, financialRecords, services }: {
  modal: DetailModal;
  onClose: () => void;
  todayCompleted: Appointment[];
  todayPending: Appointment[];
  todayApts: Appointment[];
  todayIncome: number;
  financialRecords: any[];
  services: any[];
}) {
  const title =
    modal === 'completed' ? `Cortes Realizados Hoje (${todayCompleted.length})` :
    modal === 'pending'   ? `Pendentes Hoje (${todayPending.length})` :
    modal === 'revenue'   ? 'Faturamento de Hoje' :
                            `Agenda Completa (${todayApts.length})`;

  const list =
    modal === 'completed' ? todayCompleted :
    modal === 'pending'   ? todayPending :
                            todayApts;

  const sorted = [...list].sort((a, b) => a.time.localeCompare(b.time));

  // Revenue breakdown by service
  const svcRevenue: Record<string, { count: number; total: number }> = {};
  financialRecords.forEach(r => {
    r.services.forEach((sv: string) => {
      if (!svcRevenue[sv]) svcRevenue[sv] = { count: 0, total: 0 };
      const svcObj = services.find((s: any) => s.name === sv);
      svcRevenue[sv].count++;
      svcRevenue[sv].total += svcObj?.price ?? 0;
    });
  });
  const revenueEntries = Object.entries(svcRevenue).sort((a, b) => b[1].total - a[1].total);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-lg" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>
              {title}
            </h2>
            <button onClick={onClose} style={{ color: '#6b5c40' }}><X size={20} /></button>
          </div>

          {modal === 'revenue' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl text-center" style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)' }}>
                <p className="text-3xl font-bold font-serif" style={{ color: GOLD, fontFamily: 'Playfair Display, serif' }}>
                  {formatCurrency(todayIncome)}
                </p>
                <p className="text-xs mt-1" style={{ color: '#6b5c40' }}>Faturamento total do dia</p>
              </div>
              <p className="text-xs font-medium uppercase tracking-wide" style={{ color: '#6b5c40' }}>Detalhamento por serviço</p>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {revenueEntries.length === 0 ? (
                  <p className="text-sm text-center py-4" style={{ color: '#6b5c40' }}>Sem faturamento hoje</p>
                ) : revenueEntries.map(([name, data]) => (
                  <div key={name} className="flex items-center justify-between p-3 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div>
                      <p className="text-sm font-medium" style={{ color: '#f5f0e8' }}>{name}</p>
                      <p className="text-xs" style={{ color: '#6b5c40' }}>{data.count}x realizado</p>
                    </div>
                    <span className="text-sm font-bold" style={{ color: GOLD }}>{formatCurrency(data.total)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {sorted.length === 0 ? (
                <p className="text-sm text-center py-8" style={{ color: '#6b5c40' }}>Nenhum registo</p>
              ) : sorted.map(apt => (
                <div key={apt.id} className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <span className="font-mono text-sm font-bold w-14 shrink-0" style={{ color: GOLD }}>{apt.time}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: '#f5f0e8' }}>{apt.clientName ?? '—'}</p>
                    <p className="text-xs truncate" style={{ color: '#6b5c40' }}>
                      {apt.services.map((sid: string) => services.find((s: any) => s.id === sid)?.name ?? sid).join(', ') || 'Sem serviços'}
                    </p>
                  </div>
                  {apt.totalValue != null && (
                    <span className="text-sm font-bold shrink-0" style={{ color: GREEN }}>{formatCurrency(apt.totalValue)}</span>
                  )}
                  <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                    apt.status === 'completed' ? 'status-completed' :
                    apt.status === 'pending'   ? 'status-pending'   : 'status-free'
                  }`}>
                    {apt.status === 'completed' ? 'Concluído' : apt.status === 'pending' ? 'Pendente' : 'Livre'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
