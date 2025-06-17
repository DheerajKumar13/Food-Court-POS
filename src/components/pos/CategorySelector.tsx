
"use client";

import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tag, Trash2 } from 'lucide-react'; // Added Trash2
import { Separator } from '@/components/ui/separator'; // Added Separator

export function CategorySelector() {
  const { categories, selectedCategory, setSelectedCategory, clearCart } = usePos(); // Added clearCart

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
      <Separator className="my-4" /> {/* Added Separator */}
      <Button variant="destructive" size="sm" onClick={clearCart} aria-label="Clear current sale" className="w-full mt-auto"> {/* Added Clear Sale button */}
        <Trash2 className="mr-2 h-4 w-4" />
        Clear Sale
      </Button>
    </div>
  );
}
