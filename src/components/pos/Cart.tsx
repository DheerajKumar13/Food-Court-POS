
"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ShoppingCart, CreditCard, Delete } from 'lucide-react';
import Link from 'next/link';
import type { CartItem } from '@/types';
import { cn } from '@/lib/utils';

const NumpadButton = ({ children, onClick, className, variant = "outline", disabled }: { children: React.ReactNode, onClick: () => void, className?: string, variant?: any, disabled?: boolean }) => (
  <Button
    variant={variant}
    className={cn("text-base h-10 w-full rounded-lg shadow-sm hover:shadow-md transition-shadow", className)}
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </Button>
);

export function Cart() {
  const {
    cart,
    removeFromCart,
    updateCartItemQuantity,
    formatCurrency,
    getActiveSaleName,
  } = usePos();

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [numpadInput, setNumpadInput] = useState<string>("");
  const [activeAction, setActiveAction] = useState<'qty' | 'discount'>('qty');
  const [entryStarted, setEntryStarted] = useState<boolean>(false);
  
  const selectedItem = useMemo(() => cart.find(i => i.id === selectedItemId) || null, [cart, selectedItemId]);

  // Sync numpad with selection
  useEffect(() => {
    if (selectedItem && activeAction === 'qty' && !entryStarted) {
      setNumpadInput(selectedItem.quantity.toString());
    } else if (!selectedItem) {
      setNumpadInput("");
      setEntryStarted(false);
    }
  }, [selectedItemId, activeAction, selectedItem, entryStarted]);

  // Handle auto-selection of last added item
  const prevCartLength = useRef(cart.length);
  useEffect(() => {
    if (cart.length > prevCartLength.current) {
      setSelectedItemId(cart[cart.length - 1].id);
      setEntryStarted(false);
    } else if (cart.length === 0) {
      setSelectedItemId(null);
    } else if (selectedItemId && !cart.find(i => i.id === selectedItemId)) {
      setSelectedItemId(cart[cart.length - 1]?.id || null);
    }
    prevCartLength.current = cart.length;
  }, [cart, selectedItemId]);

  const handleNumpadDigit = useCallback((digit: string) => {
    if (activeAction !== 'qty' || !selectedItemId) return;

    const currentVal = !entryStarted ? "" : numpadInput;
    const nextVal = currentVal + digit;
    
    if (nextVal.length > 5) return;
    
    setNumpadInput(nextVal);
    setEntryStarted(true);
    
    const num = parseFloat(nextVal);
    if (!isNaN(num)) {
      updateCartItemQuantity(selectedItemId, num);
    }
  }, [activeAction, entryStarted, numpadInput, selectedItemId, updateCartItemQuantity]);

  const handleManualQuantityChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedItemId) return;
    const value = e.target.value;
    
    // Allow empty string for clearing
    setNumpadInput(value);
    setEntryStarted(true);
    
    if (value === "") return;
    
    const num = parseFloat(value);
    if (!isNaN(num)) {
      updateCartItemQuantity(selectedItemId, num);
    }
  }, [selectedItemId, updateCartItemQuantity]);

  const handleDecrement = useCallback(() => {
    if (!selectedItemId || !selectedItem) return;
    
    const newQty = selectedItem.quantity - 1;
    updateCartItemQuantity(selectedItemId, newQty);
    
    // Update local numpad display to reflect the change
    if (newQty > 0) {
      setNumpadInput(newQty.toString());
    } else {
      setNumpadInput("");
    }
    setEntryStarted(false);
  }, [selectedItemId, selectedItem, updateCartItemQuantity]);

  const handleActionSwitch = useCallback((action: 'qty' | 'discount') => {
    setActiveAction(action);
    setEntryStarted(false);
  }, []);

  if (cart.length === 0) {
    return (
      <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col items-center justify-center text-center">
        <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-headline mb-2 text-primary">Cart Empty</h3>
        <p className="text-sm text-muted-foreground">Select an order and add items to get started.</p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col">
      <ScrollArea className="flex-grow min-h-0 mb-3 pr-2">
        <div className="space-y-2">
          {cart.map((item) => (
            <Button
              key={item.id}
              variant={selectedItemId === item.id ? "secondary" : "ghost"}
              onClick={() => { setSelectedItemId(item.id); setEntryStarted(false); }}
              className={cn(
                "w-full h-auto justify-start p-2 text-left border border-transparent",
                selectedItemId === item.id && "bg-secondary border-primary/20"
              )}
            >
              <div className="flex items-center space-x-2 w-full">
                <div className="flex-grow min-w-0">
                  <p className="font-semibold text-xs truncate">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.quantity} x {formatCurrency(item.price)}</p>
                </div>
                <p className="text-sm font-semibold shrink-0">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            </Button>
          ))}
        </div>
        <ScrollBar orientation="vertical" />
      </ScrollArea>

      <div className="flex-shrink-0">
        {selectedItem && (
          <>
            <div className="p-3 bg-primary/10 rounded-lg mb-3 flex justify-between items-center border border-primary/10">
              <h4 className="font-bold text-primary text-sm truncate max-w-[50%]">{selectedItem.name}</h4>
              <Input
                type="number"
                value={numpadInput}
                onChange={handleManualQuantityChange}
                className="h-9 w-24 text-center font-bold text-primary bg-background border-primary/30 focus-visible:ring-primary shadow-inner"
                placeholder="0"
                min="0"
              />
            </div>

            <div className="grid grid-cols-4 gap-1 mb-3">
              {["1", "2", "3"].map(d => <NumpadButton key={d} onClick={() => handleNumpadDigit(d)}>{d}</NumpadButton>)}
              <NumpadButton onClick={() => handleActionSwitch('qty')} variant={activeAction === 'qty' ? "default" : "outline"} className={activeAction === 'qty' ? "bg-primary text-primary-foreground" : ""}>Qty</NumpadButton>
              
              {["4", "5", "6"].map(d => <NumpadButton key={d} onClick={() => handleNumpadDigit(d)}>{d}</NumpadButton>)}
              <NumpadButton disabled variant="outline">%</NumpadButton>
              
              {["7", "8", "9"].map(d => <NumpadButton key={d} onClick={() => handleNumpadDigit(d)}>{d}</NumpadButton>)}
              <NumpadButton onClick={() => removeFromCart(selectedItemId)} variant="destructive">DEL</NumpadButton>
              
              <NumpadButton disabled variant="outline">+/-</NumpadButton>
              <NumpadButton onClick={() => handleNumpadDigit("0")}>0</NumpadButton>
              <NumpadButton disabled variant="outline">.</NumpadButton>
              <NumpadButton onClick={handleDecrement} variant="outline" className="text-destructive"><Delete className="h-5 w-5" /></NumpadButton>
            </div>
          </>
        )}

        <Button size="lg" className="w-full font-semibold" asChild>
          <Link href="/payment">
            <CreditCard className="mr-2 h-5 w-5" />
            Checkout ({getActiveSaleName()})
          </Link>
        </Button>
      </div>
    </div>
  );
}
