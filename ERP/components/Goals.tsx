'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { formatCurrency, getTodayStr, getWeekRange, getMonthRange } from '@/lib/utils';
import { Target, TrendingUp, Edit2, Check, X } from 'lucide-react';

export default function Goals() {
  const { goals, financialRecords, updateGoal } = useStore();
  const today = getTodayStr();
  const week = getWeekRange();
  const month = getMonthRange();

  const dailyGoal = goals.find(g => g.type === 'daily');
  const weeklyGoal = goals.find(g => g.type === 'weekly');
  const monthlyGoal = goals.find(g => g.type === 'monthly');

  const todayIncome = financialRecords.filter(r => r.date === today && r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const weekIncome = financialRecords.filter(r => r.date >= week.start && r.date <= week.end && r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const monthIncome = financialRecords.filter(r => r.date >= month.start && r.date <= month.end && r.type === 'income').reduce((s, r) => s + r.amount, 0);

  const [editing, setEditing] = useState<string | null>(null);
  const [editVal, setEditVal] = useState('');

  const startEdit = (id: string, current: number) => {
    setEditing(id);
    setEditVal(String(current));
  };

  const saveEdit = (id: string) => {
    const val = parseFloat(editVal.replace(',', '.'));
    if (!isNaN(val) && val > 0) updateGoal(id, { target: val });
    setEditing(null);
  };

  const goalsData = [
    { goal: dailyGoal, label: 'Meta Diária', period: 'Hoje', actual: todayIncome, color: '#c9a84c', desc: 'Faturamento do dia atual' },
    { goal: weeklyGoal, label: 'Meta Semanal', period: 'Esta Semana', actual: weekIncome, color: '#b87333', desc: 'Faturamento da semana corrente' },
    { goal: monthlyGoal, label: 'Meta Mensal', period: 'Este Mês', actual: monthIncome, color: '#8B5A2B', desc: 'Faturamento do mês corrente' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Metas</h1>
        <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>Acompanhamento de metas e desempenho</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {goalsData.map(({ goal, label, period, actual, color, desc }) => {
          if (!goal) return null;
          const pct = Math.min(100, Math.round((actual / goal.target) * 100));
          const remaining = Math.max(0, goal.target - actual);
          const exceeded = actual > goal.target;
          return (
            <div key={goal.id} className="card-surface p-5" style={{ borderTop: `3px solid ${color}` }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Target size={18} style={{ color }} />
                  <span className="font-semibold" style={{ color: '#f5f0e8' }}>{label}</span>
                </div>
                <button onClick={() => startEdit(goal.id, goal.target)} className="p-1.5 rounded-lg transition-colors" style={{ color: '#6b5c40', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <Edit2 size={14} />
                </button>
              </div>

              <p className="text-xs mb-3" style={{ color: '#6b5c40' }}>{desc}</p>

              {/* Circular progress */}
              <div className="flex items-center justify-center my-4">
                <div className="relative w-32 h-32">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#ffffff06" strokeWidth="2.5" />
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke={exceeded ? '#22c55e' : color}
                      strokeWidth="2.5" strokeDasharray={`${pct} 100`} strokeLinecap="round"
                      style={{ transition: 'stroke-dasharray 0.8s ease' }} />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold font-serif" style={{ color: exceeded ? '#22c55e' : color, fontFamily: 'Playfair Display, serif' }}>{pct}%</span>
                    <span className="text-xs" style={{ color: '#6b5c40' }}>{period}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span style={{ color: '#6b5c40' }}>Realizado</span>
                  <span style={{ color: '#f5f0e8' }}>{formatCurrency(actual)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: '#6b5c40' }}>Meta</span>
                  {editing === goal.id ? (
                    <div className="flex items-center gap-1">
                      <span style={{ color: '#6b5c40' }}>R$</span>
                      <input
                        className="w-20 bg-transparent border-b text-right text-sm outline-none"
                        style={{ color: '#f5f0e8', borderColor: color }}
                        value={editVal}
                        onChange={e => setEditVal(e.target.value)}
                        autoFocus
                      />
                      <button onClick={() => saveEdit(goal.id)} style={{ color: '#22c55e' }}><Check size={14} /></button>
                      <button onClick={() => setEditing(null)} style={{ color: '#ef4444' }}><X size={14} /></button>
                    </div>
                  ) : (
                    <span style={{ color: '#f5f0e8' }}>{formatCurrency(goal.target)}</span>
                  )}
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: '#6b5c40' }}>{exceeded ? 'Excedido em' : 'Faltam'}</span>
                  <span style={{ color: exceeded ? '#22c55e' : '#fbbf24' }}>
                    {exceeded ? `+${formatCurrency(actual - goal.target)}` : formatCurrency(remaining)}
                  </span>
                </div>
              </div>

              <div className="mt-4 progress-bar">
                <div className="progress-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}99)` }} />
              </div>

              {exceeded && (
                <div className="mt-3 text-center py-2 rounded-lg" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
                  <span className="text-xs font-medium" style={{ color: '#22c55e' }}>🎉 Meta Atingida!</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Historical performance */}
      <div className="card-surface p-5">
        <h3 className="font-medium mb-4" style={{ color: '#f5f0e8' }}>Resumo de Desempenho</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {goalsData.map(({ goal, label, actual, color }) => {
            if (!goal) return null;
            const pct = Math.min(100, Math.round((actual / goal.target) * 100));
            return (
              <div key={goal.id}>
                <div className="flex justify-between text-sm mb-2">
                  <span style={{ color: '#a09070' }}>{label}</span>
                  <span style={{ color }}>{pct}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}99)` }} />
                </div>
                <div className="flex justify-between text-xs mt-1" style={{ color: '#6b5c40' }}>
                  <span>{formatCurrency(actual)}</span>
                  <span>{formatCurrency(goal.target)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
