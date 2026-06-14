
"use client";

import { usePos } from '@/context/PosContext';
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from '@/components/ui/button';
import { PlusCircle, Inbox, Tag, ImageIcon } from 'lucide-react';
import Image from 'next/image';

export function ItemDisplay() {
  const { items, selectedCategory, hasActiveCategorySelection, addToCart, formatCurrency } = usePos();

  if (!hasActiveCategorySelection) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4">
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
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4">
        <Inbox className="h-16 w-16 mb-4" />
        <p className="text-lg font-semibold">No items found in this category.</p>
        <p>Try selecting a different category or adding new items to this one.</p>
      </div>
    );
  }

  const getImageHint = (itemName: string) => {
    if (itemName.toLowerCase().includes('laptop')) return 'laptop computer';
    if (itemName.toLowerCase().includes('phone')) return 'smartphone device';
    if (itemName.toLowerCase().includes('mouse')) return 'computer mouse';
    if (itemName.toLowerCase().includes('shirt')) return 'tshirt apparel';
    if (itemName.toLowerCase().includes('shoes')) return 'shoes footwear';
    if (itemName.toLowerCase().includes('coffee')) return 'coffee cup';
    if (itemName.toLowerCase().includes('pizza')) return 'pizza food';
    if (itemName.toLowerCase().includes('book') || itemName.toLowerCase().includes('novel')) return 'book pages';
    return 'product item';
  }

  return (
    <ScrollArea className="h-full p-1">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
        {filteredItems.map((item) => (
          <div 
            key={item.id} 
            className="flex flex-col p-3 bg-card rounded-lg shadow-sm hover:shadow-md transition-shadow group border border-transparent hover:border-primary/20"
          >
            <div className="flex items-center space-x-3 mb-3 min-w-0">
              <div className="h-10 w-10 rounded-md bg-muted overflow-hidden relative flex-shrink-0 border">
                {item.imageUrl ? (
                  <Image 
                    src={item.imageUrl} 
                    alt={item.name} 
                    fill 
                    className="object-cover"
                    data-ai-hint={getImageHint(item.name)}
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground/40">
                    <ImageIcon className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="flex-grow min-w-0">
                <p className="font-semibold text-xs text-card-foreground truncate" title={item.name}>{item.name}</p>
                <p className="text-xs text-primary font-bold">
                  {formatCurrency(item.price)}
                </p>
              </div>
            </div>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => addToCart(item, 1)} 
              className="w-full h-8 text-[10px] sm:text-xs hover:bg-primary hover:text-primary-foreground transition-colors"
              aria-label={`Add ${item.name} to cart`}
            >
              <PlusCircle className="h-3 w-3 mr-1.5" />
              Add
            </Button>
          </div>
        ))}
      </div>
      <ScrollBar orientation="vertical" />
    </ScrollArea>
  );
}
