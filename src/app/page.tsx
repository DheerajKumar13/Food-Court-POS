
"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { CategorySelector } from '@/components/pos/CategorySelector';
import { ItemDisplay } from '@/components/pos/ItemDisplay';
// Cart import removed
import { Separator } from '@/components/ui/separator';
import { SalesTabBar } from '@/components/pos/SalesTabBar'; 

export default function PosPage() {
  return (
    <div className="flex flex-col h-screen bg-background">
      <AppHeader />
      <SalesTabBar /> 
      <main className="flex-grow container mx-auto px-4 py-6 overflow-hidden">
        {/* Grid layout adjusted to a single main content area */}
        <div className="grid grid-cols-1 gap-6 h-[calc(100vh-160px)]"> 
          {/* The div that previously held the cart is removed */}
          {/* The CategorySelector and ItemDisplay section now takes the full available space */}
          <div className="flex flex-col md:flex-row gap-6 h-full overflow-hidden">
            <div className="w-full md:w-1/4 flex-shrink-0 h-full">
              <CategorySelector />
            </div>
            <Separator orientation="vertical" className="hidden md:block mx-0" />
            <div className="flex-grow overflow-y-auto custom-scrollbar">
              <ItemDisplay />
            </div>
          </div>
        </div>
      </main>
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: hsl(var(--muted-foreground) / 0.3);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: hsl(var(--muted-foreground) / 0.5);
        }
      `}</style>
    </div>
  );
}
