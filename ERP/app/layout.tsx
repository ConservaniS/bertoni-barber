import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bertoni Barbearia — ERP',
  description: 'Sistema de gestão profissional — Bertoni Barbearia',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        {/* Restore theme before first paint to avoid flash */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('erp-theme');if(t&&t!=='dark')document.documentElement.setAttribute('data-theme',t);}catch(e){}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
