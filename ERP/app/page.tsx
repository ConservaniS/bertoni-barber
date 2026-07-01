'use client';
import { useStore } from '@/lib/store';
import LoginPage from '@/components/LoginPage';
import AppShell from '@/components/AppShell';

export default function Home() {
  const currentUser = useStore(s => s.currentUser);
  const loading     = useStore(s => s.loading);

  if (!currentUser) return <LoginPage />;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center"
        style={{ background: 'var(--bg)' }}>
        <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin mb-4"
          style={{ borderColor: '#c9a84c', borderTopColor: 'transparent' }} />
        <p className="text-sm" style={{ color: '#6b5c40' }}>A carregar dados...</p>
      </div>
    );
  }

  return <AppShell />;
}
