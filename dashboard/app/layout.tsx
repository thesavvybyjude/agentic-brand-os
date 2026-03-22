import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { headers } from 'next/headers';

export const metadata: Metadata = {
  title: 'Command Hub — UX v2',
  description: 'Agentic Brand OS',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = headers();
  const activePath = headersList.get('x-invoke-path') || '/';

  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap" rel="stylesheet" />
      </head>
      <body>
        
        {/* NAV HEADER */}
        <nav className="nav-header">
          <div className="nav-brand">
            <div className="nav-mark">C</div>
            Command Hub
          </div>
          <div className="nav-pill">UX v2</div>
        </nav>

        {/* SIDEBAR TOC */}
        <aside className="layout-sidebar">
          <div className="sidebar-section">
            <div className="sidebar-label">Operations</div>
            <Link href="/" className={`sidebar-link ${activePath === '/' ? 'active' : ''}`}>⊟ Dashboard</Link>
            <Link href="/review" className={`sidebar-link ${activePath.startsWith('/review') ? 'active' : ''}`}>⊞ Queue</Link>
            <Link href="/engagement" className={`sidebar-link ${activePath.startsWith('/engagement') ? 'active' : ''}`}>✉ Engagement</Link>
            <Link href="/monitor" className={`sidebar-link ${activePath.startsWith('/monitor') ? 'active' : ''}`}>♡ Health</Link>
          </div>
          
          <div className="sidebar-section">
            <div className="sidebar-label">Growth & Finance</div>
            <Link href="/analytics" className={`sidebar-link ${activePath.startsWith('/analytics') ? 'active' : ''}`}>⚡ Analytics</Link>
            <Link href="/finance" className={`sidebar-link ${activePath.startsWith('/finance') ? 'active' : ''}`}>💲 Finance</Link>
            <Link href="/events" className={`sidebar-link ${activePath.startsWith('/events') ? 'active' : ''}`}>📅 Events</Link>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Configuration</div>
            <Link href="/settings" className={`sidebar-link ${activePath.startsWith('/settings') ? 'active' : ''}`}>⚙ System</Link>
          </div>
        </aside>

        {/* MAIN LAYOUT */}
        <main className="layout-main">
          {children}
        </main>

      </body>
    </html>
  );
}
