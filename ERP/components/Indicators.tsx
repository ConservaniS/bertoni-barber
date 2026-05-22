'use client';
import { useStore } from '@/lib/store';
import { formatCurrency, getTodayStr, getWeekRange, getMonthRange } from '@/lib/utils';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const GOLD = '#c9a84c';
const COPPER = '#b87333';
const GREEN = '#22c55e';
const BLUE = '#60a5fa';

export default function Indicators() {
  const { appointments, financialRecords, clients, services } = useStore();
  const today = getTodayStr();
  const week = getWeekRange();
  const month = getMonthRange();

  // Daily for last 30 days
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const ds = d.toISOString().split('T')[0];
    const income = financialRecords.filter(r => r.date === ds && r.type === 'income').reduce((s, r) => s + r.amount, 0);
    const cuts = appointments.filter(a => a.date === ds && a.status === 'completed').length;
    return {
      date: `${d.getDate()}/${d.getMonth() + 1}`,
      faturamento: income,
      cortes: cuts,
    };
  });

  // Hourly heatmap (appointments per hour)
  const hourlyCount: Record<number, number> = {};
  appointments.filter(a => a.status === 'completed').forEach(a => {
    const h = parseInt(a.time.split(':')[0]);
    hourlyCount[h] = (hourlyCount[h] || 0) + 1;
  });
  const hourlyData = Array.from({ length: 12 }, (_, i) => ({
    hora: `${i + 8}h`,
    atendimentos: hourlyCount[i + 8] ?? 0,
  }));

  // Service sales
  const svcCount: Record<string, number> = {};
  const svcRevenue: Record<string, number> = {};
  financialRecords.forEach(r => {
    r.services.forEach(sv => {
      svcCount[sv] = (svcCount[sv] || 0) + 1;
      const svcObj = services.find(s => s.name === sv);
      svcRevenue[sv] = (svcRevenue[sv] || 0) + (svcObj?.price ?? 0);
    });
  });
  const topServices = Object.entries(svcCount).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const svcData = topServices.map(([name, qty]) => ({ name: name.length > 14 ? name.slice(0, 14) + '…' : name, qty, receita: svcRevenue[name] ?? 0 }));

  // Daily distribution by weekday
  const weekdayCount: Record<number, { atend: number; receita: number }> = {};
  appointments.filter(a => a.status === 'completed').forEach(a => {
    const d = new Date(a.date + 'T12:00:00').getDay();
    if (!weekdayCount[d]) weekdayCount[d] = { atend: 0, receita: 0 };
    weekdayCount[d].atend++;
    weekdayCount[d].receita += a.totalValue ?? 0;
  });
  const weekdayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const weekdayData = weekdayNames.map((name, i) => ({
    dia: name,
    atendimentos: weekdayCount[i]?.atend ?? 0,
    receita: weekdayCount[i]?.receita ?? 0,
  }));

  // Totals
  const totalIncome = financialRecords.filter(r => r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const totalCuts = appointments.filter(a => a.status === 'completed').length;
  const avgTicket = totalCuts > 0 ? totalIncome / totalCuts : 0;
  const monthIncome = financialRecords.filter(r => r.date >= month.start && r.date <= month.end && r.type === 'income').reduce((s, r) => s + r.amount, 0);

  // Recurrent clients (more than 1 visit)
  const recurrentClients = clients.filter(c => c.totalVisits > 1).length;
  const retentionRate = clients.length > 0 ? Math.round((recurrentClients / clients.length) * 100) : 0;

  const COLORS = [GOLD, COPPER, '#8B5A2B', '#6b7280', '#4a3318', '#374151'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Indicadores</h1>
        <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>Análise completa do desempenho da barbearia</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Faturamento Total" value={formatCurrency(totalIncome)} color={GOLD} />
        <MetricCard label="Faturamento Mensal" value={formatCurrency(monthIncome)} color={COPPER} />
        <MetricCard label="Ticket Médio" value={formatCurrency(avgTicket)} color="#8B5A2B" />
        <MetricCard label="Taxa de Retenção" value={`${retentionRate}%`} color={GREEN} />
      </div>

      {/* Faturamento 30 dias */}
      <div className="card-surface p-5">
        <h3 className="font-medium mb-5" style={{ color: '#f5f0e8' }}>Faturamento — Últimos 30 Dias</h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={last30}>
            <defs>
              <linearGradient id="ig1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={GOLD} stopOpacity={0.25} />
                <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff06" />
            <XAxis dataKey="date" tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} interval={4} />
            <YAxis tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `R$${v}`} />
            <Tooltip contentStyle={{ background: '#1e1c18', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, color: '#f5f0e8' }}
              formatter={(v: number) => [formatCurrency(v), 'Faturamento']} />
            <Area type="monotone" dataKey="faturamento" stroke={GOLD} strokeWidth={2} fill="url(#ig1)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Horários mais movimentados */}
        <div className="card-surface p-5">
          <h3 className="font-medium mb-4" style={{ color: '#f5f0e8' }}>Horários Mais Movimentados</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff06" />
              <XAxis dataKey="hora" tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1e1c18', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, color: '#f5f0e8' }} />
              <Bar dataKey="atendimentos" fill={GOLD} radius={[4, 4, 0, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Dias mais fortes */}
        <div className="card-surface p-5">
          <h3 className="font-medium mb-4" style={{ color: '#f5f0e8' }}>Dias Mais Fortes da Semana</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekdayData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff06" />
              <XAxis dataKey="dia" tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1e1c18', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, color: '#f5f0e8' }}
                formatter={(v: number, name: string) => [name === 'receita' ? formatCurrency(v) : v, name === 'receita' ? 'Receita' : 'Atendimentos']} />
              <Bar dataKey="atendimentos" fill={COPPER} radius={[4, 4, 0, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Serviços mais vendidos */}
      <div className="card-surface p-5">
        <h3 className="font-medium mb-5" style={{ color: '#f5f0e8' }}>Serviços Mais Vendidos</h3>
        {svcData.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={svcData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff06" />
                <XAxis type="number" tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#a09070', fontSize: 12 }} axisLine={false} tickLine={false} width={110} />
                <Tooltip contentStyle={{ background: '#1e1c18', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, color: '#f5f0e8' }} />
                <Bar dataKey="qty" fill={GOLD} radius={[0, 4, 4, 0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {topServices.map(([name, count], i) => {
                const maxCount = topServices[0][1];
                const pct = Math.round((count / maxCount) * 100);
                return (
                  <div key={name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span style={{ color: '#a09070' }}>{name}</span>
                      <span style={{ color: '#c9a84c' }}>{count}x</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${COLORS[i]}, ${COLORS[i]}aa)` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-center py-8 text-sm" style={{ color: '#6b5c40' }}>Nenhum serviço registrado ainda</p>
        )}
      </div>

      {/* Clientes analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card-surface p-5">
          <h3 className="font-medium mb-3" style={{ color: '#f5f0e8' }}>Frequência Clientes</h3>
          <div className="space-y-2">
            {[
              { label: 'Recorrentes (2+)', value: recurrentClients, color: GREEN },
              { label: 'Novos (1 visita)', value: clients.filter(c => c.totalVisits === 1).length, color: GOLD },
              { label: 'Sem visitas', value: clients.filter(c => c.totalVisits === 0).length, color: '#6b7280' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span className="text-sm" style={{ color: '#a09070' }}>{label}</span>
                <span className="font-medium" style={{ color }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card-surface p-5">
          <h3 className="font-medium mb-3" style={{ color: '#f5f0e8' }}>Top Clientes</h3>
          <div className="space-y-2">
            {clients.sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 5).map((c, i) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="text-xs font-bold w-5" style={{ color: i === 0 ? GOLD : '#6b5c40' }}>#{i + 1}</span>
                <span className="flex-1 text-sm truncate" style={{ color: '#a09070' }}>{c.name}</span>
                <span className="text-sm font-medium" style={{ color: '#c9a84c' }}>{formatCurrency(c.totalSpent)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card-surface p-5">
          <h3 className="font-medium mb-3" style={{ color: '#f5f0e8' }}>Retenção</h3>
          <div className="flex flex-col items-center justify-center h-36">
            <div className="relative w-28 h-28">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#ffffff08" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke={GOLD} strokeWidth="3"
                  strokeDasharray={`${retentionRate} 100`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold font-serif" style={{ color: GOLD, fontFamily: 'Playfair Display, serif' }}>{retentionRate}%</span>
              </div>
            </div>
            <p className="text-xs mt-2" style={{ color: '#6b5c40' }}>Taxa de Retenção</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="card-surface p-5" style={{ borderTop: `2px solid ${color}` }}>
      <p className="text-xs font-medium uppercase tracking-wide mb-2" style={{ color: '#6b5c40' }}>{label}</p>
      <p className="text-xl font-bold font-serif" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>{value}</p>
    </div>
  );
}
