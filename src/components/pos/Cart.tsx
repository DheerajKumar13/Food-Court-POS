
"use client";

import { useState, useEffect } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ShoppingCart, CreditCard, Trash2, Delete } from 'lucide-react'; // Changed Backspace to Delete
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


  // Effect to synchronize numpadInput with the selected item, UNLESS the user is actively typing.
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
      // If hasUserTyped is true, this effect does NOT change numpadInput.
    } else { // No item selected
      if (numpadInput !== "") setNumpadInput("");
      if (hasUserTyped) setHasUserTyped(false); // Reset hasUserTyped when selection is cleared
    }
  }, [selectedCartItem, activeNumpadAction, hasUserTyped]); // No numpadInput here

  // Effect to apply numpadInput changes to the cart IF the user has typed or input is cleared.
  useEffect(() => {
    if (!selectedCartItem || activeNumpadAction !== 'qty') {
      return;
    }
  
    if (!hasUserTyped && numpadInput === selectedCartItem.quantity.toString()) {
      // Numpad was just synced to cart, user hasn't typed, no actual change needed.
      return;
    }
  
    if (numpadInput === "" && hasUserTyped) {
      // User has actively cleared the input (via clear button or backspacing to empty).
      // Do not remove the item yet. Wait for them to type a new quantity or "0".
      // The item remains selected, numpad visible.
      return;
    }
  
    const newQuantity = parseFloat(numpadInput);
  
    if (isNaN(newQuantity) && numpadInput !== "") { // E.g., if numpadInput is just "." or invalid
      return;
    }
  
    if (numpadInput !== "" && newQuantity <= 0) { // Includes explicit "0" entry or negative numbers
      removeFromCart(selectedCartItem.id);
      // selectedCartItem might become null, handled by the other useEffect
    } else if (numpadInput !== "" && newQuantity > 0) {
      // Update if quantity is different.
      if (newQuantity !== selectedCartItem.quantity) {
         updateCartItemQuantity(selectedCartItem.id, newQuantity);
      }
    }
    // If numpadInput is "" and !hasUserTyped (e.g. item removed from cart), this effect does nothing to the cart
  
  }, [numpadInput, selectedCartItem, activeNumpadAction, hasUserTyped, updateCartItemQuantity, removeFromCart]);


  // Effect to handle initial item selection or cart changes
  useEffect(() => {
    if (!selectedCartItem && cart.length > 0) {
      const lastItem = cart[cart.length - 1];
      setSelectedCartItem(lastItem);
      setHasUserTyped(false);
    } else if (selectedCartItem && !cart.find(i => i.id === selectedCartItem.id)) {
      setSelectedCartItem(null);
      // setHasUserTyped(false) and setNumpadInput("") will be handled by the first useEffect
    } else if (selectedCartItem) {
      const currentItemInCart = cart.find(i => i.id === selectedCartItem.id);
      if (currentItemInCart && (currentItemInCart.quantity !== selectedCartItem.quantity || currentItemInCart.price !== selectedCartItem.price)) {
        setSelectedCartItem(currentItemInCart);
         // If user wasn't typing, numpad will update via first useEffect.
         // If user WAS typing, their input persists. This is generally fine.
      }
    }
  }, [cart, selectedCartItem]);


  const handleItemSelect = (item: CartItem) => {
    setSelectedCartItem(item);
    setHasUserTyped(false); 
  };

  const handleNumpadDigit = (digit: string) => {
    if (activeNumpadAction === 'qty') {
      if (digit === '.' && activeNumpadAction === 'qty') return; // No decimals for quantity

      setNumpadInput(prevNumpadInput => {
        // If user hasn't typed yet (i.e., numpad shows item's current qty), first digit replaces.
        if (!hasUserTyped && prevNumpadInput !== "") { 
          return digit;
        } else { // User is actively typing, so append.
          if (prevNumpadInput === "0" && digit !== ".") return digit; // Avoid "01", "02"
          if (prevNumpadInput.length >= 5 && activeNumpadAction === 'qty') return prevNumpadInput; // Limit quantity length
          return prevNumpadInput + digit;
        }
      });
      setHasUserTyped(true);
    }
  };

  const handleNumpadClearInput = () => { // This is for the clear input button (bin/Delete icon)
    setNumpadInput("");
    setHasUserTyped(true); // Indicate user has interacted to clear, ready for new input
  };

  const handleNumpadAction = (action: 'qty' | 'price' | 'discount') => {
    setActiveNumpadAction(action);
    setHasUserTyped(false); // Reset typing state when mode changes
  };

  const handleDeleteSelectedItem = () => { // For the "DEL" item button
    if (selectedCartItem) {
      removeFromCart(selectedCartItem.id);
      // selectedCartItem will become null via useEffect if cart becomes empty or item not found
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxes = 0; // Assuming taxes are calculated elsewhere or not applied here directly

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

      <ScrollArea className="max-h-48 mb-3 pr-2"> {/* Adjusted max height for better balance */}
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
            {/* Removed the detailed Qty (mode) x Price line */}
          </div>
        </div>
      )}

      <Separator className="my-2" />

      {/* Totals Display */}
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

      {/* Numpad Section - Only shows if an item is selected */}
      {selectedCartItem && (
        <div className="grid grid-cols-4 gap-1 mb-3"> {/* Reduced gap from 1.5 to 1 */}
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
            disabled // Discount button disabled as per request
          >
            %
          </NumpadButton>

          <NumpadButton onClick={() => handleNumpadDigit("7")}>7</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("8")}>8</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("9")}>9</NumpadButton>
          <NumpadButton // This is the "DEL" item button
            onClick={handleDeleteSelectedItem} 
            variant="destructive"
            className="bg-destructive/80 hover:bg-destructive"
          >
            DEL
          </NumpadButton>

          <NumpadButton onClick={() => { setNumpadInput("0"); setHasUserTyped(true); }} className="bg-muted/50 hover:bg-muted">+/-</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("0")}>0</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit(".")} className="bg-muted/50 hover:bg-muted" disabled={activeNumpadAction === 'qty'}>.</NumpadButton>
          <NumpadButton // This is the clear input button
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

      {/* Payment Button */}
      <div className="mt-auto"> {/* Pushes payment button to the bottom */}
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
