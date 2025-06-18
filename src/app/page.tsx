
"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { CategorySelector } from '@/components/pos/CategorySelector';
import { ItemDisplay } from '@/components/pos/ItemDisplay';
import { Cart } from '@/components/pos/Cart'; // Re-import Cart
import { Separator } from '@/components/ui/separator';
import { SalesTabBar } from '@/components/pos/SalesTabBar'; 

export default function PosPage() {
  return (
    <div className="flex flex-col h-screen bg-background">
      <AppHeader /> {/* Fixed height: h-16 (64px) */}
      <SalesTabBar /> {/* Contains h-10 buttons, py-2. Approx height ~56px */}
      {/* `main` will take remaining height due to flex-grow */}
      <main className="flex-grow container mx-auto px-4 py-6 overflow-hidden">
        {/* This grid should take full height of its parent `main`, respecting main's padding */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-full">
          {/* Cart on the left (4/12 width on md screens) */}
          <div className="md:col-span-4 h-full min-h-0"> {/* min-h-0 helps flex children with overflow */}
            <Cart />
          </div>

          {/* CategorySelector and ItemDisplay on the right (8/12 width) */}
          <div className="md:col-span-8 flex flex-col md:flex-row gap-6 h-full overflow-hidden min-h-0">
            {/* CategorySelector takes 1/4 of this 8-column section */}
            <div className="w-full md:w-1/4 flex-shrink-0 h-full min-h-0"> 
              <CategorySelector />
            </div>
            <Separator orientation="vertical" className="hidden md:block mx-0" />
            {/* ItemDisplay takes 3/4 of this 8-column section */}
            <div className="flex-grow overflow-y-auto custom-scrollbar min-h-0"> 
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
