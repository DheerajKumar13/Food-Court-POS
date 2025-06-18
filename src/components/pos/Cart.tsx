
"use client";

import { useState, useEffect } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Trash2, ShoppingCart, DollarSign, CreditCard, Delete } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import type { CartItem } from '@/types';

const NumpadButton = ({ children, onClick, className, variant = "outline" }: { children: React.ReactNode, onClick: () => void, className?: string, variant?: "default" | "secondary" | "outline" | "ghost" | "link" | "destructive" | null | undefined }) => (
  <Button
    variant={variant}
    className={`text-lg h-12 w-full rounded-lg shadow-sm hover:shadow-md transition-shadow ${className}`}
    onClick={onClick}
  >
    {children}
  </Button>
);

export function Cart() {
  const { cart, removeFromCart, updateCartItemQuantity, formatCurrency } = usePos();
  const [selectedCartItem, setSelectedCartItem] = useState<CartItem | null>(null);
  const [numpadInput, setNumpadInput] = useState<string>("");
  const [activeNumpadAction, setActiveNumpadAction] = useState<'qty' | 'price' | 'discount'>('qty');

  useEffect(() => {
    // If selected item is removed from cart, deselect it
    if (selectedCartItem && !cart.find(item => item.id === selectedCartItem.id)) {
      setSelectedCartItem(null);
      setNumpadInput(""); // Clear numpad if selected item is gone
    }
    // If selected item's quantity changes in context, reflect it (e.g. from elsewhere)
    // and update numpadInput if the action is still 'qty'
    if (selectedCartItem) {
        const updatedItemInCart = cart.find(item => item.id === selectedCartItem.id);
        if (updatedItemInCart && updatedItemInCart.quantity !== selectedCartItem.quantity) {
            setSelectedCartItem(updatedItemInCart);
            if (activeNumpadAction === 'qty') {
              setNumpadInput(updatedItemInCart.quantity.toString());
            }
        }
    }
  }, [cart, selectedCartItem, activeNumpadAction]);
  
  useEffect(() => {
    // Auto-select the last added item if no item is currently selected
    // or if the cart was previously empty and now has one item.
    if (cart.length > 0) {
      const currentSelectedItemStillInCart = selectedCartItem && cart.some(ci => ci.id === selectedCartItem.id);
      if (!currentSelectedItemStillInCart || (cart.length === 1 && !selectedCartItem) ) {
         const lastItem = cart[cart.length - 1];
         setSelectedCartItem(lastItem);
         setNumpadInput(lastItem.quantity.toString());
         setActiveNumpadAction('qty');
      }
    } else {
      setSelectedCartItem(null);
      setNumpadInput("");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart]); // Dependency on `cart` is correct here.

  // Effect to automatically update quantity when numpadInput changes in 'qty' mode
  useEffect(() => {
    if (selectedCartItem && activeNumpadAction === 'qty') {
      // Ensure the item is still in the cart before attempting to update/remove
      const itemExistsInCart = cart.some(item => item.id === selectedCartItem.id);

      if (numpadInput === "") {
        if (itemExistsInCart) {
          removeFromCart(selectedCartItem.id);
        }
        return; // Exit early if input is cleared
      }

      const newQuantity = parseFloat(numpadInput);

      if (!isNaN(newQuantity)) {
        if (newQuantity <= 0) {
          if (itemExistsInCart) {
            removeFromCart(selectedCartItem.id);
          }
        } else {
          // No need to check itemExistsInCart here as updateCartItemQuantity handles non-existent items gracefully or creates them
          updateCartItemQuantity(selectedCartItem.id, newQuantity);
        }
      }
      // If newQuantity is NaN (e.g. user typed '.'), do nothing, wait for more digits.
    }
  }, [numpadInput, selectedCartItem, activeNumpadAction, updateCartItemQuantity, removeFromCart, cart]);


  const handleItemSelect = (item: CartItem) => {
    setSelectedCartItem(item);
    if (activeNumpadAction === 'qty') {
      setNumpadInput(item.quantity.toString()); 
    } else {
      setNumpadInput(""); // Reset for other actions if they were active
    }
    // setActiveNumpadAction('qty'); // Optionally always default to qty editing on new selection
  };

  const handleNumpadDigit = (digit: string) => {
    setNumpadInput(prev => {
      if (digit === '.' && prev.includes('.')) return prev; // Allow only one decimal point
      if (prev === "0" && digit !== ".") return digit; // Replace "0" if not entering "0."
      if (prev.length >= 5 && activeNumpadAction === 'qty') return prev; // Limit quantity input length
      return prev + digit;
    });
  };

  const handleNumpadBackspace = () => {
    setNumpadInput(prev => prev.slice(0, -1));
  };

  const handleNumpadAction = (action: 'qty' | 'price' | 'discount') => {
    setActiveNumpadAction(action);
    if (selectedCartItem) {
      if (action === 'qty') {
        setNumpadInput(selectedCartItem.quantity.toString());
      } else { // For price/discount, start fresh or load respective value if implemented
        setNumpadInput(""); 
      }
    } else {
      setNumpadInput("");
    }
  };
  
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxes = 0; // Placeholder for tax calculation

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
      
      <ScrollArea className="max-h-48 mb-3 pr-2"> {/* Max height for item list */}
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
            <p className="font-semibold text-primary text-sm">
              {formatCurrency(selectedCartItem.price * (activeNumpadAction === 'qty' && numpadInput !== "" && !isNaN(parseFloat(numpadInput)) ? parseFloat(numpadInput) : selectedCartItem.quantity))}
            </p>
          </div>
          {/* Detailed quantity/price line removed as per request */}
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
            disabled // Discount not implemented
          >
            %
          </NumpadButton>

          <NumpadButton onClick={() => handleNumpadDigit("7")}>7</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("8")}>8</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("9")}>9</NumpadButton>
          <NumpadButton 
            onClick={() => handleNumpadAction('price')}
            variant={activeNumpadAction === 'price' ? "default" : "outline"}
            className={activeNumpadAction === 'price' ? "bg-primary text-primary-foreground" : ""}
            disabled // Price editing not implemented
          >
            Price
          </NumpadButton>
          
          <NumpadButton onClick={() => setNumpadInput("")} className="bg-muted/50 hover:bg-muted">+/-</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("0")}>0</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit(".")} className="bg-muted/50 hover:bg-muted" disabled={activeNumpadAction !== 'price' && activeNumpadAction !== 'discount'}>.</NumpadButton>
          <NumpadButton onClick={handleNumpadBackspace} variant="destructive" className="bg-destructive/80 hover:bg-destructive">
            <Delete className="h-5 w-5" />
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
