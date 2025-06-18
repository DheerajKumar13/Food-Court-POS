
"use client";

import { useState, useEffect } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ShoppingCart, DollarSign, CreditCard, Trash2 } from 'lucide-react'; // Changed Delete to Trash2 for DEL button
import Image from 'next/image';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import type { CartItem } from '@/types';

const NumpadButton = ({ children, onClick, className, variant = "outline", disabled }: { children: React.ReactNode, onClick: () => void, className?: string, variant?: "default" | "secondary" | "outline" | "ghost" | "link" | "destructive" | null | undefined, disabled?: boolean }) => (
  <Button
    variant={variant}
    className={`text-lg h-12 w-full rounded-lg shadow-sm hover:shadow-md transition-shadow ${className}`}
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </Button>
);

export function Cart() {
  const { cart, removeFromCart, updateCartItemQuantity, formatCurrency } = usePos();
  const [selectedCartItem, setSelectedCartItem] = useState<CartItem | null>(null);
  const [numpadInput, setNumpadInput] = useState<string>("");
  const [activeNumpadAction, setActiveNumpadAction] = useState<'qty' | 'price' | 'discount'>('qty');
  const [hasUserTyped, setHasUserTyped] = useState(false);


  useEffect(() => {
    if (selectedCartItem) {
      const itemInCart = cart.find(i => i.id === selectedCartItem.id);
      if (itemInCart) {
        if (itemInCart.quantity !== selectedCartItem.quantity || itemInCart.price !== selectedCartItem.price) {
          setSelectedCartItem(itemInCart);
        }
        if (activeNumpadAction === 'qty' && !hasUserTyped) {
          if (numpadInput !== itemInCart.quantity.toString()) {
            setNumpadInput(itemInCart.quantity.toString());
          }
        }
      } else {
        setSelectedCartItem(null);
         if (numpadInput !== "") setNumpadInput("");
        if (hasUserTyped) setHasUserTyped(false);
      }
    } else {
      if (cart.length > 0) {
          const lastItem = cart[cart.length - 1];
          setSelectedCartItem(lastItem);
          if (activeNumpadAction === 'qty') {
              setNumpadInput(lastItem.quantity.toString());
          } else {
              if (numpadInput !== "") setNumpadInput("");
          }
          if (hasUserTyped) setHasUserTyped(false);
      } else {
          if (numpadInput !== "") setNumpadInput("");
          if (hasUserTyped) setHasUserTyped(false);
      }
    }
  }, [cart, selectedCartItem?.id, activeNumpadAction]);


  useEffect(() => {
    if (!selectedCartItem || activeNumpadAction !== 'qty') {
      return; 
    }
  
    // If input is empty and user was actively typing/deleting, it means intent to remove or set to 0.
    if (numpadInput === "" && hasUserTyped) {
      removeFromCart(selectedCartItem.id);
      // After removing, reset hasUserTyped as the action is complete for this input sequence.
      // No, keep hasUserTyped as is, next item selection will reset it.
      return;
    }
  
    const newQuantity = parseFloat(numpadInput);
  
    if (!isNaN(newQuantity)) {
      if (newQuantity <= 0) {
        // Remove if quantity is 0 or less, AND (user has typed OR input is "0")
        if (hasUserTyped || numpadInput === "0") {
          removeFromCart(selectedCartItem.id);
        }
      } else {
        // Update if quantity is different OR user has typed (to allow re-typing same number with effect)
        if (newQuantity !== selectedCartItem.quantity || hasUserTyped) {
           updateCartItemQuantity(selectedCartItem.id, newQuantity);
        }
      }
    }
    // If numpadInput is "" and !hasUserTyped, (e.g. after backspace from prefill, or item selection change),
    // this effect does nothing, allowing user to type new quantity.
    // If numpadInput is not a valid number (e.g. just "."), do nothing.
  }, [numpadInput, selectedCartItem, activeNumpadAction, hasUserTyped, updateCartItemQuantity, removeFromCart]);


  const handleItemSelect = (item: CartItem) => {
    setSelectedCartItem(item);
    if (activeNumpadAction === 'qty') {
      setNumpadInput(item.quantity.toString()); 
    } else { 
      setNumpadInput(""); 
    }
    setHasUserTyped(false); 
  };

  const handleNumpadDigit = (digit: string) => {
    if (activeNumpadAction === 'qty') {
      if (digit === '.' && activeNumpadAction === 'qty') return; 

      setNumpadInput(prevNumpadInput => {
        if (!hasUserTyped && prevNumpadInput !== "") {
          return digit; 
        } else {
          if (prevNumpadInput === "0" && digit !== ".") return digit;
          if (prevNumpadInput.length >= 5 && activeNumpadAction === 'qty') return prevNumpadInput;
          return prevNumpadInput + digit;
        }
      });
      setHasUserTyped(true); 
    }
    // Logic for price/discount would go here if re-enabled
  };
  
  const handleNumpadBackspace = () => {
    setNumpadInput(""); // Clear the entire input
    setHasUserTyped(false); // Reset flag, next digit will start a new number
  };

  const handleNumpadAction = (action: 'qty' | 'price' | 'discount') => {
    setActiveNumpadAction(action);
    if (selectedCartItem) {
      if (action === 'qty') {
        setNumpadInput(selectedCartItem.quantity.toString());
      } else { 
        setNumpadInput(""); 
      }
    } else {
      setNumpadInput("");
    }
    setHasUserTyped(false);
  };

  const handleDeleteSelectedItem = () => {
    if (selectedCartItem) {
      removeFromCart(selectedCartItem.id);
      // selectedCartItem will be cleared by the useEffect reacting to cart changes
    }
  };
  
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxes = 0; 

  if (cart.length === 0 && !selectedCartItem) {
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
    return 'product item';
  }

  return (
    <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col">
      <h3 className="text-xl font-headline text-primary flex items-center mb-2">
        <ShoppingCart className="mr-2 h-6 w-6" />
        Current Sale
      </h3>
      
      <ScrollArea className="max-h-48 mb-3 pr-2">
        <ul className="space-y-2">
          {cart.map((item) => (
            <li key={item.id}>
              <Button
                variant={selectedCartItem?.id === item.id ? "secondary" : "ghost"}
                onClick={() => handleItemSelect(item)}
                className="w-full h-auto justify-start p-2 text-left"
              >
                <div className="flex items-center space-x-2 w-full">
                  {item.imageUrl && (
                    <div className="relative w-10 h-10 rounded overflow-hidden shrink-0">
                      <Image 
                        src={item.imageUrl} 
                        alt={item.name} 
                        fill
                        sizes="40px" 
                        className="object-cover"
                        data-ai-hint={getImageHint(item.name)}
                      />
                    </div>
                  )}
                  <div className="flex-grow min-w-0">
                    <p className="font-semibold text-xs truncate" title={item.name}>{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.quantity} x {formatCurrency(item.price)}</p>
                  </div>
                  <p className="text-sm font-semibold shrink-0">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              </Button>
            </li>
          ))}
        </ul>
        <ScrollBar orientation="vertical" />
      </ScrollArea>

      {selectedCartItem && (
        <div className="p-3 bg-primary/10 rounded-lg mb-3">
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-primary text-sm truncate" title={selectedCartItem.name}>{selectedCartItem.name}</h4>
          </div>
        </div>
      )}
      
      <Separator className="my-2" />

      <div className="space-y-1 text-sm mb-3">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal:</span>
          <span>{formatCurrency(totalAmount)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Taxes:</span>
          <span>{formatCurrency(taxes)}</span>
        </div>
        <Separator className="my-1" />
        <div className="flex justify-between items-center text-lg font-semibold">
          <span>Total:</span>
          <span className="text-primary flex items-center">
            <DollarSign className="h-5 w-5 mr-1" />
            {formatCurrency(totalAmount + taxes)}
          </span>
        </div>
      </div>
      
      {selectedCartItem && (
        <div className="grid grid-cols-4 gap-1.5 mb-3">
          <NumpadButton onClick={() => handleNumpadDigit("1")}>1</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("2")}>2</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("3")}>3</NumpadButton>
          <NumpadButton 
            onClick={() => handleNumpadAction('qty')} 
            variant={activeNumpadAction === 'qty' ? "default" : "outline"} 
            className={activeNumpadAction === 'qty' ? "bg-primary text-primary-foreground" : ""}
          >
            Qty
          </NumpadButton>

          <NumpadButton onClick={() => handleNumpadDigit("4")}>4</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("5")}>5</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("6")}>6</NumpadButton>
          <NumpadButton 
            onClick={() => handleNumpadAction('discount')} 
            variant={activeNumpadAction === 'discount' ? "default" : "outline"}
            className={activeNumpadAction === 'discount' ? "bg-primary text-primary-foreground" : ""}
            disabled // Disabled as per request
          >
            %
          </NumpadButton>

          <NumpadButton onClick={() => handleNumpadDigit("7")}>7</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("8")}>8</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("9")}>9</NumpadButton>
          <NumpadButton 
            onClick={handleDeleteSelectedItem} // Changed to delete item
            variant="destructive" // Changed variant
            className="bg-destructive/80 hover:bg-destructive" // Adjusted classes
          >
            DEL
          </NumpadButton>
          
          <NumpadButton onClick={() => { setNumpadInput(""); setHasUserTyped(true); }} className="bg-muted/50 hover:bg-muted">+/-</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("0")}>0</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit(".")} className="bg-muted/50 hover:bg-muted" disabled={activeNumpadAction === 'qty'}>.</NumpadButton>
          <NumpadButton onClick={handleNumpadBackspace} variant="outline" className="border-destructive text-destructive hover:bg-destructive/10">
            <Trash2 className="h-5 w-5" /> {/* Using Trash2 for clear/backspace icon */}
          </NumpadButton>
        </div>
      )}
      {!selectedCartItem && cart.length > 0 && (
        <p className="text-center text-muted-foreground my-8">Select an item from the list above to edit.</p>
      )}

      <div className="mt-auto">
        <Button size="lg" className="w-full font-semibold" asChild>
          <Link href="/payment" className={cart.length === 0 ? "pointer-events-none opacity-50" : ""}>
            <CreditCard className="mr-2 h-5 w-5" />
            Payment
          </Link>
        </Button>
      </div>
    </div>
  );
}
