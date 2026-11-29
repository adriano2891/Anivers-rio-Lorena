import React, { useState, useEffect } from 'react';
import { PublicInvitation } from './components/PublicInvitation';
import { AdminDashboard } from './components/AdminDashboard';
import { GuestCheckIn } from './components/GuestCheckIn';
import { MarketingScriptView } from './components/MarketingScriptView';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<'admin' | 'public' | 'checkin' | 'roteiro'>('public');
  const [invitationCode, setInvitationCode] = useState<string>('geral');
  const [ticketCodeParam, setTicketCodeParam] = useState<string | null>(null);

  // Parse path and hash on load
  useEffect(() => {
    const parseUrl = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      const searchParams = new URLSearchParams(window.location.search);

      const codeFromParam = searchParams.get('c') || searchParams.get('code');
      const ticketFromParam = searchParams.get('ticket') || searchParams.get('t') || searchParams.get('checkInCode');
      const isAdminQuery =
        searchParams.get('admin') === 'true' ||
        searchParams.has('admin') ||
        searchParams.get('painel') === 'true' ||
        searchParams.has('painel') ||
        searchParams.has('dashboard');

      const isMarketingRoute =
        path.startsWith('/roteiro') ||
        path.startsWith('/script') ||
        path.startsWith('/marketing') ||
        path.startsWith('/pdf') ||
        hash === '#roteiro' ||
        hash === '#marketing' ||
        hash === '#pdf';

      // Standalone mode detection: when launched from the home screen as PWA
      const isStandalonePWA =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
        document.referrer.includes('android-app://');

      const isCheckInRoute =
        path.startsWith('/checkin') ||
        path.startsWith('/check-in') ||
        hash === '#checkin' ||
        hash === '#check-in' ||
        searchParams.get('checkin') === 'true' ||
        searchParams.has('ticket') ||
        (isStandalonePWA && !isAdminQuery && !codeFromParam && !isMarketingRoute);

      // Check path /convite/CODE or /c/CODE
      const conviteMatch = path.match(/^\/(?:convite|c)\/([A-Za-z0-9_-]+)/i);
      const hashMatch = hash.match(/^#(?:convite|c)\/([A-Za-z0-9_-]+)/i);

      if (isMarketingRoute) {
        setCurrentRoute('roteiro');
      } else if (isCheckInRoute) {
        setCurrentRoute('checkin');
        if (ticketFromParam) {
          setTicketCodeParam(ticketFromParam);
        }
      } else if (isAdminQuery || path.startsWith('/admin') || path.startsWith('/painel') || hash === '#admin' || hash === '#painel') {
        setCurrentRoute('admin');
      } else if (conviteMatch && conviteMatch[1]) {
        setCurrentRoute('public');
        setInvitationCode(conviteMatch[1]);
      } else if (hashMatch && hashMatch[1]) {
        setCurrentRoute('public');
        setInvitationCode(hashMatch[1]);
      } else if (codeFromParam) {
        setCurrentRoute('public');
        setInvitationCode(codeFromParam);
      } else if (path === '/convite' || path === '/convite/' || path === '/' || hash === '#convite') {
        setCurrentRoute('public');
        setInvitationCode('geral');
      } else {
        setCurrentRoute('public');
        setInvitationCode('geral');
      }
    };

    parseUrl();
    window.addEventListener('popstate', parseUrl);
    window.addEventListener('hashchange', parseUrl);

    return () => {
      window.removeEventListener('popstate', parseUrl);
      window.removeEventListener('hashchange', parseUrl);
    };
  }, []);

  const navigateToPublic = (code: string) => {
    const cleanCode = code || 'geral';
    setInvitationCode(cleanCode);
    setCurrentRoute('public');
    window.history.pushState({}, '', `/convite/${cleanCode}`);
  };

  const navigateToAdmin = () => {
    setCurrentRoute('admin');
    window.history.pushState({}, '', '/admin');
  };

  const navigateToMarketing = () => {
    setCurrentRoute('roteiro');
    window.history.pushState({}, '', '/roteiro');
  };

  const navigateToCheckIn = (ticket?: string) => {
    setCurrentRoute('checkin');
    if (ticket) {
      setTicketCodeParam(ticket);
      window.history.pushState({}, '', `/checkin?ticket=${ticket}`);
    } else {
      window.history.pushState({}, '', '/checkin');
    }
  };

  return (
    <div className="min-h-screen bg-ativa-gradient font-sans antialiased text-slate-800 flex flex-col">
      {/* Main App View */}
      <div className="flex-1 flex flex-col">
        {currentRoute === 'public' ? (
          <PublicInvitation
            code={invitationCode}
            onNavigateToAdmin={navigateToAdmin}
            onBackToAdmin={navigateToAdmin}
            onSelectCode={(c) => navigateToPublic(c)}
          />
        ) : currentRoute === 'checkin' ? (
          <GuestCheckIn
            initialTicketCode={ticketCodeParam}
            onBackToAdmin={navigateToAdmin}
            onBackToInvitation={() => navigateToPublic('geral')}
          />
        ) : currentRoute === 'roteiro' ? (
          <MarketingScriptView
            onBackToApp={() => navigateToPublic('geral')}
            onNavigateToAdmin={navigateToAdmin}
            onNavigateToCheckIn={() => navigateToCheckIn()}
          />
        ) : (
          <AdminDashboard
            onOpenPublicInvitation={(code) => navigateToPublic(code)}
            onNavigateToCheckIn={() => navigateToCheckIn()}
            onNavigateToMarketing={navigateToMarketing}
          />
        )}
      </div>

      {/* Offline Connectivity Notification Banner */}
      <OfflineIndicator />
    </div>
  );
}
