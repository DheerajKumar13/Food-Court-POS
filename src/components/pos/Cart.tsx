
"use client";

import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Trash2, ShoppingCart, DollarSign, CreditCard } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export function Cart() {
  const { cart, removeFromCart, updateCartItemQuantity, formatCurrency } = usePos();

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col items-center justify-center text-center">
        <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-headline mb-2 text-primary">Your Cart is Empty</h3>
        <p className="text-sm text-muted-foreground">Add items from the list to get started.</p>
      </div>
    );
  }
  
  const getImageHint = (itemName: string) => {
    if (itemName.toLowerCase().includes('laptop')) return 'laptop computer';
    if (itemName.toLowerCase().includes('phone')) return 'smartphone device';
    // Add more hints as needed
    return 'product item';
  }

  return (
    <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col">
      <h3 className="text-xl font-headline mb-4 text-primary flex items-center">
        <ShoppingCart className="mr-2 h-6 w-6" />
        Current Sale
      </h3>
      <ScrollArea className="flex-grow mb-4 pr-2">
        <ul className="space-y-3">
          {cart.map((item) => (
            <li key={item.id} className="flex items-center space-x-3 p-3 bg-muted/20 rounded-md shadow-sm hover:shadow-md transition-shadow duration-200 animate-slide-in" style={{animationDelay: `${cart.indexOf(item) * 0.05}s`}}>
              {item.imageUrl && (
                <div className="relative w-16 h-16 rounded overflow-hidden shrink-0">
                  <Image 
                    src={item.imageUrl} 
                    alt={item.name} 
                    fill
                    sizes="64px" 
                    className="object-cover"
                    data-ai-hint={getImageHint(item.name)}
                  />
                </div>
              )}
              <div className="flex-grow">
                <p className="font-semibold text-sm truncate" title={item.name}>{item.name}</p>
                <p className="text-xs text-muted-foreground">{formatCurrency(item.price)} each</p>
              </div>
              <Input
                type="number"
                inputMode="numeric" 
                aria-label={`Quantity for ${item.name}`}
                value={item.quantity}
                onChange={(e) => updateCartItemQuantity(item.id, parseInt(e.target.value))}
                min="0"
                className="w-16 h-8 text-sm text-center"
              />
              <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id)} aria-label={`Remove ${item.name} from cart`}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </li>
          ))}
        </ul>
        <ScrollBar orientation="vertical" />
      </ScrollArea>
      <div className="border-t pt-4">
        <div className="flex justify-between items-center mb-3">
          <p className="text-lg font-semibold">Total:</p>
          <p className="text-2xl font-bold text-primary flex items-center">
            <DollarSign className="h-6 w-6 mr-1" />
            {formatCurrency(totalAmount)}
          </p>
        </div>
        <Button size="lg" className="w-full font-semibold" asChild>
          <Link href="/payment">
            <CreditCard className="mr-2 h-5 w-5" />
            Proceed to Payment
          </Link>
        </Button>
      </div>
    </div>
  );
}

