
"use client";

import { usePos } from '@/context/PosContext';
import { ItemCard } from './ItemCard';
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Inbox, Tag } from 'lucide-react'; // Added Tag icon

export function ItemDisplay() {
  const { items, selectedCategory, hasActiveCategorySelection } = usePos();

  if (!hasActiveCategorySelection) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] text-muted-foreground p-4">
        <Tag className="h-16 w-16 mb-4 text-primary" />
        <p className="text-lg font-semibold">Select a Category</p>
        <p>Choose a category from the left to see available products.</p>
      </div>
    );
  }

  const filteredItems = selectedCategory
    ? items.filter((item) => item.category === selectedCategory)
    : items;

  if (filteredItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] text-muted-foreground p-4">
        <Inbox className="h-16 w-16 mb-4" />
        <p className="text-lg font-semibold">No items found in this category.</p>
        <p>Try selecting a different category or adding new items to this one.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-150px)] p-1"> {/* Adjusted height for header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
        {filteredItems.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
      <ScrollBar orientation="vertical" />
    </ScrollArea>
  );
}
