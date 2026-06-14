
'use client';

import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export function CurrentTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!time) return <div className="w-24 h-4 bg-muted animate-pulse rounded" />;

  return (
    <div className="flex items-center text-xs font-medium text-muted-foreground bg-muted/30 px-2 py-1 rounded-md border border-border/50">
      <Clock className="mr-1.5 h-3 w-3 text-primary" />
      <span suppressHydrationWarning>{time}</span>
      <span className="ml-1 text-[10px] opacity-70">IST</span>
    </div>
  );
}
