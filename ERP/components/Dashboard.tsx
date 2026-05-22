'use client';
import { useStore } from '@/lib/store';
import { formatCurrency, getTodayStr, getWeekRange, getMonthRange } from '@/lib/utils';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { TrendingUp, TrendingDown, Users, Clock, DollarSign, Scissors, CheckCircle, AlertCircle, Calendar, Target } from 'lucide-react';

const GOLD = '#c9a84c';
const COPPER = '#b87333';
const GREEN = '#22c55e';
const YELLOW = '#fbbf24';

export default function Dashboard() {
  const { appointments, financialRecords, clients, goals, services } = useStore();
  const today = getTodayStr();
  const week = getWeekRange();
  const month = getMonthRange();

  // Today stats
  const todayApts = appointments.filter(a => a.date === today);
  const todayCompleted = todayApts.filter(a => a.status === 'completed');
  const todayPending = todayApts.filter(a => a.status === 'pending');
  const todayIncome = financialRecords.filter(r => r.date === today && r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const todayGoal = goals.find(g => g.type === 'daily');
  const goalPct = todayGoal ? Math.min(100, Math.round((todayIncome / todayGoal.target) * 100)) : 0;
  const ticketMedio = todayCompleted.length > 0 ? todayIncome / todayCompleted.length : 0;

  // Total slots today
  const totalSlots = 18;
  const occupancyRate = Math.round((todayApts.length / totalSlots) * 100);

  // Week income
  const weekIncome = financialRecords.filter(r => r.date >= week.start && r.date <= week.end && r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const monthIncome = financialRecords.filter(r => r.date >= month.start && r.date <= month.end && r.type === 'income').reduce((s, r) => s + r.amount, 0);

  // Service sales count
  const svcCount: Record<string, number> = {};
  financialRecords.forEach(r => {
    r.services.forEach(sv => { svcCount[sv] = (svcCount[sv] || 0) + 1; });
  });
  const topServices = Object.entries(svcCount).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Weekly chart data (last 7 days)
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const ds = d.toISOString().split('T')[0];
    const dayName = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d.getDay()];
    const income = financialRecords.filter(r => r.date === ds && r.type === 'income').reduce((s, r) => s + r.amount, 0);
    const cuts = appointments.filter(a => a.date === ds && a.status === 'completed').length;
    return { day: dayName, faturamento: income, cortes: cuts };
  });

  // Pie data for services
  const COLORS = [GOLD, COPPER, '#8B5A2B', '#6b4c2a', '#4a3318'];
  const pieData = topServices.map(([name, value], i) => ({ name, value }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Dashboard</h1>
          <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="tag-gold flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Sistema Ativo
        </div>
      </div>

      {/* KPI Cards Row 1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Faturamento Hoje"
          value={formatCurrency(todayIncome)}
          icon={DollarSign}
          color={GOLD}
          sub={`Meta: ${formatCurrency(todayGoal?.target ?? 500)}`}
          trend={goalPct}
        />
        <KPICard
          title="Cortes Realizados"
          value={String(todayCompleted.length)}
          icon={Scissors}
          color={GREEN}
          sub={`${todayPending.length} pendentes`}
        />
        <KPICard
          title="Ticket Médio"
          value={formatCurrency(ticketMedio)}
          icon={TrendingUp}
          color={COPPER}
          sub="Por atendimento"
        />
        <KPICard
          title="Clientes Hoje"
          value={String(todayApts.length)}
          icon={Users}
          color="#8B5A2B"
          sub={`Taxa: ${occupancyRate}% ocupado`}
        />
      </div>

      {/* Meta do dia progress */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Target size={18} style={{ color: GOLD }} />
            <span className="font-medium" style={{ color: '#f5f0e8' }}>Meta Diária</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold font-serif" style={{ color: GOLD, fontFamily: 'Playfair Display, serif' }}>{goalPct}%</span>
            <span className="text-sm" style={{ color: '#6b5c40' }}>atingido</span>
          </div>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${goalPct}%` }} />
        </div>
        <div className="flex justify-between mt-2 text-xs" style={{ color: '#6b5c40' }}>
          <span>{formatCurrency(todayIncome)} faturado</span>
          <span>Meta: {formatCurrency(todayGoal?.target ?? 500)}</span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weekly Chart */}
        <div className="card-surface p-5 lg:col-span-2">
          <h3 className="font-medium mb-4 flex items-center gap-2" style={{ color: '#f5f0e8' }}>
            <BarChart2Icon /> Faturamento Semanal
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={GOLD} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="day" tick={{ fill: '#6b5c40', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b5c40', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `R$${v}`} />
              <Tooltip contentStyle={{ background: '#1e1c18', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, color: '#f5f0e8' }}
                formatter={(v: number) => [formatCurrency(v), 'Faturamento']} />
              <Area type="monotone" dataKey="faturamento" stroke={GOLD} strokeWidth={2} fill="url(#goldGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Serviços pie */}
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
              <div className="space-y-2 mt-3">
                {topServices.slice(0, 4).map(([name, count], i) => (
                  <div key={name} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i] }} />
                    <span className="text-xs truncate flex-1" style={{ color: '#a09070' }}>{name}</span>
                    <span className="text-xs font-medium" style={{ color: '#c9a84c' }}>{count}x</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-center py-8" style={{ color: '#6b5c40' }}>Nenhum serviço ainda</p>
          )}
        </div>
      </div>

      {/* Comparativos + Agenda do dia */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Comparativos */}
        <div className="card-surface p-5">
          <h3 className="font-medium mb-4" style={{ color: '#f5f0e8' }}>Comparativos de Faturamento</h3>
          <div className="space-y-4">
            <ComparativoItem label="Hoje" value={todayIncome} max={todayGoal?.target ?? 500} />
            <ComparativoItem label="Esta Semana" value={weekIncome} max={goals.find(g=>g.type==='weekly')?.target ?? 2500} />
            <ComparativoItem label="Este Mês" value={monthIncome} max={goals.find(g=>g.type==='monthly')?.target ?? 8000} />
          </div>
        </div>

        {/* Agenda resumo */}
        <div className="card-surface p-5">
          <h3 className="font-medium mb-4 flex items-center gap-2" style={{ color: '#f5f0e8' }}>
            <Calendar size={16} style={{ color: GOLD }} /> Agenda de Hoje
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {todayApts.length === 0 ? (
              <p className="text-sm" style={{ color: '#6b5c40' }}>Nenhum agendamento hoje</p>
            ) : todayApts.sort((a, b) => a.time.localeCompare(b.time)).map(apt => (
              <div key={apt.id} className="flex items-center gap-3 p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <span className="text-sm font-mono font-medium w-12 shrink-0" style={{ color: GOLD }}>{apt.time}</span>
                <span className="text-sm truncate flex-1" style={{ color: '#f5f0e8' }}>{apt.clientName ?? 'Cliente'}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  apt.status === 'completed' ? 'status-completed' :
                  apt.status === 'pending' ? 'status-pending' : 'status-free'
                }`}>
                  {apt.status === 'completed' ? 'Concluído' : apt.status === 'pending' ? 'Pendente' : 'Livre'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Semana" value={formatCurrency(weekIncome)} color={GOLD} />
        <StatCard label="Mês" value={formatCurrency(monthIncome)} color={COPPER} />
        <StatCard label="Total Clientes" value={String(clients.length)} color="#8B5A2B" />
        <StatCard label="Taxa Ocupação" value={`${occupancyRate}%`} color={GREEN} />
      </div>
    </div>
  );
}

function KPICard({ title, value, icon: Icon, color, sub, trend }: {
  title: string; value: string; icon: React.ElementType; color: string; sub?: string; trend?: number;
}) {
  return (
    <div className="card-surface p-4 lg:p-5">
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
    </div>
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

function BarChart2Icon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="2"><rect x="18" y="3" width="4" height="18"/><rect x="10" y="8" width="4" height="13"/><rect x="2" y="13" width="4" height="8"/></svg>;
}
