import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../lib/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-50 flex items-center justify-between gap-3 rounded-2xl bg-amber-600 px-4 py-3 text-xs font-bold text-white shadow-2xl border border-amber-400/50 backdrop-blur-md animate-fade-in max-w-sm">
      <div className="flex items-center gap-2.5">
        <WifiOff size={16} className="shrink-0 animate-pulse" />
        <div>
          <div>Modo Offline</div>
          <div className="text-[11px] font-normal text-amber-100">Sem conexão à internet. Operando com dados em cache.</div>
        </div>
      </div>
    </div>
  );
};
