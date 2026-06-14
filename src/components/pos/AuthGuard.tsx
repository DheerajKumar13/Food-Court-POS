"use client";

import { usePos } from '@/context/PosContext';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = usePos();
  const pathname = usePathname();
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      if (!isAuthenticated && pathname !== '/login') {
        router.replace('/login');
      } else if (isAuthenticated && pathname === '/login') {
        router.replace('/');
      }
    }
  }, [isAuthenticated, pathname, router, isMounted]);

  // Prevent hydration mismatch by not rendering anything until mounted
  if (!isMounted) return null;

  // Prevent flicker during redirect
  if (!isAuthenticated && pathname !== '/login') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="animate-pulse text-primary font-bold">Redirecting to Login...</p>
      </div>
    );
  }

  return <>{children}</>;
}
