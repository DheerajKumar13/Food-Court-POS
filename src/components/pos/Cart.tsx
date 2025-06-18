
"use client";

import { useState, useEffect } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ShoppingCart, CreditCard, Delete } from 'lucide-react';
import Link from 'next/link';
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
  const [numpadEntryStarted, setNumpadEntryStarted] = useState<boolean>(false);


  useEffect(() => {
    // Initialize numpad when an item is selected or Qty mode is activated
    if (selectedCartItem && activeNumpadAction === 'qty') {
      setNumpadInput(selectedCartItem.quantity.toString());
      setNumpadEntryStarted(false); // Reset: next digit press will replace
    } else if (!selectedCartItem || activeNumpadAction !== 'qty') {
      setNumpadInput("");
      setNumpadEntryStarted(false);
    }
  }, [selectedCartItem, activeNumpadAction]);


  useEffect(() => {
    // Update actual cart item quantity based on numpadInput
    if (!selectedCartItem || activeNumpadAction !== 'qty' || !numpadEntryStarted) {
      // Don't update if no item selected, not in Qty mode, or user hasn't started typing/clearing
      return;
    }

    const currentDisplayValue = numpadInput;

    if (currentDisplayValue === "") {
      // If input is cleared, wait for new input or explicit delete. Don't remove item yet.
      return;
    }

    const newQuantity = parseFloat(currentDisplayValue);

    if (isNaN(newQuantity)) {
      return; // Should not happen with controlled numpad
    }

    if (newQuantity <= 0) {
      if (selectedCartItem.quantity !== 0) { // Check to avoid potential loops if already conceptually zero
        removeFromCart(selectedCartItem.id);
      }
    } else {
      if (selectedCartItem.quantity !== newQuantity) {
        updateCartItemQuantity(selectedCartItem.id, newQuantity);
      }
    }
  }, [numpadInput, selectedCartItem, activeNumpadAction, numpadEntryStarted, updateCartItemQuantity, removeFromCart]);


  useEffect(() => {
    // Auto-select or clear selection based on cart changes
    if (!selectedCartItem && cart.length > 0) {
      const lastItem = cart[cart.length - 1];
      setSelectedCartItem(lastItem);
      // numpadEntryStarted will be set by the other useEffect via selectedCartItem change
    } else if (selectedCartItem && !cart.find(i => i.id === selectedCartItem.id)) {
      // Selected item was removed from cart
      setSelectedCartItem(cart.length > 0 ? cart[cart.length - 1] : null);
    } else if (selectedCartItem) {
      // Refresh selectedCartItem if its details changed in the main cart array
      const currentItemInCart = cart.find(i => i.id === selectedCartItem.id);
      if (currentItemInCart && currentItemInCart.quantity !== selectedCartItem.quantity) {
         setSelectedCartItem(currentItemInCart); // This will trigger the effect to update numpadInput
      }
    }
  }, [cart, selectedCartItem]);


  const handleItemSelect = (item: CartItem) => {
    setSelectedCartItem(item);
    // numpadInput and numpadEntryStarted will be set by the useEffect dependent on selectedCartItem
  };

  const handleNumpadDigit = (digit: string) => {
    if (activeNumpadAction === 'qty') {
      if (digit === '.' && activeNumpadAction === 'qty') return;

      if (!numpadEntryStarted) { // First digit after selection/clear
        setNumpadInput(digit);
        setNumpadEntryStarted(true);
      } else { // Appending to existing input
        setNumpadInput(prevNumpadInput => {
          if (prevNumpadInput === "0" && digit !== ".") return digit; // Avoid "01", "02"
          if (prevNumpadInput.length >= 5 && prevNumpadInput !== "") return prevNumpadInput; // Limit length, allow empty to be replaced
          return prevNumpadInput + digit;
        });
      }
    }
  };

  const handleNumpadClearInput = () => {
    setNumpadInput("");
    setNumpadEntryStarted(true); // After clearing, next digit starts a new number
  };

  const handleNumpadAction = (action: 'qty' | 'discount') => {
    setActiveNumpadAction(action);
    // numpadInput and numpadEntryStarted will be handled by the useEffect listening to activeNumpadAction & selectedCartItem
    if (action === 'discount') {
        setNumpadInput(""); // Clear input for discount mode
        setNumpadEntryStarted(true);
    }
  };

  const handleDeleteSelectedItem = () => {
    if (selectedCartItem) {
      removeFromCart(selectedCartItem.id);
      // selectedCartItem will be updated by the useEffect listening to cart changes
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
