
"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ShoppingCart, CreditCard, Delete } from 'lucide-react';
import Link from 'next/link';
import type { CartItem } from '@/types';

const NumpadButton = ({ children, onClick, className, variant = "outline", disabled }: { children: React.ReactNode, onClick: () => void, className?: string, variant?: any, disabled?: boolean }) => (
  <Button
    variant={variant}
    className={`text-base h-10 w-full rounded-lg shadow-sm hover:shadow-md transition-shadow ${className}`}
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
  
  const selectedItem = cart.find(i => i.id === selectedItemId) || null;

  // Sync numpad with selection
  useEffect(() => {
    if (selectedItem && activeAction === 'qty') {
      setNumpadInput(selectedItem.quantity.toString());
      setEntryStarted(false);
    } else if (!selectedItem) {
      setNumpadInput("");
      setEntryStarted(false);
    }
  }, [selectedItemId, activeAction]);

  // Handle auto-selection of last added item
  const prevCartLength = useRef(cart.length);
  useEffect(() => {
    if (cart.length > prevCartLength.current) {
      setSelectedItemId(cart[cart.length - 1].id);
    } else if (cart.length === 0) {
      setSelectedItemId(null);
    } else if (selectedItemId && !cart.find(i => i.id === selectedItemId)) {
      setSelectedItemId(cart[cart.length - 1]?.id || null);
    }
    prevCartLength.current = cart.length;
  }, [cart, selectedItemId]);

  const handleNumpadDigit = useCallback((digit: string) => {
    if (activeAction !== 'qty' || !selectedItemId) return;

    setNumpadInput(prev => {
      const val = !entryStarted ? digit : prev + digit;
      if (val.length > 5) return prev;
      
      const num = parseFloat(val);
      if (!isNaN(num)) {
        updateCartItemQuantity(selectedItemId, num);
      }
      return val;
    });
    setEntryStarted(true);
  }, [activeAction, entryStarted, selectedItemId, updateCartItemQuantity]);

  const handleClear = useCallback(() => {
    setNumpadInput("");
    setEntryStarted(true);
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
              onClick={() => setSelectedItemId(item.id)}
              className="w-full h-auto justify-start p-2 text-left border border-transparent data-[state=selected]:border-primary/20"
              data-state={selectedItemId === item.id ? 'selected' : 'idle'}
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

      {selectedItem && (
        <>
          <div className="p-3 bg-primary/10 rounded-lg mb-3 flex justify-between items-center">
            <h4 className="font-bold text-primary text-sm truncate max-w-[70%]">{selectedItem.name}</h4>
            <span className="text-primary font-bold text-sm">{numpadInput || "0"}</span>
          </div>

          <div className="grid grid-cols-4 gap-1 mb-3">
            {["1", "2", "3"].map(d => <NumpadButton key={d} onClick={() => handleNumpadDigit(d)}>{d}</NumpadButton>)}
            <NumpadButton onClick={() => setActiveAction('qty')} variant={activeAction === 'qty' ? "default" : "outline"} className={activeAction === 'qty' ? "bg-primary text-primary-foreground" : ""}>Qty</NumpadButton>
            
            {["4", "5", "6"].map(d => <NumpadButton key={d} onClick={() => handleNumpadDigit(d)}>{d}</NumpadButton>)}
            <NumpadButton disabled variant="outline">%</NumpadButton>
            
            {["7", "8", "9"].map(d => <NumpadButton key={d} onClick={() => handleNumpadDigit(d)}>{d}</NumpadButton>)}
            <NumpadButton onClick={() => removeFromCart(selectedItemId)} variant="destructive">DEL</NumpadButton>
            
            <NumpadButton disabled variant="outline">+/-</NumpadButton>
            <NumpadButton onClick={() => handleNumpadDigit("0")}>0</NumpadButton>
            <NumpadButton disabled variant="outline">.</NumpadButton>
            <NumpadButton onClick={handleClear} variant="outline" className="text-destructive"><Delete className="h-5 w-5" /></NumpadButton>
          </div>
        </>
      )}

      <Button size="lg" className="w-full font-semibold mt-auto" asChild>
        <Link href="/payment">
          <CreditCard className="mr-2 h-5 w-5" />
          Checkout ({getActiveSaleName()})
        </Link>
      </Button>
    </div>
  );
}
