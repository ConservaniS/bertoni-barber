'use client';
import { useStore } from '@/lib/store';
import {
  LayoutDashboard, Calendar, Users, BarChart2,
  ShieldCheck, DollarSign, Scissors, Settings, LogOut, X
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard',    label: 'Dashboard',       icon: LayoutDashboard, adminOnly: false },
  { id: 'appointments', label: 'Agendamentos',     icon: Calendar,        adminOnly: false },
  { id: 'clients',      label: 'Clientes',         icon: Users,           adminOnly: false },
  { id: 'indicators',   label: 'Indicadores',      icon: BarChart2,       adminOnly: false },
  { id: 'financial',    label: 'Financeiro',        icon: DollarSign,      adminOnly: false },
  { id: 'services',     label: 'Serviços',         icon: Scissors,        adminOnly: false },
  { id: 'rules',        label: 'Regras',           icon: ShieldCheck,     adminOnly: true  },
  { id: 'settings',     label: 'Configurações',    icon: Settings,        adminOnly: false },
];

interface Props { onClose?: () => void; }

export default function Sidebar({ onClose }: Props) {
  const { activeTab, setActiveTab, currentUser, logout, newBookingCount, clearNewBookings } = useStore();

  const visibleItems = NAV_ITEMS.filter(item =>
    !item.adminOnly || currentUser?.role === 'admin'
  );

  const handleNav = (id: string) => {
    setActiveTab(id);
    if (id === 'appointments') clearNewBookings();
    onClose?.();
  };

  return (
    <aside className="flex flex-col h-full w-64 lg:w-60 xl:w-64"
      style={{ background: 'linear-gradient(180deg, var(--sidebar-from) 0%, var(--sidebar-to) 100%)', borderRight: '1px solid rgba(201,168,76,0.15)' }}>

      {/* Header */}
      <div className="px-5 py-6 border-b" style={{ borderColor: 'rgba(201,168,76,0.1)' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif', letterSpacing: '0.05em' }}>
              BERTONI
            </h1>
            <p className="text-xs tracking-widest uppercase mt-0.5" style={{ color: '#6b5c40' }}>Barbearia</p>
          </div>
          <button onClick={onClose} className="lg:hidden p-1 rounded" style={{ color: '#6b5c40' }}>
            <X size={18} />
          </button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-2 mt-4">
          <div className="h-px flex-1" style={{ background: 'linear-gradient(90deg, #c9a84c40, transparent)' }} />
          <Scissors size={10} style={{ color: '#c9a84c60' }} />
          <div className="h-px flex-1" style={{ background: 'linear-gradient(90deg, transparent, #c9a84c40)' }} />
        </div>
      </div>

      {/* User info */}
      <div className="px-5 py-4 border-b" style={{ borderColor: 'rgba(201,168,76,0.08)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
            style={{ background: 'linear-gradient(135deg, #c9a84c30, #b8730020)', border: '1px solid rgba(201,168,76,0.4)', color: '#c9a84c' }}>
            {currentUser?.name?.charAt(0) ?? '?'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate" style={{ color: '#f5f0e8' }}>{currentUser?.name}</p>
            <p className="text-xs" style={{ color: '#6b5c40' }}>
              {currentUser?.role === 'admin' ? 'Administrador' : 'Barbeiro'}
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleItems.map(item => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`sidebar-item w-full text-left ${active ? 'active' : ''}`}
              style={active ? { borderLeft: '3px solid #c9a84c', paddingLeft: '13px' } : {}}
            >
              <Icon size={18} className="shrink-0" />
              <span>{item.label}</span>
              {item.id === 'appointments' && newBookingCount > 0 && (
                <span className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: '#c9a84c', color: '#0d0d0d', fontSize: '11px' }}>
                  {newBookingCount > 9 ? '9+' : newBookingCount}
                </span>
              )}
              {item.adminOnly && (
                <span className="ml-auto text-xs px-1.5 py-0.5 rounded" style={{ background: 'rgba(201,168,76,0.1)', color: '#c9a84c60', fontSize: '10px' }}>
                  ADM
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-5 pt-2 border-t" style={{ borderColor: 'rgba(201,168,76,0.1)' }}>
        <button onClick={logout} className="sidebar-item w-full text-left hover:text-red-400"
          style={{ color: '#6b5c40' }}>
          <LogOut size={18} />
          <span>Sair</span>
        </button>
        <p className="text-xs text-center mt-3" style={{ color: '#2a2010' }}>
          Desde 1998 · Davi Bertoni
        </p>
      </div>
    </aside>
  );
}
