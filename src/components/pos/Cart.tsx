
"use client";

import { useState, useEffect } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ShoppingCart, DollarSign, CreditCard, Delete } from 'lucide-react';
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
  const [hasUserTyped, setHasUserTyped] = useState(false);

  // Effect to handle auto-selection of last item or clearing selection if cart changes
  useEffect(() => {
    if (selectedCartItem) {
      const itemInCart = cart.find(i => i.id === selectedCartItem.id);
      if (itemInCart) {
        // Update local selectedCartItem state if the one in cart context changed
        // Use a simple check for quantity or price, full JSON.stringify might be overkill unless item structure is dynamic
        if (itemInCart.quantity !== selectedCartItem.quantity || itemInCart.price !== selectedCartItem.price) {
          setSelectedCartItem(itemInCart);
        }
        // If user is not typing, and numpad is for quantity, make numpad reflect cart quantity
        if (activeNumpadAction === 'qty' && !hasUserTyped) {
          if (numpadInput !== itemInCart.quantity.toString()) {
            setNumpadInput(itemInCart.quantity.toString());
          }
        }
      } else {
        // Selected item no longer in cart
        setSelectedCartItem(null);
        setNumpadInput("");
        setHasUserTyped(false);
      }
    } else { // No item selected, check if cart has items to auto-select the last one
      if (cart.length > 0) {
          const lastItem = cart[cart.length - 1];
          setSelectedCartItem(lastItem);
          if (activeNumpadAction === 'qty') {
              setNumpadInput(lastItem.quantity.toString());
          } else {
              setNumpadInput("");
          }
          setHasUserTyped(false);
      } else { // Cart is empty
          setNumpadInput("");
          setHasUserTyped(false);
      }
    }
  }, [cart, selectedCartItem?.id, activeNumpadAction, hasUserTyped]); // selectedCartItem.id for stability


  // Effect to automatically update quantity in cart when numpadInput changes in 'qty' mode
  useEffect(() => {
    if (selectedCartItem && activeNumpadAction === 'qty') {
      if (numpadInput === "") {
        // This case could mean user backspaced to empty, intending to remove or set to 0.
        // Only remove if they were typing (hasUserTyped could be true or if it just became empty)
        // or if it was intentionally cleared.
        // To avoid removing item when it's first selected and numpadInput is briefly empty before population.
        // Let's rely on hasUserTyped or specific clear actions.
        // For now, if numpadInput is empty string, it implies removal intent from user interaction.
        removeFromCart(selectedCartItem.id);
        return; 
      }

      const newQuantity = parseFloat(numpadInput);

      if (!isNaN(newQuantity)) { 
        if (newQuantity <= 0) {
          removeFromCart(selectedCartItem.id);
        } else {
          if (newQuantity !== selectedCartItem.quantity) { 
             updateCartItemQuantity(selectedCartItem.id, newQuantity);
          }
        }
      }
    }
  }, [numpadInput, selectedCartItem, activeNumpadAction, updateCartItemQuantity, removeFromCart]);


  const handleItemSelect = (item: CartItem) => {
    setSelectedCartItem(item);
    if (activeNumpadAction === 'qty') {
      setNumpadInput(item.quantity.toString()); 
    } else { // For price/discount, clear or populate accordingly
      setNumpadInput(""); 
    }
    setHasUserTyped(false); // Reset flag on new selection
  };

  const handleNumpadDigit = (digit: string) => {
    if (activeNumpadAction === 'qty') {
      if (digit === '.') return; // No decimals for quantity

      setNumpadInput(prevNumpadInput => {
        if (!hasUserTyped && prevNumpadInput !== "") {
          // User has not typed yet, and input was pre-filled. First digit press.
          return digit; // Replace current pre-filled value with the new digit.
        } else {
          // User is actively typing, or input was empty. Append.
          if (prevNumpadInput === "0" && digit !== ".") return digit;
          if (prevNumpadInput.length >= 5) return prevNumpadInput; // Max length for quantity
          return prevNumpadInput + digit;
        }
      });
      setHasUserTyped(true); 
    } else { // Price/Discount logic
      setNumpadInput(prevNumpadInput => {
          if (digit === '.' && prevNumpadInput.includes('.')) return prevNumpadInput;
          if (prevNumpadInput === "" && digit === ".") return "0.";
          if (prevNumpadInput === "0" && digit !== ".") return digit; 
          // Add length limits for price/discount if needed
          return prevNumpadInput + digit;
      });
      setHasUserTyped(true);
    }
  };
  
  const handleNumpadBackspace = () => {
    const newNumpadInput = numpadInput.slice(0, -1);
    setNumpadInput(newNumpadInput);
    if (newNumpadInput === "") {
      setHasUserTyped(false); 
    } else {
      setHasUserTyped(true);
    }
  };

  const handleNumpadAction = (action: 'qty' | 'price' | 'discount') => {
    setActiveNumpadAction(action);
    if (selectedCartItem) {
      if (action === 'qty') {
        setNumpadInput(selectedCartItem.quantity.toString());
      } else { // For price/discount, clear or populate from item's price/discount value
        setNumpadInput(""); 
      }
    } else {
      setNumpadInput("");
    }
    setHasUserTyped(false); // Reset flag on action change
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
             {/* Removed the detailed Qty x Price line based on previous request */}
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
            disabled 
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
            disabled 
          >
            Price
          </NumpadButton>
          
          <NumpadButton onClick={() => { setNumpadInput(""); setHasUserTyped(false); }} className="bg-muted/50 hover:bg-muted">+/-</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("0")}>0</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit(".")} className="bg-muted/50 hover:bg-muted" disabled={activeNumpadAction === 'qty'}>.</NumpadButton>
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

