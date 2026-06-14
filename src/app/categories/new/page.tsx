
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RedirectToInventory() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/inventory');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-muted-foreground animate-pulse text-lg">Redirecting to Inventory Hub...</p>
    </div>
  );
}
