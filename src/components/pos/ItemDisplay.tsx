
"use client";

import { usePos } from '@/context/PosContext';
// ItemCard is no longer used here, replaced by inline list item structure
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from '@/components/ui/button';
import { PlusCircle, Inbox, Tag, DollarSign } from 'lucide-react';

export function ItemDisplay() {
  const { items, selectedCategory, hasActiveCategorySelection, addToCart, formatCurrency } = usePos();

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
      <div className="space-y-3 p-4">
        {filteredItems.map((item) => (
          <div 
            key={item.id} 
            className="flex items-center justify-between p-4 bg-card rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex-grow min-w-0">
              <p className="font-semibold text-card-foreground truncate" title={item.name}>{item.name}</p>
              <p className="text-sm text-primary flex items-center">
                <DollarSign className="h-4 w-4 mr-1 opacity-80" />
                {formatCurrency(item.price)}
              </p>
            </div>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => addToCart(item, 1)} 
              className="ml-4 shrink-0"
              aria-label={`Add ${item.name} to cart`}
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Add
            </Button>
          </div>
        ))}
      </div>
      <ScrollBar orientation="vertical" />
    </ScrollArea>
  );
}
