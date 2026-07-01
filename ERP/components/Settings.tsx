'use client';
import { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { Settings as SettingsIcon, User, Shield, Palette, Database, Scissors } from 'lucide-react';

const THEMES = [
  { key: 'dark',    name: 'Premium Dark',  desc: 'Preto fosco com detalhes dourados',   colors: ['#0d0d0d', '#1e1c18', '#c9a84c'] },
  { key: 'classic', name: 'Classic Brown', desc: 'Tons amadeirados e marrom escuro',    colors: ['#130d06', '#2a1a08', '#d4a96a'] },
  { key: 'slate',   name: 'Modern Slate',  desc: 'Cinza sofisticado com acentos cobre', colors: ['#0b0d14', '#1a1d2e', '#b87333'] },
] as const;

type ThemeKey = typeof THEMES[number]['key'];

function applyTheme(key: ThemeKey) {
  if (key === 'dark') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', key);
  }
  localStorage.setItem('erp-theme', key);
}

export default function Settings() {
  const { currentUser } = useStore();
  const [tab, setTab] = useState<'profile' | 'appearance' | 'system'>('profile');
  const [activeTheme, setActiveTheme] = useState<ThemeKey>('dark');

  useEffect(() => {
    const saved = localStorage.getItem('erp-theme') as ThemeKey | null;
    if (saved && THEMES.some(t => t.key === saved)) setActiveTheme(saved);
  }, []);

  const handleTheme = (key: ThemeKey) => {
    applyTheme(key);
    setActiveTheme(key);
  };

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
          <div>
            <h3 className="font-medium" style={{ color: '#f5f0e8' }}>Tema Visual</h3>
            <p className="text-xs mt-1" style={{ color: '#6b5c40' }}>Clique num tema para aplicar imediatamente — a preferência é guardada automaticamente</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {THEMES.map(theme => {
              const isActive = activeTheme === theme.key;
              return (
                <button
                  key={theme.key}
                  onClick={() => handleTheme(theme.key)}
                  className="p-4 rounded-xl cursor-pointer transition-all text-left w-full"
                  style={{
                    background: isActive ? 'rgba(201,168,76,0.1)' : 'rgba(255,255,255,0.04)',
                    border: isActive ? '2px solid rgba(201,168,76,0.5)' : '1px solid rgba(255,255,255,0.08)',
                    transform: isActive ? 'scale(1.02)' : 'scale(1)',
                  }}>
                  <div className="flex gap-2 mb-3">
                    {theme.colors.map(c => (
                      <div key={c} className="w-7 h-7 rounded-full" style={{ background: c, border: '1px solid rgba(255,255,255,0.15)' }} />
                    ))}
                  </div>
                  <p className="font-medium text-sm" style={{ color: isActive ? '#c9a84c' : '#f5f0e8' }}>{theme.name}</p>
                  <p className="text-xs mt-1" style={{ color: '#6b5c40' }}>{theme.desc}</p>
                  {isActive && (
                    <p className="text-xs mt-2 flex items-center gap-1.5" style={{ color: '#c9a84c' }}>
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" /> Ativo
                    </p>
                  )}
                </button>
              );
            })}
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
                ['Base de dados', 'Supabase (PostgreSQL)'],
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
            <h3 className="font-medium mb-3" style={{ color: '#f5f0e8' }}>Integração com Site</h3>
            <p className="text-sm mb-4" style={{ color: '#6b5c40' }}>
              Os serviços criados no ERP aparecem automaticamente na página de agendamento do site. As marcações do site chegam em tempo real na agenda do ERP.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs" style={{ color: '#22c55e' }}>Integração ativa via Supabase Realtime</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-xs" style={{ color: '#22c55e' }}>Serviços sincronizados automaticamente com o site</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
