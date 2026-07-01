'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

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
    const ok = await login(username, password);
    if (!ok) setError('Utilizador ou senha incorretos.');
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 60% 50%, #1a0f05 0%, #080706 100%)' }}>

      {/* ── Background watermark logo ── */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
        {/* Large radial glow */}
        <div className="absolute w-[600px] h-[600px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #c9a84c 0%, transparent 70%)' }} />

        {/* SVG decorative composition */}
        <svg viewBox="0 0 400 400" className="w-[500px] h-[500px] opacity-[0.07]"
          style={{ position: 'absolute' }}>
          {/* Outer ring */}
          <circle cx="200" cy="200" r="185" fill="none" stroke="#c9a84c" strokeWidth="1.5" />
          <circle cx="200" cy="200" r="170" fill="none" stroke="#c9a84c" strokeWidth="0.5" />

          {/* BERTONI main text */}
          <text x="200" y="185" textAnchor="middle" fontFamily="Georgia, serif"
            fontSize="52" fontWeight="bold" fill="#c9a84c" letterSpacing="8">
            BERTONI
          </text>

          {/* Horizontal divider lines */}
          <line x1="60" y1="198" x2="155" y2="198" stroke="#c9a84c" strokeWidth="0.8" />
          <line x1="245" y1="198" x2="340" y2="198" stroke="#c9a84c" strokeWidth="0.8" />

          {/* Scissors icon at center of divider */}
          <g transform="translate(188, 188) scale(0.7)">
            <circle cx="17" cy="17" r="16" fill="none" stroke="#c9a84c" strokeWidth="1.2" />
            {/* Simplified scissors */}
            <path d="M8 8 Q17 17 8 26 M26 8 Q17 17 26 26 M14 17 L20 17" fill="none"
              stroke="#c9a84c" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* BARBEARIA subtitle */}
          <text x="200" y="222" textAnchor="middle" fontFamily="Georgia, serif"
            fontSize="13" fill="#c9a84c" letterSpacing="12">
            BARBEARIA
          </text>

          {/* Founding year */}
          <text x="200" y="250" textAnchor="middle" fontFamily="Georgia, serif"
            fontSize="11" fill="#c9a84c" letterSpacing="4">
            EST. 1998
          </text>

          {/* Corner ornaments */}
          <text x="80"  y="310" textAnchor="middle" fontFamily="serif" fontSize="30" fill="#c9a84c" opacity="0.5">✦</text>
          <text x="320" y="310" textAnchor="middle" fontFamily="serif" fontSize="30" fill="#c9a84c" opacity="0.5">✦</text>
          <text x="80"  y="105" textAnchor="middle" fontFamily="serif" fontSize="30" fill="#c9a84c" opacity="0.5">✦</text>
          <text x="320" y="105" textAnchor="middle" fontFamily="serif" fontSize="30" fill="#c9a84c" opacity="0.5">✦</text>
        </svg>

        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(201,168,76,1) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }} />
      </div>

      {/* ── Login card (semi-transparent) ── */}
      <div className="relative w-full max-w-md px-6 z-10">
        {/* Tagline above card */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, transparent, #c9a84c)' }} />
            <span className="text-xs tracking-[0.4em] uppercase" style={{ color: '#a09070' }}>Sistema ERP</span>
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, #c9a84c, transparent)' }} />
          </div>
          <h1 className="font-serif text-5xl font-bold" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif', letterSpacing: '0.1em' }}>
            BERTONI
          </h1>
          <p className="text-xs tracking-[0.5em] uppercase mt-1" style={{ color: '#6b5c40' }}>Barbearia · Desde 1998</p>
        </div>

        {/* Glass card */}
        <div className="rounded-2xl p-8"
          style={{
            background: 'rgba(20, 17, 12, 0.82)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(201,168,76,0.25)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(201,168,76,0.1)',
          }}>
          <h2 className="text-lg font-semibold mb-1" style={{ color: '#f5f0e8' }}>Bem-vindo de volta</h2>
          <p className="text-sm mb-7" style={{ color: '#6b5c40' }}>Faça login para aceder ao sistema</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium mb-2 tracking-wide uppercase" style={{ color: '#a09070' }}>
                Utilizador
              </label>
              <input
                className="input-dark"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Digite o seu utilizador"
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-2 tracking-wide uppercase" style={{ color: '#a09070' }}>
                Senha
              </label>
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
              <div className="flex items-center gap-2 p-3 rounded-lg"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
                <AlertCircle size={16} className="text-red-400 shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <button type="submit" className="btn-gold w-full flex items-center justify-center gap-2 mt-2" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  A entrar...
                </span>
              ) : 'Entrar no Sistema'}
            </button>
          </form>
        </div>

        {/* Demo credentials */}
        <div className="mt-4 rounded-xl p-4 text-xs space-y-1"
          style={{ background: 'rgba(201,168,76,0.04)', border: '1px solid rgba(201,168,76,0.1)' }}>
          <p style={{ color: '#6b5c40' }} className="font-medium mb-2">Acessos de demonstração:</p>
          <p style={{ color: '#5a4a30' }}><span style={{ color: '#a09070' }}>Admin:</span> nathan / admin123</p>
          <p style={{ color: '#5a4a30' }}><span style={{ color: '#a09070' }}>Barbeiro:</span> BERTONI01 / 2001</p>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: '#2a1f0f' }}>
          Bertoni Barbearia © {new Date().getFullYear()} — Sistema ERP Profissional
        </p>
      </div>
    </div>
  );
}
