
"use client";

import { useState, useEffect } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { CreditCard, Delete, PlusCircle, ListChecks, Edit, Trash2, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import type { CartItem } from '@/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from '@/components/ui/input';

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
    cart,
    removeFromCart,
    updateCartItemQuantity,
    formatCurrency,
    startNewSale,
    pendingSales,
    activeSaleId,
    switchToSale,
    deletePendingSale,
    getActiveSaleName,
    renamePendingSale
  } = usePos();

  const [selectedCartItem, setSelectedCartItem] = useState<CartItem | null>(null);
  const [numpadInput, setNumpadInput] = useState<string>("");
  const [activeNumpadAction, setActiveNumpadAction] = useState<'qty' | 'price' | 'discount'>('qty');
  const [hasUserTyped, setHasUserTyped] = useState(false);

  const [saleToRename, setSaleToRename] = useState<{ id: string, currentName: string } | null>(null);
  const [newSaleNameInput, setNewSaleNameInput] = useState('');
  const [saleToDelete, setSaleToDelete] = useState<string | null>(null);


  useEffect(() => {
    if (selectedCartItem) {
      if (activeNumpadAction === 'qty' && !hasUserTyped) {
        if (numpadInput !== selectedCartItem.quantity.toString()) {
          setNumpadInput(selectedCartItem.quantity.toString());
        }
      } else if (activeNumpadAction !== 'qty' && !hasUserTyped) {
        // For other actions, clear if not typed, or set based on item if logic was there
        if (numpadInput !== "") {
          setNumpadInput(""); // Default clear for non-qty actions unless specific logic added
        }
      }
    } else { // No item selected
      if (numpadInput !== "") setNumpadInput("");
      if (hasUserTyped) setHasUserTyped(false); // Reset typing flag if no item selected
    }
  }, [selectedCartItem, activeNumpadAction, hasUserTyped, numpadInput]);


  useEffect(() => {
    if (!selectedCartItem || activeNumpadAction !== 'qty') {
      return; // Only apply if an item is selected and in 'qty' mode
    }

    // Avoid update if input is empty AND user hasn't explicitly typed (e.g. cleared by backspace)
    // This prevents removing item when input is programmatically cleared when item deselects
    if (numpadInput === "" && !hasUserTyped) {
      return;
    }

    const newQuantity = parseFloat(numpadInput);

    if (isNaN(newQuantity) && numpadInput !== "") { // If input is not a number but not empty (e.g. just a ".")
      return; // Don't update, wait for valid number
    }

    if (numpadInput !== "" && newQuantity <= 0) { // Explicitly set to 0 or negative means remove
      removeFromCart(selectedCartItem.id);
    } else if (numpadInput !== "" && newQuantity > 0) {
      if (newQuantity !== selectedCartItem.quantity) { // Only update if quantity actually changed
         updateCartItemQuantity(selectedCartItem.id, newQuantity);
      }
    } else if (numpadInput === "" && hasUserTyped) { // If input is actively cleared by user (backspace to empty)
      // For now, this means intent to remove if left empty. Could be changed to wait for '0'.
      removeFromCart(selectedCartItem.id);
    }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numpadInput, selectedCartItem, activeNumpadAction, hasUserTyped, updateCartItemQuantity, removeFromCart]);


  useEffect(() => {
    // Auto-select logic or handle deselection
    if (!selectedCartItem && cart.length > 0) {
      // If no item is selected, select the last one added
      const lastItem = cart[cart.length - 1];
      setSelectedCartItem(lastItem);
      setHasUserTyped(false); // Reset typing flag for new selection
    } else if (selectedCartItem && !cart.find(i => i.id === selectedCartItem.id)) {
      // If selected item is no longer in cart (e.g. deleted), deselect it
      setSelectedCartItem(null);
    } else if (selectedCartItem) {
      // If selected item exists, ensure its details are up-to-date
      // This is important if an external action changes the cart (e.g., AI suggestion added item)
      const currentItemInCart = cart.find(i => i.id === selectedCartItem.id);
      if (currentItemInCart && (currentItemInCart.quantity !== selectedCartItem.quantity || currentItemInCart.price !== selectedCartItem.price)) {
        setSelectedCartItem(currentItemInCart); // Update selected item with fresh data from cart
        // Decide if numpadInput should reset based on this. For now, let's assume user might be mid-edit.
        // If hasUserTyped is true, it means user was editing, so we probably shouldn't overwrite numpadInput.
        // If hasUserTyped is false, it's safer to update numpadInput.
        if (!hasUserTyped) {
          setNumpadInput(currentItemInCart.quantity.toString());
        }
      }
    }
  }, [cart, selectedCartItem, hasUserTyped]);


  const handleItemSelect = (item: CartItem) => {
    setSelectedCartItem(item);
    setNumpadInput(item.quantity.toString()); // Pre-fill numpad with current quantity
    setHasUserTyped(false); // Reset typing flag, as this is a pre-fill
  };

  const handleNumpadDigit = (digit: string) => {
    if (activeNumpadAction === 'qty') {
      if (digit === '.' && activeNumpadAction === 'qty') return; // No decimals for quantity

      setNumpadInput(prevNumpadInput => {
        // If user hasn't typed yet, and input is not empty (pre-filled), the first digit replaces.
        if (!hasUserTyped && prevNumpadInput !== "") {
          return digit;
        } else { // Otherwise, append.
          if (prevNumpadInput === "0" && digit !== ".") return digit; // Avoid "01", "02"
          if (prevNumpadInput.length >= 5 && activeNumpadAction === 'qty') return prevNumpadInput; // Max 5 digits for qty
          return prevNumpadInput + digit;
        }
      });
      setHasUserTyped(true); // User has started typing
    }
    // Add logic for 'price' or 'discount' if needed
  };

  const handleNumpadClearInput = () => { // This is the backspace/clear button
    setNumpadInput("");
    setHasUserTyped(true); // User actively cleared
  };

  const handleNumpadAction = (action: 'qty' | 'price' | 'discount') => {
    setActiveNumpadAction(action);
    // When action changes, if an item is selected, pre-fill numpad based on new action
    if (selectedCartItem) {
      if (action === 'qty') {
        setNumpadInput(selectedCartItem.quantity.toString());
      } else {
        setNumpadInput(""); // Clear for other actions for now
      }
    } else {
      setNumpadInput("");
    }
    setHasUserTyped(false); // Reset typing flag
  };

  const handleDeleteSelectedItem = () => { // This is the DEL button
    if (selectedCartItem) {
      removeFromCart(selectedCartItem.id);
      // SelectedCartItem will be set to null by the useEffect watching the cart
    }
  };

  const handleRenameSale = () => {
    if (saleToRename && newSaleNameInput.trim()) {
      renamePendingSale(saleToRename.id, newSaleNameInput.trim());
      setSaleToRename(null);
      setNewSaleNameInput('');
    }
  };

  const handleDeleteConfirmed = () => {
    if (saleToDelete) {
      deletePendingSale(saleToDelete);
      setSaleToDelete(null);
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxes = 0; // Assuming 0 tax for now

  if (cart.length === 0 && !selectedCartItem && pendingSales.length <=1 && pendingSales[0]?.items.length === 0) {
    return (
      <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col items-center justify-center text-center">
        <div className="mb-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="lg" className="w-full">
                <PlusCircle className="mr-2 h-5 w-5" />
                <span className="truncate" title={getActiveSaleName()}>{getActiveSaleName()}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
              <DropdownMenuLabel>Pending Sales</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup className="max-h-60 overflow-y-auto">
                {pendingSales.map((sale) => (
                  <DropdownMenuItem
                    key={sale.id}
                    onClick={() => switchToSale(sale.id)}
                    className={`flex justify-between items-center ${sale.id === activeSaleId ? 'bg-accent text-accent-foreground' : ''}`}
                  >
                    <span className="truncate flex-grow" title={sale.name}>{sale.name} ({sale.items.length} items)</span>
                    <div className="flex items-center shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={(e) => { e.stopPropagation(); setSaleToRename({ id: sale.id, currentName: sale.name }); setNewSaleNameInput(sale.name); }}
                        aria-label={`Rename ${sale.name}`}
                        disabled={pendingSales.length <= 1 && sale.id === activeSaleId && sale.items.length === 0}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-destructive hover:text-destructive"
                            onClick={(e) => { e.stopPropagation(); if (pendingSales.length > 1) setSaleToDelete(sale.id);}}
                            disabled={pendingSales.length <= 1}
                            aria-label={`Delete ${sale.name}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </AlertDialogTrigger>
                        {saleToDelete === sale.id && (
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirm Delete</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to discard "{sale.name}"? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel onClick={(e) => {e.stopPropagation(); setSaleToDelete(null);}}>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={(e) => {e.stopPropagation(); handleDeleteConfirmed();}} className="bg-destructive hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        )}
                      </AlertDialog>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
               <DropdownMenuSeparator />
                <DropdownMenuItem onClick={startNewSale}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Start New Sale
                </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-headline mb-2 text-primary">Your Cart is Empty</h3>
        <p className="text-sm text-muted-foreground">Add items from the list to get started.</p>
         {/* Rename Sale Dialog (Modal) */}
        {saleToRename && (
         <AlertDialog open={!!saleToRename} onOpenChange={() => { setSaleToRename(null); setNewSaleNameInput(''); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Rename Sale</AlertDialogTitle>
              <AlertDialogDescription>
                Enter a new name for "{saleToRename.currentName}".
              </AlertDialogDescription>
            </AlertDialogHeader>
            <Input
              value={newSaleNameInput}
              onChange={(e) => setNewSaleNameInput(e.target.value)}
              placeholder="New sale name"
              className="my-4"
              onKeyDown={(e) => { if (e.key === 'Enter') handleRenameSale();}}
            />
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRenameSale}>Save Name</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      </div>
    );
  }

  return (
    <div className="p-4 bg-card rounded-lg shadow h-full flex flex-col">
      <div className="mb-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="lg" className="w-full justify-start text-left">
              <PlusCircle className="mr-2 h-5 w-5" />
              <span className="truncate flex-grow" title={getActiveSaleName()}>{getActiveSaleName()}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-full min-w-[calc(100%-2rem)] sm:min-w-[300px]">
            <DropdownMenuLabel>Pending Sales</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup className="max-h-60 overflow-y-auto">
              {pendingSales.map((sale) => (
                <DropdownMenuItem
                  key={sale.id}
                  onClick={() => switchToSale(sale.id)}
                  className={`flex justify-between items-center ${sale.id === activeSaleId ? 'bg-accent text-accent-foreground' : ''}`}
                >
                  <span className="truncate flex-grow" title={sale.name}>{sale.name} ({sale.items.length} items)</span>
                  <div className="flex items-center shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={(e) => { e.stopPropagation(); setSaleToRename({ id: sale.id, currentName: sale.name }); setNewSaleNameInput(sale.name); }}
                      aria-label={`Rename ${sale.name}`}
                      disabled={pendingSales.length <= 1 && sale.id === activeSaleId && sale.items.length === 0}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                         <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={(e) => { e.stopPropagation(); if (pendingSales.length > 1) setSaleToDelete(sale.id);}}
                          disabled={pendingSales.length <= 1}
                          aria-label={`Delete ${sale.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      {saleToDelete === sale.id && (
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirm Delete</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to discard "{sale.name}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel onClick={(e) => {e.stopPropagation(); setSaleToDelete(null);}}>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={(e) => {e.stopPropagation(); handleDeleteConfirmed();}} className="bg-destructive hover:bg-destructive/90">
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      )}
                    </AlertDialog>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
             <DropdownMenuSeparator />
              <DropdownMenuItem onClick={startNewSale}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Start New Sale
              </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>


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
             {/* Removed the Qty X (mode) x Price/Unit line */}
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
            disabled // Discount functionality not implemented
          >
            %
          </NumpadButton>

          <NumpadButton onClick={() => handleNumpadDigit("7")}>7</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("8")}>8</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("9")}>9</NumpadButton>
          <NumpadButton
            onClick={handleDeleteSelectedItem} // DEL button
            variant="destructive"
            className="bg-destructive/80 hover:bg-destructive"
          >
            DEL
          </NumpadButton>

          <NumpadButton onClick={() => { setNumpadInput("0"); setHasUserTyped(true); }} className="bg-muted/50 hover:bg-muted">+/-</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit("0")}>0</NumpadButton>
          <NumpadButton onClick={() => handleNumpadDigit(".")} className="bg-muted/50 hover:bg-muted" disabled={activeNumpadAction === 'qty'}>.</NumpadButton>
          <NumpadButton
            onClick={handleNumpadClearInput} // Clear input button (Backspace icon)
            variant="outline"
            className="border-destructive text-destructive hover:bg-destructive/10"
          >
            <Delete className="h-5 w-5" /> {/* Changed from Backspace to Delete */}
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

      {/* Rename Sale Dialog (Modal) - kept from AppHeader logic */}
      {saleToRename && (
         <AlertDialog open={!!saleToRename} onOpenChange={() => { setSaleToRename(null); setNewSaleNameInput(''); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Rename Sale</AlertDialogTitle>
              <AlertDialogDescription>
                Enter a new name for "{saleToRename.currentName}".
              </AlertDialogDescription>
            </AlertDialogHeader>
            <Input
              value={newSaleNameInput}
              onChange={(e) => setNewSaleNameInput(e.target.value)}
              placeholder="New sale name"
              className="my-4"
              onKeyDown={(e) => { if (e.key === 'Enter') handleRenameSale();}}
            />
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRenameSale}>Save Name</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
