
"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { CategorySelector } from '@/components/pos/CategorySelector';
import { ItemDisplay } from '@/components/pos/ItemDisplay';
import { Cart } from '@/components/pos/Cart';
import { Separator } from '@/components/ui/separator';
import { SalesTabBar } from '@/components/pos/SalesTabBar'; // New Import

export default function PosPage() {
  return (
    <div className="flex flex-col h-screen bg-background">
      <AppHeader />
      <SalesTabBar /> {/* Sales Tab Bar added here */}
      <main className="flex-grow container mx-auto px-4 py-6 overflow-hidden">
        {/* Adjusted height calculation to account for AppHeader and SalesTabBar (approx. 64px + 48px) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-100px-48px)]"> 
          <div className="lg:col-span-1 flex flex-col h-full pr-2 pb-4"> {/* MODIFIED: Removed overflow-y-auto and custom-scrollbar */}
             <div className="flex-grow">
                <Cart />
             </div>
          </div>
          <div className="lg:col-span-2 flex flex-col md:flex-row gap-6 h-full overflow-hidden">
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
