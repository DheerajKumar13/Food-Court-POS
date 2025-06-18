
"use client";

import { useState, useEffect } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Trash2, ShoppingCart, DollarSign, CreditCard, Delete, Edit } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import type { CartItem } from '@/types';

const NumpadButton = ({ children, onClick, className, variant = "outline" }: { children: React.ReactNode, onClick: () => void, className?: string, variant?: "default" | "secondary" | "outline" | "ghost" | "link" | "destructive" | null | undefined }) => (
  <Button
    variant={variant}
    className={`text-xl h-16 w-full rounded-lg shadow-sm hover:shadow-md transition-shadow ${className}`}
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
      setNumpadInput("");
    }
    // If selected item's quantity changes in context, reflect it (e.g. from elsewhere)
    if (selectedCartItem) {
        const updatedItemInCart = cart.find(item => item.id === selectedCartItem.id);
        if (updatedItemInCart && updatedItemInCart.quantity !== selectedCartItem.quantity) {
            setSelectedCartItem(updatedItemInCart);
            // Optionally update numpadInput if you want it to reflect current quantity when item re-selected
            // setNumpadInput(updatedItemInCart.quantity.toString());
        }
    }
  }, [cart, selectedCartItem]);
  
  useEffect(() => {
    // Auto-select the last added item if no item is currently selected
    // or if the cart was previously empty and now has one item.
    if (cart.length > 0) {
      const currentSelectedItemStillInCart = selectedCartItem && cart.some(ci => ci.id === selectedCartItem.id);
      if (!currentSelectedItemStillInCart || cart.length === 1) {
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
  }, [cart]); // Dependency on `cart` is correct here, selectedCartItem is managed internally.

  const handleItemSelect = (item: CartItem) => {
    setSelectedCartItem(item);
    setNumpadInput(item.quantity.toString()); // Pre-fill numpad with current quantity
    setActiveNumpadAction('qty'); // Default to quantity editing when an item is selected
  };

  const handleNumpadDigit = (digit: string) => {
    setNumpadInput(prev => {
      if (digit === '.' && prev.includes('.')) return prev;
      // Prevent leading zeros unless it's for a decimal like "0."
      if (prev === "0" && digit !== ".") return digit;
      return prev + digit;
    });
  };

  const handleNumpadBackspace = () => {
    setNumpadInput(prev => prev.slice(0, -1));
  };

  const handleNumpadAction = (action: 'qty' | 'price' | 'discount') => {
    setActiveNumpadAction(action);
    if (selectedCartItem) {
      if (action === 'qty') setNumpadInput(selectedCartItem.quantity.toString());
      // else if (action === 'price') setNumpadInput(selectedCartItem.price.toString()); // For price editing
      // else setNumpadInput(""); // For discount
      else setNumpadInput(""); // For price/discount, start fresh
    } else {
      setNumpadInput("");
    }
  };
  
  const applyNumpadInput = () => {
    if (!selectedCartItem) return;

    const value = parseFloat(numpadInput);
    if (isNaN(value) && numpadInput !== "") { // Allow empty input to clear or be handled by min value
        // Potentially show a toast for invalid input
        return;
    }

    if (activeNumpadAction === 'qty') {
      const newQuantity = Math.max(0, value); // Ensure quantity is not negative
      if (newQuantity === 0) {
        removeFromCart(selectedCartItem.id);
        setSelectedCartItem(null);
      } else {
        updateCartItemQuantity(selectedCartItem.id, newQuantity);
      }
    }
    // TODO: Implement price and discount logic if needed
    // For now, Qty button will imply applying the current numpadInput to quantity
    // setNumpadInput(""); // Clear input after applying - or keep for further edits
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
            <h4 className="font-bold text-primary text-sm">{selectedCartItem.name}</h4>
            <p className="font-semibold text-primary text-sm">{formatCurrency(selectedCartItem.price * selectedCartItem.quantity)}</p>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Qty: <span className="font-semibold text-primary">{activeNumpadAction === 'qty' && numpadInput ? numpadInput : selectedCartItem.quantity.toString()}</span> ({activeNumpadAction}) x {formatCurrency(selectedCartItem.price)} / Unit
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
      
      {/* Tabs for Customer, Internal Note, Actions - Placeholder */}
      <div className="flex mb-2 border-b">
        <Button variant="ghost" className="flex-1 rounded-b-none border-b-2 border-transparent hover:border-primary data-[active=true]:border-primary" data-active={false}>Customer</Button>
        <Button variant="ghost" className="flex-1 rounded-b-none border-b-2 border-transparent hover:border-primary data-[active=true]:border-primary" data-active={false}>Internal Note</Button>
        <Button variant="ghost" className="flex-1 rounded-b-none border-b-2 data-[active=true]:border-primary data-[active=true]:text-primary" data-active={true}>Actions</Button>
      </div>

      {/* Numpad and Actions Area */}
      {selectedCartItem && (
        <div className="grid grid-cols-4 gap-2 mb-3">
          {/* Numpad */}
          <NumpadButton onClick={() => handleNumpadDigit("1")}>1</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("2")}>2</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("3")}>3</NumpadButton>
          <NumpadButton 
            onClick={() => { handleNumpadAction('qty'); if(numpadInput) applyNumpadInput(); }} 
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
          >
            Price
          </NumpadButton>
          
          <NumpadButton onClick={() => setNumpadInput("")} className="bg-muted/50 hover:bg-muted">+/-</NumpadButton> {/* Placeholder for +/- */}
          <NumpadButton onClick={() => handleNumpadDigit("0")}>0</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit(".")} className="bg-muted/50 hover:bg-muted">.</NumpadButton>
          <NumpadButton onClick={handleNumpadBackspace} variant="destructive" className="bg-destructive/80 hover:bg-destructive">
            <Delete className="h-6 w-6" />
          </NumpadButton>
        </div>
      )}
      {!selectedCartItem && cart.length > 0 && (
        <p className="text-center text-muted-foreground my-8">Select an item from the list above to edit.</p>
      )}

      <div className="mt-auto"> {/* Pushes payment button to bottom */}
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
