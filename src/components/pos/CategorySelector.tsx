
"use client";

import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
// import { Tag, Trash2 } from 'lucide-react'; // Tag is no longer needed here
import { Trash2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export function CategorySelector() {
  const { categories, selectedCategory, setSelectedCategory, clearCart, getActiveSaleName } = usePos();

  return (
    <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col"> {/* Made flex-col and h-full */}
      <h3 className="text-lg font-headline mb-3 text-primary">Categories</h3>
      <ScrollArea className="flex-grow pr-3"> {/* Made flex-grow */}
        <div className="flex flex-col space-y-2">
          <Button
            variant={selectedCategory === null ? 'default' : 'ghost'}
            onClick={() => setSelectedCategory(null)}
            className="w-full justify-start text-left"
            aria-pressed={selectedCategory === null}
          >
            {/* Tag icon removed */}
            All Items
          </Button>
          {categories.map((category) => {
            // IconComponent logic removed
            return (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'ghost'}
                onClick={() => setSelectedCategory(category.id)}
                className="w-full justify-start text-left"
                aria-pressed={selectedCategory === category.id}
              >
                {/* IconComponent removed */}
                {category.name}
              </Button>
            );
          })}
        </div>
        <ScrollBar orientation="vertical" />
      </ScrollArea>
      <Separator className="my-4" />
      <Button
        variant="destructive"
        size="sm"
        onClick={clearCart}
        aria-label={`Clear items from ${getActiveSaleName()}`}
        className="w-full mt-auto"
      >
        <Trash2 className="mr-2 h-4 w-4" />
        Clear Sale ({getActiveSaleName()})
      </Button>
    </div>
  );
}
