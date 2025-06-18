"use client";

import { useState, useEffect } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ShoppingCart, CreditCard, Delete } from 'lucide-react';
import Link from 'next/link';
// Separator is no longer used for totals here
import type { CartItem } from '@/types';

const NumpadButton = ({ children, onClick, className, variant = "outline", disabled }: { children: React.ReactNode, onClick: () => void, className?: string, variant?: "default" | "secondary" | "outline" | "ghost" | "link" | "destructive" | null | undefined, disabled?: boolean }) => (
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
    pendingSales,
  } = usePos();

  const [selectedCartItem, setSelectedCartItem] = useState<CartItem | null>(null);
  const [numpadInput, setNumpadInput] = useState<string>("");
  const [activeNumpadAction, setActiveNumpadAction] = useState<'qty' | 'discount'>('qty');
  const [hasUserTyped, setHasUserTyped] = useState(false);
  const [isClearedToZero, setIsClearedToZero] = useState(false);


  useEffect(() => {
    // Effect to sync numpadInput with selected item, unless user is actively typing or just cleared.
    if (selectedCartItem) {
      if (activeNumpadAction === 'qty' && !hasUserTyped && !isClearedToZero) {
        // Only update numpadInput if it's different to avoid loops.
        if (numpadInput !== selectedCartItem.quantity.toString()) {
          setNumpadInput(selectedCartItem.quantity.toString());
        }
      } else if (activeNumpadAction !== 'qty' && !hasUserTyped) {
        // Clear input if switching to a mode that doesn't use current item's quantity.
        if (numpadInput !== "") {
           setNumpadInput("");
        }
      }
      // If hasUserTyped is true, user is actively editing.
      // If isClearedToZero is true, numpad is showing "0" from clear, don't overwrite.
    } else {
      // No item selected, clear numpad.
      if (numpadInput !== "") setNumpadInput("");
      if (hasUserTyped) setHasUserTyped(false);
      if (isClearedToZero) setIsClearedToZero(false);
    }
  }, [selectedCartItem, activeNumpadAction, hasUserTyped, isClearedToZero]); // numpadInput removed to avoid loops on self-update


  useEffect(() => {
    // Effect to process numpadInput and update cart.
    if (!selectedCartItem || activeNumpadAction !== 'qty' || !hasUserTyped) {
      // Not ready to process: no item selected, not in quantity mode, or user hasn't typed for this selection yet.
      return;
    }

    if (isClearedToZero && numpadInput === "0") {
      // Numpad shows "0" because the clear button was just pressed.
      // Do not modify the cart item yet. Wait for subsequent input.
      return;
    }

    const currentDisplayValue = numpadInput;

    if (currentDisplayValue === "") {
      // User has backspaced or deleted the input to be empty.
      removeFromCart(selectedCartItem.id);
      return;
    }

    const newQuantity = parseFloat(currentDisplayValue);

    if (isNaN(newQuantity)) {
      // Input is not a valid number (e.g., just "-", or multiple dots).
      // Wait for more input or clearing.
      return;
    }

    // At this point, newQuantity is a valid number (could be 0, positive, or negative).
    if (newQuantity <= 0) {
      // This includes if user explicitly types "0" (not from the clear-to-0 state),
      // or a negative number.
      removeFromCart(selectedCartItem.id);
    } else {
      // newQuantity > 0
      // Update only if the new quantity is different from the existing one in the cart.
      if (selectedCartItem.quantity !== newQuantity) {
        updateCartItemQuantity(selectedCartItem.id, newQuantity);
      }
    }
  }, [numpadInput, selectedCartItem, activeNumpadAction, hasUserTyped, isClearedToZero, updateCartItemQuantity, removeFromCart]);


  useEffect(() => {
    // Auto-select logic or handle de-selection
    if (!selectedCartItem && cart.length > 0) {
      const lastItem = cart[cart.length - 1];
      setSelectedCartItem(lastItem);
      setHasUserTyped(false); 
      setIsClearedToZero(false);
    } else if (selectedCartItem && !cart.find(i => i.id === selectedCartItem.id)) {
      setSelectedCartItem(cart.length > 0 ? cart[cart.length - 1] : null);
      setHasUserTyped(false);
      setIsClearedToZero(false);
    } else if (selectedCartItem) {
      const currentItemInCart = cart.find(i => i.id === selectedCartItem.id);
      if (currentItemInCart && (currentItemInCart.quantity !== selectedCartItem.quantity || currentItemInCart.price !== selectedCartItem.price)) {
        setSelectedCartItem(currentItemInCart);
        if (!hasUserTyped && !isClearedToZero) { // Only reset numpad if not actively being typed or cleared to zero
          setNumpadInput(currentItemInCart.quantity.toString());
        }
      }
    }
  }, [cart, selectedCartItem, hasUserTyped, isClearedToZero]);


  const handleItemSelect = (item: CartItem) => {
    setSelectedCartItem(item);
    setHasUserTyped(false); 
    setIsClearedToZero(false); // When a new item is selected, reset the cleared-to-zero flag
    // numpadInput will be set by the useEffect watching selectedCartItem
  };

  const handleNumpadDigit = (digit: string) => {
    if (activeNumpadAction === 'qty') {
      if (digit === '.' && activeNumpadAction === 'qty') return; 

      setNumpadInput(prevNumpadInput => {
        if (isClearedToZero || prevNumpadInput === "0") { // If cleared to "0" or currently "0"
          if (digit === "0") return "0"; // Typing "0" on "0" stays "0"
          return digit; // Replace "0" with the new digit
        }
        
        if (prevNumpadInput.length >= 5) return prevNumpadInput; 
        return prevNumpadInput + digit;
      });
      setHasUserTyped(true); 
      setIsClearedToZero(false); // Any digit press means it's no longer the "cleared to zero" state
    }
  };

  const handleNumpadClearInput = () => {
    setNumpadInput("0"); // Set display to "0"
    setHasUserTyped(true);
    setIsClearedToZero(true); // Mark that "0" is from a clear action
  };

  const handleNumpadAction = (action: 'qty' | 'discount') => {
    setActiveNumpadAction(action);
    setHasUserTyped(false); 
    setIsClearedToZero(false); // Reset flag when action mode changes
  };

  const handleDeleteSelectedItem = () => {
    if (selectedCartItem) {
      removeFromCart(selectedCartItem.id);
    }
  };

  const isTrulyEmptyExperience = cart.length === 0 && pendingSales.length <= 1 && (pendingSales[0]?.items.length === 0 || pendingSales.length === 0);

  if (isTrulyEmptyExperience) {
    return (
      <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col items-center justify-center text-center">
        <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-headline mb-2 text-primary">Your Cart for {getActiveSaleName()} is Empty</h3>
        <p className="text-sm text-muted-foreground">Add items from the list to get started or manage sales using the tabs above.</p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col">
      {cart.length === 0 && !isTrulyEmptyExperience && (
        <div className="flex-grow flex flex-col items-center justify-center text-center">
          <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-headline mb-2 text-primary">Cart for {getActiveSaleName()} is Empty</h3>
          <p className="text-sm text-muted-foreground">Add items from the list to this sale.</p>
        </div>
      )}

      {cart.length > 0 && (
        <>
          <ScrollArea className="flex-grow min-h-0 mb-3 pr-2">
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
                 <input
                  type="text"
                  readOnly
                  value={activeNumpadAction === 'qty' ? numpadInput : ""} 
                  className="bg-transparent text-primary font-bold text-sm text-right w-16 outline-none pointer-events-none"
                  aria-label="Current quantity input"
                />
              </div>
            </div>
          )}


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

              <NumpadButton onClick={() => { /* Placeholder for +/- */ }} className="bg-muted/50 hover:bg-muted" disabled>+/-</NumpadButton>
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
            <p className="text-center text-muted-foreground my-4">Select an item from the list above to edit.</p>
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