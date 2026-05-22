'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { formatCurrency, formatDate, getTodayStr, getWeekRange, getMonthRange, generateId } from '@/lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, TrendingUp, TrendingDown, Plus, X, Filter } from 'lucide-react';

type Period = 'today' | 'week' | 'month' | 'year' | 'all';

export default function Financial() {
  const { financialRecords, addFinancialRecord, services } = useStore();
  const [period, setPeriod] = useState<Period>('month');
  const [showNew, setShowNew] = useState(false);
  const [newRecord, setNewRecord] = useState({ description: '', amount: '', type: 'income', date: getTodayStr() });

  const today = getTodayStr();
  const week = getWeekRange();
  const month = getMonthRange();
  const year = new Date().getFullYear();

  const filterRecords = () => {
    switch (period) {
      case 'today': return financialRecords.filter(r => r.date === today);
      case 'week':  return financialRecords.filter(r => r.date >= week.start && r.date <= week.end);
      case 'month': return financialRecords.filter(r => r.date >= month.start && r.date <= month.end);
      case 'year':  return financialRecords.filter(r => r.date.startsWith(String(year)));
      default:      return financialRecords;
    }
  };

  const filtered = filterRecords().sort((a, b) => b.date.localeCompare(a.date));
  const income = filtered.filter(r => r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const expense = filtered.filter(r => r.type === 'expense').reduce((s, r) => s + r.amount, 0);
  const balance = income - expense;

  // Chart: last 30 days
  const chartData = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const ds = d.toISOString().split('T')[0];
    const dayIncome = financialRecords.filter(r => r.date === ds && r.type === 'income').reduce((s, r) => s + r.amount, 0);
    const dayExpense = financialRecords.filter(r => r.date === ds && r.type === 'expense').reduce((s, r) => s + r.amount, 0);
    return { date: `${d.getDate()}/${d.getMonth() + 1}`, receita: dayIncome, despesa: dayExpense };
  });

  const PERIODS: { id: Period; label: string }[] = [
    { id: 'today', label: 'Hoje' },
    { id: 'week', label: 'Semana' },
    { id: 'month', label: 'Mês' },
    { id: 'year', label: 'Ano' },
    { id: 'all', label: 'Total' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Financeiro</h1>
          <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>Controle financeiro completo</p>
        </div>
        <button onClick={() => setShowNew(true)} className="btn-gold flex items-center gap-2">
          <Plus size={16} /> Lançamento
        </button>
      </div>

      {/* Period filter */}
      <div className="flex gap-2">
        {PERIODS.map(p => (
          <button key={p.id} onClick={() => setPeriod(p.id)}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={{
              background: period === p.id ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.04)',
              border: period === p.id ? '1px solid rgba(201,168,76,0.4)' : '1px solid rgba(255,255,255,0.08)',
              color: period === p.id ? '#c9a84c' : '#6b5c40',
            }}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard label="Receitas" value={formatCurrency(income)} color="#22c55e" icon={TrendingUp} />
        <SummaryCard label="Despesas" value={formatCurrency(expense)} color="#ef4444" icon={TrendingDown} />
        <SummaryCard label="Saldo" value={formatCurrency(balance)} color={balance >= 0 ? '#c9a84c' : '#ef4444'} icon={DollarSign} />
      </div>

      {/* Chart */}
      <div className="card-surface p-5">
        <h3 className="font-medium mb-4" style={{ color: '#f5f0e8' }}>Fluxo de Caixa — Últimos 30 Dias</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="fg1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fg2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff06" />
            <XAxis dataKey="date" tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} interval={4} />
            <YAxis tick={{ fill: '#6b5c40', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `R$${v}`} />
            <Tooltip contentStyle={{ background: '#1e1c18', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 8, color: '#f5f0e8' }}
              formatter={(v: number, name: string) => [formatCurrency(v), name === 'receita' ? 'Receita' : 'Despesa']} />
            <Area type="monotone" dataKey="receita" stroke="#22c55e" strokeWidth={2} fill="url(#fg1)" />
            <Area type="monotone" dataKey="despesa" stroke="#ef4444" strokeWidth={2} fill="url(#fg2)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Records table */}
      <div className="card-surface overflow-hidden">
        <div className="p-5 border-b" style={{ borderColor: 'rgba(201,168,76,0.1)' }}>
          <h3 className="font-medium" style={{ color: '#f5f0e8' }}>
            Lançamentos <span className="text-sm font-normal ml-1" style={{ color: '#6b5c40' }}>({filtered.length})</span>
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(201,168,76,0.08)' }}>
                {['Data', 'Descrição / Serviços', 'Cliente', 'Tipo', 'Valor'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-medium uppercase tracking-wide" style={{ color: '#6b5c40' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td className="px-5 py-3 whitespace-nowrap" style={{ color: '#6b5c40' }}>{formatDate(r.date)}</td>
                  <td className="px-5 py-3" style={{ color: '#a09070' }}>
                    {r.services?.length ? r.services.join(', ') : (r.description ?? '—')}
                  </td>
                  <td className="px-5 py-3" style={{ color: '#a09070' }}>{r.clientName ?? '—'}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${r.type === 'income' ? 'status-completed' : 'status-cancelled'}`}>
                      {r.type === 'income' ? 'Receita' : 'Despesa'}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-medium" style={{ color: r.type === 'income' ? '#22c55e' : '#ef4444' }}>
                    {r.type === 'income' ? '+' : '-'}{formatCurrency(r.amount)}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-sm" style={{ color: '#6b5c40' }}>Nenhum lançamento neste período</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New record modal */}
      {showNew && (
        <div className="modal-overlay" onClick={() => setShowNew(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-serif text-xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Novo Lançamento</h2>
                <button onClick={() => setShowNew(false)} style={{ color: '#6b5c40' }}><X size={20} /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="label-field">Tipo</label>
                  <select className="input-dark" value={newRecord.type} onChange={e => setNewRecord({ ...newRecord, type: e.target.value })}>
                    <option value="income">Receita</option>
                    <option value="expense">Despesa</option>
                  </select>
                </div>
                <div>
                  <label className="label-field">Descrição</label>
                  <input className="input-dark" value={newRecord.description} onChange={e => setNewRecord({ ...newRecord, description: e.target.value })} placeholder="Descrição do lançamento" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-field">Valor (R$)</label>
                    <input className="input-dark" type="number" value={newRecord.amount} onChange={e => setNewRecord({ ...newRecord, amount: e.target.value })} placeholder="0,00" />
                  </div>
                  <div>
                    <label className="label-field">Data</label>
                    <input className="input-dark" type="date" value={newRecord.date} onChange={e => setNewRecord({ ...newRecord, date: e.target.value })} />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowNew(false)} className="btn-ghost flex-1">Cancelar</button>
                  <button
                    onClick={() => {
                      const amount = parseFloat(newRecord.amount);
                      if (!isNaN(amount) && amount > 0 && newRecord.description) {
                        addFinancialRecord({
                          id: generateId(),
                          date: newRecord.date,
                          description: newRecord.description,
                          amount,
                          type: newRecord.type as 'income' | 'expense',
                          barberId: 'b1',
                          services: [],
                        });
                        setNewRecord({ description: '', amount: '', type: 'income', date: getTodayStr() });
                        setShowNew(false);
                      }
                    }}
                    className="btn-gold flex-1">
                    Lançar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, color, icon: Icon }: { label: string; value: string; color: string; icon: React.ElementType }) {
  return (
    <div className="card-surface p-5" style={{ borderLeft: `3px solid ${color}` }}>
      <div className="flex items-center gap-2 mb-2">
        <Icon size={16} style={{ color }} />
        <p className="text-xs font-medium uppercase tracking-wide" style={{ color: '#6b5c40' }}>{label}</p>
      </div>
      <p className="text-2xl font-bold font-serif" style={{ color, fontFamily: 'Playfair Display, serif' }}>{value}</p>
    </div>
  );
}
