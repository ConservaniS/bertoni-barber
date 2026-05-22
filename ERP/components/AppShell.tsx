'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import Appointments from './Appointments';
import Clients from './Clients';
import Indicators from './Indicators';
import Goals from './Goals';
import Rules from './Rules';
import Financial from './Financial';
import Services from './Services';
import Settings from './Settings';
import { Menu, X } from 'lucide-react';

export default function AppShell() {
  const activeTab = useStore(s => s.activeTab);
  const currentUser = useStore(s => s.currentUser);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':    return <Dashboard />;
      case 'appointments': return <Appointments />;
      case 'clients':      return <Clients />;
      case 'indicators':   return <Indicators />;
      case 'goals':        return <Goals />;
      case 'rules':        return currentUser?.role === 'admin' ? <Rules /> : <AccessDenied />;
      case 'financial':    return <Financial />;
      case 'services':     return <Services />;
      case 'settings':     return <Settings />;
      default:             return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0d0d0d' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div className={`fixed lg:relative z-50 h-full transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b" style={{ background: '#1a1a1a', borderColor: 'rgba(201,168,76,0.15)' }}>
          <button onClick={() => setSidebarOpen(true)} style={{ color: '#c9a84c' }}>
            <Menu size={22} />
          </button>
          <span className="font-serif font-bold text-lg" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif' }}>BERTONI</span>
        </div>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6 animate-fade-in">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

function AccessDenied() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center card-surface p-10 rounded-2xl max-w-sm">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-xl font-semibold mb-2" style={{ color: '#f5f0e8' }}>Acesso Restrito</h2>
        <p style={{ color: '#a09070' }}>Você não tem permissão para acessar esta área.</p>
      </div>
    </div>
  );
}
