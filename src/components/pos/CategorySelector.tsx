"use client";

import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tag } from 'lucide-react';

export function CategorySelector() {
  const { categories, selectedCategory, setSelectedCategory } = usePos();

  return (
    <div className="p-4 bg-card rounded-lg shadow">
      <h3 className="text-lg font-headline mb-3 text-primary">Categories</h3>
      <ScrollArea className="h-[calc(100vh-280px)] pr-3"> {/* Adjusted height for better fit */}
        <div className="flex flex-col space-y-2">
          <Button
            variant={selectedCategory === null ? 'default' : 'ghost'}
            onClick={() => setSelectedCategory(null)}
            className="w-full justify-start text-left"
            aria-pressed={selectedCategory === null}
          >
            <Tag className="mr-2 h-4 w-4" />
            All Items
          </Button>
          {categories.map((category) => {
            const IconComponent = category.icon || Tag;
            return (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'ghost'}
                onClick={() => setSelectedCategory(category.id)}
                className="w-full justify-start text-left"
                aria-pressed={selectedCategory === category.id}
              >
                <IconComponent className="mr-2 h-4 w-4" />
                {category.name}
              </Button>
            );
          })}
        </div>
        <ScrollBar orientation="vertical" />
      </ScrollArea>
    </div>
  );
}
