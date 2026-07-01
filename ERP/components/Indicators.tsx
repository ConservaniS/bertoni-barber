'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { formatCurrency, getPeriodRange } from '@/lib/utils';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Shield } from 'lucide-react';

const GOLD   = '#c9a84c';
const COPPER = '#b87333';
const GREEN  = '#22c55e';
const COLORS = [GOLD, COPPER, '#8B5A2B', '#6b7280', '#4a3318', '#374151'];

const ADMIN_PERIODS = [
  { value: 'daily',      label: 'Hoje' },
  { value: 'weekly',     label: 'Semana' },
  { value: 'biweekly',   label: '2 Semanas' },
  { value: 'monthly',    label: 'Mês' },
  { value: 'quarterly',  label: 'Trimestre' },
  { value: 'semiannual', label: '6 Meses' },
  { value: 'annual',     label: 'Ano' },
  { value: 'custom',     label: 'Período' },
];

const BARBER_PERIODS = [
  { value: 'daily',  label: 'Hoje' },
  { value: 'weekly', label: 'Semana' },
];

function datesInRange(s: string, e: string): string[] {
  const out: string[] = [];
  const d = new Date(s + 'T12:00:00');
  const end = new Date(e + 'T12:00:00');
  while (d <= end) { out.push(d.toISOString().split('T')[0]); d.setDate(d.getDate() + 1); }
  return out;
}

export default function Indicators() {
  const { appointments, financialRecords, clients, currentUser } = useStore();
  const isAdmin = currentUser?.role === 'admin';

  const [period, setPeriod] = useState('weekly');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const availPeriods = isAdmin ? ADMIN_PERIODS : BARBER_PERIODS;
  const range = getPeriodRange(period, customStart || undefined, customEnd || undefined);

  // Period-filtered data
  const periodFin = financialRecords.filter(
    r => r.date >= range.start && r.date <= range.end && r.type === 'income'
  );
  const periodApts = appointments.filter(
    a => a.date >= range.start && a.date <= range.end && a.status === 'completed'
  );

  // KPIs
  const totalIncome = periodFin.reduce((s, r) => s + r.amount, 0);
  const totalCuts   = periodApts.length;
  const avgTicket   = totalCuts > 0 ? totalIncome / totalCuts : 0;
  const loyalCount  = clients.filter(c => c.isLoyal).length;

  // ── Main trend chart (stacked line with markers) ──────────────────────────────
  const trendData = (() => {
    const dates = datesInRange(range.start, range.end);
    if (dates.length <= 35) {
      return dates.map(ds => {
        const d = new Date(ds + 'T12:00:00');
        return {
          date: `${d.getDate()}/${d.getMonth() + 1}`,
          faturamento: financialRecords.filter(r => r.date === ds && r.type === 'income').reduce((s, r) => s + r.amount, 0),
          cortes: appointments.filter(a => a.date === ds && a.status === 'completed').length,
        };
      });
    }
    // Aggregate by ISO week for longer periods
    const weekMap: Map<string, { label: string; faturamento: number; cortes: number }> = new Map();
    dates.forEach(ds => {
      const d = new Date(ds + 'T12:00:00');
      const wStart = new Date(d);
      wStart.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      const key   = wStart.toISOString().split('T')[0];
      const label = `${wStart.getDate()}/${wStart.getMonth() + 1}`;
      if (!weekMap.has(key)) weekMap.set(key, { label, faturamento: 0, cortes: 0 });
      const w = weekMap.get(key)!;
      w.faturamento += financialRecords.filter(r => r.date === ds && r.type === 'income').reduce((s, r) => s + r.amount, 0);
      w.cortes      += appointments.filter(a => a.date === ds && a.status === 'completed').length;
    });
    return Array.from(weekMap.values()).map(w => ({ date: w.label, faturamento: w.faturamento, cortes: w.cortes }));
  })();

  // ── Hourly heatmap (period-filtered) ─────────────────────────────────────────
  const hourlyCount: Record<number, number> = {};
  periodApts.forEach(a => {
    const h = parseInt(a.time.split(':')[0]);
    hourlyCount[h] = (hourlyCount[h] || 0) + 1;
  });
  const hourlyData = Array.from({ length: 12 }, (_, i) => ({
    hora: `${i + 8}h`,
    atendimentos: hourlyCount[i + 8] ?? 0,
  }));

  // ── Weekday distribution (period-filtered) ────────────────────────────────────
  const wdCount: Record<number, number> = {};
  periodApts.forEach(a => {
    const dow = new Date(a.date + 'T12:00:00').getDay();
    wdCount[dow] = (wdCount[dow] || 0) + 1;
  });
  const weekdayData = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((name, i) => ({
    dia: name, atendimentos: wdCount[i] ?? 0,
  }));

  // ── Top services (period-filtered) ───────────────────────────────────────────
  const svcMap: Record<string, number> = {};
  periodFin.forEach(r => r.services.forEach(sv => { svcMap[sv] = (svcMap[sv] || 0) + 1; }));
  const topServices = Object.entries(svcMap).sort((a, b) => b[1] - a[1]).slice(0, 6);

  // ── Loyalty trend: clients with 3+ visits in 90-day window ending each month ─
  const loyaltyTrend = Array.from({ length: 6 }, (_, i) => {
    const now = new Date();
    const mDate  = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const mEnd   = new Date(mDate.getFullYear(), mDate.getMonth() + 1, 0).toISOString().split('T')[0];
    const cutoff = new Date(mEnd);
    cutoff.setDate(cutoff.getDate() - 89);
    const cutoffStr = cutoff.toISOString().split('T')[0];
    const loyal = clients.filter(c =>
      appointments.filter(a =>
        a.clientId === c.id && a.date >= cutoffStr && a.date <= mEnd && a.status === 'completed'
      ).length >= 3
    ).length;
    return {
      mes: mDate.toLocaleDateString('pt-PT', { month: 'short' }),
      fieis: loyal,
    };
  });

  // ── Client analytics ─────────────────────────────────────────────────────────
  const recurrentClients = clients.filter(c => c.totalVisits > 1).length;
  const retentionRate    = clients.length > 0 ? Math.round((recurrentClients / clients.length) * 100) : 0;

  const trendInterval = Math.max(0, Math.floor(trendData.length / 8) - 1);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header + Period selector */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>
            Indicadores
          </h1>
          <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>Análise de desempenho da barbearia</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {availPeriods.map(p => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                background: period === p.value ? GOLD : 'rgba(201,168,76,0.08)',
                color:      period === p.value ? '#1a1209' : '#a09070',
                border:     `1px solid ${period === p.value ? GOLD : 'rgba(201,168,76,0.15)'}`,
              }}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom date picker (admin only) */}
      {isAdmin && period === 'custom' && (
        <div className="card-surface p-4 flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="text-xs uppercase tracking-wide" style={{ color: '#a09070' }}>De</label>
            <input
              type="date"
              value={customStart}
              onChange={e => setCustomStart(e.target.value)}
              className="input-dark text-sm"
              style={{ width: 160 }}
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs uppercase tracking-wide" style={{ color: '#a09070' }}>Até</label>
            <input
              type="date"
              value={customEnd}
              onChange={e => setCustomEnd(e.target.value)}
              className="input-dark text-sm"
              style={{ width: 160 }}
            />
          </div>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Faturamento"   value={formatCurrency(totalIncome)} color={GOLD} />
        <MetricCard label="Atendimentos"  value={String(totalCuts)}           color={COPPER} />
        <MetricCard label="Ticket Médio"  value={formatCurrency(avgTicket)}   color="#8B5A2B" />
        <MetricCard label="Clientes Fiéis" value={String(loyalCount)} color={GREEN} sub={`de ${clients.length} clientes`} />
      </div>

      {/* Main chart: Stacked Line with Markers */}
      <div className="card-surface p-5">
        <h3 className="font-medium mb-5" style={{ color: '#f5f0e8' }}>Faturamento e Cortes — Tendência</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff06" />
            <XAxis
              dataKey="date"
              tick={{ fill: '#6b5c40', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval={trendInterval}
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: '#6b5c40', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={v => `€${v}`}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fill: '#6b5c40', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{ background: '#1e1c18', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, color: '#f5f0e8' }}
              formatter={(v: number, name: string) => [
                name === 'faturamento' ? formatCurrency(v) : v,
                name === 'faturamento' ? 'Faturamento' : 'Cortes',
              ]}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="faturamento"
              stroke={GOLD}
              strokeWidth={2}
              dot={{ r: 4, fill: GOLD, stroke: GOLD }}
              activeDot={{ r: 6 }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="cortes"
              stroke={COPPER}
              strokeWidth={2}
              dot={{ r: 4, fill: COPPER, stroke: COPPER }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Hourly + Weekday */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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

        <div className="card-surface p-5">
          <h3 className="font-medium mb-4" style={{ color: '#f5f0e8' }}>Dias Mais Fortes da Semana</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekdayData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff06" />
              <XAxis dataKey="dia" tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1e1c18', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, color: '#f5f0e8' }} />
              <Bar dataKey="atendimentos" fill={COPPER} radius={[4, 4, 0, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top services */}
      {topServices.length > 0 && (
        <div className="card-surface p-5">
          <h3 className="font-medium mb-5" style={{ color: '#f5f0e8' }}>Serviços Mais Vendidos</h3>
          <div className="space-y-3">
            {topServices.map(([name, count], i) => {
              const pct = Math.round((count / topServices[0][1]) * 100);
              return (
                <div key={name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: '#a09070' }}>{name}</span>
                    <span style={{ color: GOLD }}>{count}x</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${COLORS[i]}, ${COLORS[i]}aa)` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Loyalty trend chart */}
      <div className="card-surface p-5">
        <div className="flex items-center gap-2 mb-5">
          <Shield size={18} style={{ color: GOLD }} />
          <h3 className="font-medium" style={{ color: '#f5f0e8' }}>Clientes Fiéis — Evolução (6 Meses)</h3>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={loyaltyTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff06" />
            <XAxis dataKey="mes" tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{ background: '#1e1c18', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, color: '#f5f0e8' }}
              formatter={(v: number) => [v, 'Clientes Fiéis']}
            />
            <Line
              type="monotone"
              dataKey="fieis"
              stroke={GREEN}
              strokeWidth={2}
              dot={{ r: 5, fill: GREEN, stroke: GREEN }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
        <p className="text-xs mt-2" style={{ color: '#6b5c40' }}>
          Clientes com 3+ visitas nos últimos 90 dias, calculado por mês
        </p>
      </div>

      {/* Client analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card-surface p-5">
          <h3 className="font-medium mb-3" style={{ color: '#f5f0e8' }}>Frequência Clientes</h3>
          <div className="space-y-2">
            {[
              { label: 'Fiéis (3+ / 90 dias)',  value: clients.filter(c => c.isLoyal).length,           color: GREEN },
              { label: 'Recorrentes (2+)',        value: clients.filter(c => c.totalVisits >= 2).length,  color: GOLD },
              { label: 'Novos (1 visita)',        value: clients.filter(c => c.totalVisits === 1).length, color: COPPER },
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
            {[...clients].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 5).map((c, i) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="text-xs font-bold w-5" style={{ color: i === 0 ? GOLD : '#6b5c40' }}>
                  #{i + 1}
                </span>
                <span className="flex-1 text-sm truncate" style={{ color: '#a09070' }}>{c.name}</span>
                <span className="text-sm font-medium" style={{ color: GOLD }}>{formatCurrency(c.totalSpent)}</span>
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
                <span className="text-2xl font-bold font-serif" style={{ color: GOLD, fontFamily: 'Playfair Display, serif' }}>
                  {retentionRate}%
                </span>
              </div>
            </div>
            <p className="text-xs mt-2" style={{ color: '#6b5c40' }}>Taxa de Retenção</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, color, sub }: { label: string; value: string; color: string; sub?: string }) {
  return (
    <div className="card-surface p-5" style={{ borderTop: `2px solid ${color}` }}>
      <p className="text-xs font-medium uppercase tracking-wide mb-2" style={{ color: '#6b5c40' }}>{label}</p>
      <p className="text-xl font-bold font-serif" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>{value}</p>
      {sub && <p className="text-xs mt-1" style={{ color: '#6b5c40' }}>{sub}</p>}
    </div>
  );
}
