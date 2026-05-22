'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Settings as SettingsIcon, User, Shield, Palette, Database, Scissors } from 'lucide-react';

export default function Settings() {
  const { currentUser } = useStore();
  const [tab, setTab] = useState<'profile' | 'appearance' | 'system'>('profile');

  const tabs = [
    { id: 'profile' as const, label: 'Perfil', icon: User },
    { id: 'appearance' as const, label: 'Aparência', icon: Palette },
    { id: 'system' as const, label: 'Sistema', icon: Database },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <SettingsIcon size={22} style={{ color: '#c9a84c' }} />
        <div>
          <h1 className="font-serif text-2xl font-bold" style={{ color: '#f5f0e8', fontFamily: 'Playfair Display, serif' }}>Configurações</h1>
          <p className="text-sm mt-0.5" style={{ color: '#6b5c40' }}>Gerencie preferências do sistema</p>
        </div>
      </div>

      <div className="flex gap-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{
              background: tab === id ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.04)',
              border: tab === id ? '1px solid rgba(201,168,76,0.4)' : '1px solid rgba(255,255,255,0.08)',
              color: tab === id ? '#c9a84c' : '#6b5c40',
            }}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="card-surface p-6 space-y-5">
          <h3 className="font-medium" style={{ color: '#f5f0e8' }}>Informações do Usuário</h3>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
              style={{ background: 'linear-gradient(135deg, #c9a84c20, #b8730020)', border: '2px solid rgba(201,168,76,0.4)', color: '#c9a84c' }}>
              {currentUser?.name?.charAt(0)}
            </div>
            <div>
              <p className="text-lg font-semibold" style={{ color: '#f5f0e8' }}>{currentUser?.name}</p>
              <p className="text-sm" style={{ color: '#6b5c40' }}>
                {currentUser?.role === 'admin' ? 'Administrador · Acesso Total' : 'Barbeiro · Acesso Operacional'}
              </p>
              <p className="text-xs mt-1" style={{ color: '#4a3820' }}>@{currentUser?.username}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="label-field">Nome Completo</label>
              <input className="input-dark" defaultValue={currentUser?.name ?? ''} readOnly style={{ opacity: 0.7 }} />
            </div>
            <div>
              <label className="label-field">Usuário</label>
              <input className="input-dark" defaultValue={currentUser?.username ?? ''} readOnly style={{ opacity: 0.7 }} />
            </div>
          </div>

          <div className="p-4 rounded-xl" style={{ background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.15)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Shield size={14} style={{ color: '#c9a84c' }} />
              <p className="text-sm font-medium" style={{ color: '#c9a84c' }}>Permissões</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {currentUser?.role === 'admin' ? [
                'Dashboard', 'Agendamentos', 'Clientes', 'Indicadores',
                'Metas', 'Regras', 'Financeiro', 'Serviços', 'Configurações'
              ].map(p => (
                <div key={p} className="flex items-center gap-1.5" style={{ color: '#a09070' }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  {p}
                </div>
              )) : [
                ['Dashboard', true], ['Agendamentos', true], ['Clientes', true],
                ['Indicadores', true], ['Metas', true], ['Regras', false],
                ['Financeiro', true], ['Serviços', true],
              ].map(([p, allowed]) => (
                <div key={String(p)} className="flex items-center gap-1.5" style={{ color: allowed ? '#a09070' : '#4a3820' }}>
                  <span className={`w-1.5 h-1.5 rounded-full ${allowed ? 'bg-green-400' : 'bg-red-600'}`} />
                  {String(p)}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'appearance' && (
        <div className="card-surface p-6 space-y-5">
          <h3 className="font-medium" style={{ color: '#f5f0e8' }}>Tema Visual</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { name: 'Premium Dark', desc: 'Tema atual — preto fosco com detalhes dourados', active: true, colors: ['#0d0d0d', '#c9a84c', '#b87333'] },
              { name: 'Classic Brown', desc: 'Tons amadeirados e marrom escuro', active: false, colors: ['#1a0f07', '#d4a96a', '#8B5A2B'] },
              { name: 'Modern Slate', desc: 'Cinza sofisticado com acentos cobre', active: false, colors: ['#1a1a24', '#b87333', '#6b7280'] },
            ].map(theme => (
              <div key={theme.name}
                className="p-4 rounded-xl cursor-pointer transition-all"
                style={{
                  background: theme.active ? 'rgba(201,168,76,0.1)' : 'rgba(255,255,255,0.04)',
                  border: theme.active ? '2px solid rgba(201,168,76,0.5)' : '1px solid rgba(255,255,255,0.08)',
                }}>
                <div className="flex gap-2 mb-3">
                  {theme.colors.map(c => (
                    <div key={c} className="w-6 h-6 rounded-full" style={{ background: c, border: '1px solid rgba(255,255,255,0.1)' }} />
                  ))}
                </div>
                <p className="font-medium text-sm" style={{ color: theme.active ? '#c9a84c' : '#f5f0e8' }}>{theme.name}</p>
                <p className="text-xs mt-1" style={{ color: '#6b5c40' }}>{theme.desc}</p>
                {theme.active && <p className="text-xs mt-2" style={{ color: '#c9a84c' }}>✓ Ativo</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'system' && (
        <div className="space-y-4">
          <div className="card-surface p-6">
            <h3 className="font-medium mb-4" style={{ color: '#f5f0e8' }}>Sobre o Sistema</h3>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.3)' }}>
                <Scissors size={22} style={{ color: '#c9a84c' }} />
              </div>
              <div>
                <p className="font-semibold" style={{ color: '#f5f0e8' }}>Bertoni Barbearia ERP</p>
                <p className="text-xs" style={{ color: '#6b5c40' }}>Sistema de Gestão Profissional</p>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              {[
                ['Versão', '1.0.0'],
                ['Desenvolvido para', 'Davi Bertoni — Barbeiro desde 1998'],
                ['Plataforma', 'Next.js + React + TailwindCSS'],
                ['Armazenamento', 'Local Storage (pronto para API)'],
                ['Última atualização', new Date().toLocaleDateString('pt-BR')],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex justify-between py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ color: '#6b5c40' }}>{label}</span>
                  <span style={{ color: '#a09070' }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-6">
            <h3 className="font-medium mb-3" style={{ color: '#f5f0e8' }}>Integração com API</h3>
            <p className="text-sm mb-4" style={{ color: '#6b5c40' }}>
              O sistema está preparado para integração automática com o site da barbearia. Os agendamentos poderão ser recebidos automaticamente via API REST.
            </p>
            <div className="p-3 rounded-xl font-mono text-xs" style={{ background: 'rgba(255,255,255,0.04)', color: '#a09070', border: '1px solid rgba(255,255,255,0.08)' }}>
              POST /api/appointments<br />
              GET  /api/appointments?date=YYYY-MM-DD<br />
              PUT  /api/appointments/:id<br />
              GET  /api/clients<br />
              GET  /api/financial/summary
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-400" />
              <span className="text-xs" style={{ color: '#6b5c40' }}>API em modo de desenvolvimento — pronta para conexão</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
