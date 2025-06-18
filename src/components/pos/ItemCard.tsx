
"use client";

import type { Item } from '@/types';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { PlusCircle, DollarSign } from 'lucide-react';
import { usePos } from '@/context/PosContext';

interface ItemCardProps {
  item: Item;
}

export function ItemCard({ item }: ItemCardProps) {
  const [quantity, setQuantity] = useState(1);
  const { addToCart, formatCurrency } = usePos();

  const handleAddToCart = () => {
    if (quantity > 0) {
      addToCart(item, quantity);
      setQuantity(1); // Reset quantity after adding
    }
  };
  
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
    <Card className="flex flex-col overflow-hidden transform transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <CardHeader className="p-4">
        <CardTitle className="text-md font-headline truncate" title={item.name}>{item.name}</CardTitle>
        {item.itemCode && <CardDescription className="font-code text-xs text-muted-foreground">Code: {item.itemCode}</CardDescription>}
      </CardHeader>
      {item.imageUrl && (
        <div className="aspect-video w-full overflow-hidden relative">
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            data-ai-hint={getImageHint(item.name)}
          />
        </div>
      )}
      <CardContent className="p-4 flex-grow">
        <p className="text-sm text-muted-foreground h-10 overflow-hidden">{item.description}</p>
        <p className="text-lg font-semibold text-primary mt-2 flex items-center">
          <DollarSign className="h-5 w-5 mr-1" />
          {formatCurrency(item.price)}
        </p>
      </CardContent>
      <CardFooter className="p-4 bg-muted/30">
        <div className="flex items-center space-x-2 w-full">
          <Input
            type="number"
            inputMode="numeric"
            aria-label={`Quantity for ${item.name}`}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            min="1"
            className="w-16 h-9 text-center"
          />
          <Button onClick={handleAddToCart} size="sm" className="flex-grow" aria-label={`Add ${item.name} to cart`}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

