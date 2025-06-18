
"use client";

import { useState, useEffect } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ShoppingCart, CreditCard, Delete } from 'lucide-react'; 
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import type { CartItem } from '@/types';
// Removed DropdownMenu and related imports (PlusCircle, ListChecks, Edit, Trash2) as sales management moved to SalesTabBar
// Removed Input and AlertDialog for rename/delete as that logic is now in SalesTabBar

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
  const {
    cart, // cart from context is now always the active sale's items
    removeFromCart,
    updateCartItemQuantity,
    formatCurrency,
    getActiveSaleName, // Keep this to display the active sale name if needed, or remove if SalesTabBar handles all name display
    pendingSales, // Needed for the empty cart condition check
  } = usePos();

  const [selectedCartItem, setSelectedCartItem] = useState<CartItem | null>(null);
  const [numpadInput, setNumpadInput] = useState<string>("");
  const [activeNumpadAction, setActiveNumpadAction] = useState<'qty' | 'discount'>('qty'); // Price action removed
  const [hasUserTyped, setHasUserTyped] = useState(false);

  useEffect(() => {
    if (selectedCartItem) {
      if (activeNumpadAction === 'qty' && !hasUserTyped) {
        if (numpadInput !== selectedCartItem.quantity.toString()) {
          setNumpadInput(selectedCartItem.quantity.toString());
        }
      } else if (activeNumpadAction !== 'qty' && !hasUserTyped) {
        if (numpadInput !== "") {
          setNumpadInput(""); 
        }
      }
    } else { 
      if (numpadInput !== "") setNumpadInput("");
      if (hasUserTyped) setHasUserTyped(false); 
    }
  }, [selectedCartItem, activeNumpadAction, hasUserTyped, numpadInput]);


  useEffect(() => {
    if (!selectedCartItem || activeNumpadAction !== 'qty') {
      return; 
    }
    
    if (numpadInput === "" && !hasUserTyped) { // Cleared by selecting item, not by user typing
      return;
    }
    
    const newQuantity = parseFloat(numpadInput);

    if (isNaN(newQuantity) && numpadInput !== "") { 
      return; 
    }

    if (numpadInput !== "" && newQuantity <= 0) { 
      removeFromCart(selectedCartItem.id);
    } else if (numpadInput !== "" && newQuantity > 0) {
      if (newQuantity !== selectedCartItem.quantity) {
         updateCartItemQuantity(selectedCartItem.id, newQuantity);
      }
    } else if (numpadInput === "" && hasUserTyped) { 
      // If actively cleared to empty by user (e.g. backspace), means intent to remove.
      // Or if they type "0" explicitly.
      if(newQuantity === 0 || numpadInput === "") {
        removeFromCart(selectedCartItem.id);
      }
    }
  }, [numpadInput, selectedCartItem, activeNumpadAction, hasUserTyped, updateCartItemQuantity, removeFromCart]);


  useEffect(() => {
    if (!selectedCartItem && cart.length > 0) {
      const lastItem = cart[cart.length - 1];
      setSelectedCartItem(lastItem);
      setHasUserTyped(false); 
    } else if (selectedCartItem && !cart.find(i => i.id === selectedCartItem.id)) {
      setSelectedCartItem(null);
    } else if (selectedCartItem) {
      const currentItemInCart = cart.find(i => i.id === selectedCartItem.id);
      if (currentItemInCart && (currentItemInCart.quantity !== selectedCartItem.quantity || currentItemInCart.price !== selectedCartItem.price)) {
        setSelectedCartItem(currentItemInCart); 
        if (!hasUserTyped) {
          setNumpadInput(currentItemInCart.quantity.toString());
        }
      }
    }
  }, [cart, selectedCartItem, hasUserTyped]);


  const handleItemSelect = (item: CartItem) => {
    setSelectedCartItem(item);
    setNumpadInput(item.quantity.toString()); 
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
  };
  
  const handleNumpadClearInput = () => { // This is the backspace/clear button
    setNumpadInput("");
    setHasUserTyped(true); 
  };

  const handleNumpadAction = (action: 'qty' | 'discount') => { // Price action removed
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

  const handleDeleteSelectedItem = () => { // This is the DEL button
    if (selectedCartItem) {
      removeFromCart(selectedCartItem.id);
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxes = 0; 

  // Simplified empty cart check: based on current cart (active sale) and total pending sales.
  // If this is the ONLY pending sale and it's empty, show the full empty state.
  const isTrulyEmptyExperience = cart.length === 0 && pendingSales.length <= 1 && (pendingSales[0]?.items.length === 0 || pendingSales.length === 0);

  if (isTrulyEmptyExperience) {
    return (
      <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col items-center justify-center text-center">
        {/* Sales management DropdownMenu removed from here */}
        <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-headline mb-2 text-primary">Your Cart for {getActiveSaleName()} is Empty</h3>
        <p className="text-sm text-muted-foreground">Add items from the list to get started or manage sales using the tabs above.</p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col">
      {/* Sales management DropdownMenu removed from here */}
      {cart.length === 0 && !isTrulyEmptyExperience && (
        <div className="flex-grow flex flex-col items-center justify-center text-center">
          <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-headline mb-2 text-primary">Cart for {getActiveSaleName()} is Empty</h3>
          <p className="text-sm text-muted-foreground">Add items from the list to this sale.</p>
        </div>
      )}

      {cart.length > 0 && (
        <>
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
            <div className="flex justify-between text-lg font-semibold">
              <span>Total:</span>
              <span className="text-primary">
                {formatCurrency(totalAmount + taxes)}
              </span>
            </div>
          </div>

          {selectedCartItem && (
            <div className="grid grid-cols-4 gap-1 mb-3">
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
                disabled 
              >
                %
              </NumpadButton>

              <NumpadButton onClick={() => handleNumpadDigit("7")}>7</NumpadButton>
              <NumpadButton onClick={() => handleNumpadDigit("8")}>8</NumpadButton>
              <NumpadButton onClick={() => handleNumpadDigit("9")}>9</NumpadButton>
              <NumpadButton
                onClick={handleDeleteSelectedItem} 
                variant="destructive"
                className="bg-destructive/80 hover:bg-destructive"
              >
                DEL
              </NumpadButton>

              <NumpadButton onClick={() => { setNumpadInput("0"); setHasUserTyped(true); }} className="bg-muted/50 hover:bg-muted" disabled>+/-</NumpadButton>
              <NumpadButton onClick={() => handleNumpadDigit("0")}>0</NumpadButton>
              <NumpadButton onClick={() => handleNumpadDigit(".")} className="bg-muted/50 hover:bg-muted" disabled={activeNumpadAction === 'qty' || activeNumpadAction === 'discount'}>.</NumpadButton>
              <NumpadButton
                onClick={handleNumpadClearInput} 
                variant="outline"
                className="border-destructive text-destructive hover:bg-destructive/10"
              >
                <Delete className="h-5 w-5" /> 
              </NumpadButton>
            </div>
          )}
          {!selectedCartItem && cart.length > 0 && (
            <p className="text-center text-muted-foreground my-8">Select an item from the list above to edit.</p>
          )}
        </>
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
