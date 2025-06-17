"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { CategorySelector } from '@/components/pos/CategorySelector';
import { ItemDisplay } from '@/components/pos/ItemDisplay';
import { Cart } from '@/components/pos/Cart';
import { SalesRecommendations } from '@/components/pos/SalesRecommendations';
import { Separator } from '@/components/ui/separator';

export default function PosPage() {
  return (
    <div className="flex flex-col h-screen bg-background">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-6 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-100px)]"> {/* Adjusted height for header */}
          {/* Left Column: Cart and AI Recommendations */}
          <div className="lg:col-span-1 flex flex-col space-y-6 h-full overflow-y-auto pr-2 pb-4 custom-scrollbar">
             <div className="flex-shrink-0 h-[60%] min-h-[300px]"> {/* Cart takes up more space */}
                <Cart />
             </div>
             <div className="flex-shrink-0">
                <SalesRecommendations />
             </div>
          </div>

          {/* Right Column: Categories and Items */}
          <div className="lg:col-span-2 flex flex-col md:flex-row gap-6 h-full overflow-hidden">
            <div className="w-full md:w-1/4 flex-shrink-0">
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
