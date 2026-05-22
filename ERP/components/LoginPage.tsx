'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Scissors, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const login = useStore(s => s.login);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const ok = login(username, password);
    if (!ok) setError('Usuário ou senha incorretos.');
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 60% 50%, #1a0f05 0%, #0d0d0d 70%)' }}>

      {/* Background decorative */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #c9a84c, transparent)', transform: 'translate(30%, -30%)' }} />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #b87333, transparent)', transform: 'translate(-30%, 30%)' }} />
        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-3"
          style={{ backgroundImage: 'linear-gradient(rgba(201,168,76,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.05) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>

      <div className="relative w-full max-w-md px-6">
        {/* Logo Area */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-5"
            style={{ background: 'linear-gradient(135deg, #c9a84c20, #b8730020)', border: '2px solid rgba(201,168,76,0.4)' }}>
            <Scissors size={36} className="text-gold" style={{ color: '#c9a84c' }} />
          </div>
          <h1 className="font-serif text-4xl font-bold mb-1" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif' }}>
            BERTONI
          </h1>
          <p className="text-sm tracking-[0.3em] uppercase mb-1" style={{ color: '#a09070' }}>Barbearia</p>
          <div className="flex items-center justify-center gap-3 mt-3">
            <div className="h-px w-12" style={{ background: 'linear-gradient(90deg, transparent, #c9a84c)' }} />
            <span className="text-xs tracking-widest uppercase" style={{ color: '#6b5c40' }}>Sistema ERP</span>
            <div className="h-px w-12" style={{ background: 'linear-gradient(90deg, #c9a84c, transparent)' }} />
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8" style={{ background: 'linear-gradient(135deg, #1e1c18, #171510)', border: '1px solid rgba(201,168,76,0.2)', boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
          <h2 className="text-lg font-semibold mb-1" style={{ color: '#f5f0e8' }}>Bem-vindo de volta</h2>
          <p className="text-sm mb-7" style={{ color: '#6b5c40' }}>Faça login para acessar o sistema</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium mb-2 tracking-wide uppercase" style={{ color: '#a09070' }}>Usuário</label>
              <input
                className="input-dark"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Digite seu usuário"
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-2 tracking-wide uppercase" style={{ color: '#a09070' }}>Senha</label>
              <div className="relative">
                <input
                  className="input-dark pr-12"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: '#6b5c40' }}>
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
                <AlertCircle size={16} className="text-red-400 shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <button type="submit" className="btn-gold w-full flex items-center justify-center gap-2 mt-2" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  Entrando...
                </span>
              ) : 'Entrar no Sistema'}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-xs mt-8" style={{ color: '#3d2e1a' }}>
          Bertoni Barbearia © {new Date().getFullYear()} — Sistema ERP Profissional
        </p>

        {/* Hint */}
        <div className="mt-4 rounded-xl p-4 text-xs space-y-1" style={{ background: 'rgba(201,168,76,0.05)', border: '1px solid rgba(201,168,76,0.1)' }}>
          <p style={{ color: '#6b5c40' }} className="font-medium mb-2">Acessos de demonstração:</p>
          <p style={{ color: '#5a4a30' }}><span style={{ color: '#a09070' }}>Admin:</span> nathan / admin123</p>
          <p style={{ color: '#5a4a30' }}><span style={{ color: '#a09070' }}>Barbeiro:</span> BERTONI01 / 2001</p>
        </div>
      </div>
    </div>
  );
}
