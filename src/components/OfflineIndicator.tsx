import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full bg-holiday-amber text-on-holiday-amber px-3.5 py-1.5 font-label text-label-md shadow-lg">
      <span className="h-2 w-2 rounded-full bg-on-holiday-amber animate-pulse" />
      <span>Offline Mode — Cached data is being used.</span>
    </div>
  );
};
