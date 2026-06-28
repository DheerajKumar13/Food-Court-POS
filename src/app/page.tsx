
"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { CategorySelector } from '@/components/pos/CategorySelector';
import { ItemDisplay } from '@/components/pos/ItemDisplay';
import { Cart } from '@/components/pos/Cart'; 
import { Separator } from '@/components/ui/separator';
import { SalesTabBar } from '@/components/pos/SalesTabBar'; 

export default function PosPage() {
  return (
    <div className="flex flex-col h-screen bg-background">
      <AppHeader /> {/* Fixed height: h-16 (64px) */}
      <SalesTabBar /> {/* Contains h-10 buttons, py-2. Approx height ~56px */}
      
      <main className="flex-grow w-full px-4 py-6 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-full">
          {/* Cart on the left - reduced to 3 columns to give more space to items */}
          <div className="md:col-span-3 h-full min-h-0">
            <Cart />
          </div>

          {/* CategorySelector and ItemDisplay on the right (9/12 width) */}
          <div className="md:col-span-9 flex flex-col md:flex-row gap-6 h-full overflow-hidden min-h-0">
            {/* CategorySelector now uses a larger fixed width for better visibility */}
            <div className="w-full md:w-64 flex-shrink-0 h-full min-h-0"> 
              <CategorySelector />
            </div>
            
            <Separator orientation="vertical" className="hidden md:block mx-0" />
            
            {/* ItemDisplay now takes up all remaining space */}
            <div className="flex-grow overflow-hidden min-h-0 bg-card/30 rounded-lg border shadow-inner"> 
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
