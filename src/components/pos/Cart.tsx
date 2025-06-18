
"use client";

import { useState, useEffect } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ShoppingCart, CreditCard, Delete } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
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

  useEffect(() => {
    if (selectedCartItem) {
      if (activeNumpadAction === 'qty' && !hasUserTyped) {
        // Only update numpadInput if it's different to avoid loops and allow user edits
        if (numpadInput !== selectedCartItem.quantity.toString()) {
          setNumpadInput(selectedCartItem.quantity.toString());
        }
      } else if (activeNumpadAction !== 'qty' && !hasUserTyped) {
        // Clear input if switching to a mode that doesn't use current item's quantity (e.g. discount)
        if (numpadInput !== "") {
           setNumpadInput("");
        }
      }
      // If hasUserTyped is true, it means the user is actively editing, so don't override their input.
    } else {
      // No item selected, clear numpad
      if (numpadInput !== "") setNumpadInput("");
      if (hasUserTyped) setHasUserTyped(false); // Reset flag if item becomes unselected
    }
  }, [selectedCartItem, activeNumpadAction, hasUserTyped]); // Removed numpadInput from dependencies to avoid loops when it's set internally


  useEffect(() => {
    if (!selectedCartItem || activeNumpadAction !== 'qty') {
      return; // Only process if an item is selected and we're in quantity mode
    }
  
    // Case 1: User has explicitly cleared the input.
    if (numpadInput === "" && hasUserTyped) {
      // Do nothing to the cart item here.
      // The numpad display is empty, awaiting new input.
      // If the user types a new quantity, the logic below will handle it.
      return;
    }
  
    // Case 2: Numpad input is empty, but the user hasn't explicitly typed/cleared.
    // This could be an initial state or after switching modes. Let other effects handle setting initial input.
    if (numpadInput === "" && !hasUserTyped) {
      return;
    }
  
    // Case 3: Numpad input is not empty. Process the quantity.
    const newQuantity = parseFloat(numpadInput);
  
    if (isNaN(newQuantity)) {
      // Non-numeric input, typically shouldn't happen with a numpad but good to guard.
      return;
    }
  
    if (newQuantity <= 0) {
      // If user types "0" or a negative number (or clears then types 0).
      removeFromCart(selectedCartItem.id);
      // After removal, selectedCartItem might become null or change.
      // The numpadInput might also clear or update based on the new selectedCartItem.
    } else {
      // newQuantity > 0.
      // Update only if the new quantity is different from the existing one to avoid redundant calls.
      if (selectedCartItem.quantity !== newQuantity) {
        updateCartItemQuantity(selectedCartItem.id, newQuantity);
      }
    }
  }, [numpadInput, selectedCartItem, activeNumpadAction, hasUserTyped, updateCartItemQuantity, removeFromCart]);


  useEffect(() => {
    // Auto-select logic or handle de-selection
    if (!selectedCartItem && cart.length > 0) {
      const lastItem = cart[cart.length - 1];
      setSelectedCartItem(lastItem);
      setHasUserTyped(false); // Reset flag on new item selection
    } else if (selectedCartItem && !cart.find(i => i.id === selectedCartItem.id)) {
      // Selected item was removed from cart
      setSelectedCartItem(cart.length > 0 ? cart[cart.length - 1] : null); // Select last or null
      setHasUserTyped(false);
    } else if (selectedCartItem) {
      // Sync selectedCartItem state if its details change in the main cart array
      const currentItemInCart = cart.find(i => i.id === selectedCartItem.id);
      if (currentItemInCart && (currentItemInCart.quantity !== selectedCartItem.quantity || currentItemInCart.price !== selectedCartItem.price)) {
        setSelectedCartItem(currentItemInCart);
        // Only reset numpadInput if user hasn't typed.
        if (!hasUserTyped) {
          setNumpadInput(currentItemInCart.quantity.toString());
        }
      }
    }
  }, [cart, selectedCartItem, hasUserTyped]);


  const handleItemSelect = (item: CartItem) => {
    setSelectedCartItem(item);
    // setNumpadInput(item.quantity.toString()); // This will be handled by the useEffect watching selectedCartItem
    setHasUserTyped(false); // Crucial: reset this flag on new selection
  };

  const handleNumpadDigit = (digit: string) => {
    if (activeNumpadAction === 'qty') {
      if (digit === '.' && activeNumpadAction === 'qty') return; // No decimals for quantity

      setNumpadInput(prevNumpadInput => {
        // If user hasn't typed yet (e.g. input shows current quantity), start fresh with the new digit.
        if (!hasUserTyped && prevNumpadInput !== "") {
          return digit;
        } else {
          // Append digit, typical numpad behavior.
          if (prevNumpadInput === "0" && digit !== ".") return digit; // Avoid "05"
          if (prevNumpadInput.length >= 5 && activeNumpadAction === 'qty') return prevNumpadInput; // Limit length for qty
          return prevNumpadInput + digit;
        }
      });
      setHasUserTyped(true); // User has now interacted with the numpad for this item.
    }
  };

  const handleNumpadClearInput = () => {
    setNumpadInput("");
    setHasUserTyped(true); // Indicate user action, so useEffect knows this "" is intentional
  };

  const handleNumpadAction = (action: 'qty' | 'discount') => {
    setActiveNumpadAction(action);
    // setNumpadInput(""); // Clearing input on action switch is handled by selectedCartItem effect
    setHasUserTyped(false); // Reset flag when action mode changes
  };

  const handleDeleteSelectedItem = () => {
    if (selectedCartItem) {
      removeFromCart(selectedCartItem.id);
      // selectedCartItem will be updated by the useEffect watching `cart`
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
                 {/* Display current numpadInput for quantity */}
                 <input
                  type="text"
                  readOnly
                  value={activeNumpadAction === 'qty' ? numpadInput : ""} // Show numpadInput if action is qty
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
              <NumpadButton onClick={() => handleNumpadDigit(".")} className="bg-muted/50 hover:bg-muted" disabled={activeNumpadAction === 'qty' /* No decimal for qty */ || activeNumpadAction === 'discount' /* Decimals for discount might be needed later */}>.</NumpadButton>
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
