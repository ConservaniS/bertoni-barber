import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bertoni Barbearia — ERP',
  description: 'Sistema de gestão profissional — Bertoni Barbearia',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
