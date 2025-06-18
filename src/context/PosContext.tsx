
"use client";

import type { Item, Category, CartItem, Sale, PosContextType, PendingSale } from '@/types';
import { MOCK_CATEGORIES, MOCK_ITEMS, MOCK_INITIAL_SALES_HISTORY } from '@/lib/mock-data';
import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from 'uuid'; // For generating unique IDs

const PosContext = createContext<PosContextType | undefined>(undefined);

export const PosProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Item[]>(MOCK_ITEMS);
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [salesHistory, setSalesHistory] = useState<Sale[]>(MOCK_INITIAL_SALES_HISTORY);
  const [selectedCategory, _setSelectedCategory] = useState<string | null>(null);
  const [hasActiveCategorySelection, setHasActiveCategorySelection] = useState<boolean>(false);
  const { toast } = useToast();

  // Multi-sale state
  const [pendingSales, setPendingSales] = useState<PendingSale[]>(() => {
    const initialSaleId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
    return [{ id: initialSaleId, name: 'Order 1', items: [], createdAt: new Date().toISOString() }];
  });
  const [activeSaleId, setActiveSaleId] = useState<string | null>(pendingSales[0].id);
  
  // `cart` will now reflect the items of the `activeSaleId` from `pendingSales`
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    if (activeSaleId) {
        const currentActiveSale = pendingSales.find(s => s.id === activeSaleId);
        if (currentActiveSale) {
            setCart(currentActiveSale.items);
        } else {
            // Active sale ID is invalid (e.g., was deleted), switch to first available or create new
            if (pendingSales.length > 0) {
                setActiveSaleId(pendingSales[0].id);
            } else {
                const newInitialSaleId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
                const newSale = { id: newInitialSaleId, name: 'Order 1', items: [], createdAt: new Date().toISOString() };
                setPendingSales([newSale]);
                setActiveSaleId(newSale.id);
            }
        }
    } else if (pendingSales.length > 0) { // No activeSaleId, but sales exist, activate the first one
        setActiveSaleId(pendingSales[0].id);
    } else { // No activeSaleId and no sales, create a default one
        const newInitialSaleId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
        const newSale = { id: newInitialSaleId, name: 'Order 1', items: [], createdAt: new Date().toISOString() };
        setPendingSales([newSale]);
        setActiveSaleId(newSale.id);
    }
  }, [activeSaleId, pendingSales]);


  const formatCurrency = (amount: number): string => {
    if (typeof amount !== 'number' || isNaN(amount)) {
      return '₹0.00';
    }
    // Manually prepend '₹' and use toLocaleString for number formatting only
    const numberPart = amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `₹${numberPart}`;
  };

  const historicalSalesDataString = useMemo(() => {
    const aiFriendlySales = salesHistory.map(sale => ({
      orderId: sale.id,
      items: sale.items.map(item => item.name),
      date: new Date(sale.date).toISOString().split('T')[0],
    }));
    return JSON.stringify(aiFriendlySales);
  }, [salesHistory]);

  // --- Item and Category Management (Unaffected by multi-sale directly) ---
  const addItemToContext = useCallback((item: Item) => {
    setItems(prevItems => [...prevItems, { ...item, id: item.id || uuidv4() }]);
    toast({ title: "Success", description: `${item.name} added to products.` });
  }, [toast]);

  const editItemInContext = useCallback((updatedItem: Item) => {
    setItems(prevItems => prevItems.map(item => item.id === updatedItem.id ? updatedItem : item));
    toast({ title: "Item Updated", description: `${updatedItem.name} has been updated.` });
  }, [toast]);

  const deleteItemFromContext = useCallback((itemId: string) => {
    const itemToDelete = items.find(i => i.id === itemId);
    setItems(prevItems => prevItems.filter(item => item.id !== itemId));
    // Also remove from ALL pending sales' carts
    setPendingSales(prevSales => prevSales.map(sale => ({
        ...sale,
        items: sale.items.filter(cartItem => cartItem.id !== itemId)
    })));
    toast({ title: "Item Deleted", description: `${itemToDelete ? itemToDelete.name : 'Item'} has been removed from products and all pending sales.` });
  }, [toast, items]);

  const addCategoryToContext = useCallback((category: Category) => {
    setCategories(prevCategories => [...prevCategories, { ...category, id: category.id || uuidv4() }]);
    toast({ title: "Success", description: `Category ${category.name} added.` });
  }, [toast]);

  const deleteCategory = useCallback((categoryId: string) => {
    const categoryToDelete = categories.find(cat => cat.id === categoryId);
    if (!categoryToDelete) {
      toast({ variant: "destructive", title: "Error", description: "Category not found." });
      return;
    }
    setCategories(prevCategories => prevCategories.filter(cat => cat.id !== categoryId));
    if (selectedCategory === categoryId) {
        _setSelectedCategory(null);
        setHasActiveCategorySelection(false);
    }
    toast({ title: "Category Deleted", description: `Category "${categoryToDelete.name}" has been deleted.` });
  }, [toast, categories, selectedCategory]);

  const getItemById = useCallback((itemId: string): Item | undefined => {
    return items.find(item => item.id === itemId);
  }, [items]);

  const setSelectedCategory = useCallback((categoryId: string | null) => {
    _setSelectedCategory(categoryId);
    setHasActiveCategorySelection(true);
  }, []);

  // --- Multi-Sale Specific Functions ---
  const getActiveSaleName = useCallback((): string => {
    if (!activeSaleId) return "No Active Order";
    const currentSale = pendingSales.find(s => s.id === activeSaleId);
    return currentSale ? currentSale.name : "Unnamed Order";
  }, [activeSaleId, pendingSales]);

  const startNewSale = useCallback((): string => {
    const newSaleId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
    let newOrderNumber = 1;
    const orderNumbers = pendingSales
        .map(s => {
            const match = s.name.match(/^Order (\d+)$/);
            return match ? parseInt(match[1], 10) : 0;
        })
        .filter(n => n > 0)
        .sort((a, b) => a - b);

    if (orderNumbers.length > 0) {
        newOrderNumber = orderNumbers[orderNumbers.length - 1] + 1;
    }
    
    if (newOrderNumber === 1 && pendingSales.some(s => s.name === "Order 1")) {
       let maxNum = 0;
       pendingSales.forEach(s => {
         const match = s.name.match(/^Order (\d+)$/);
         if (match) {
           const num = parseInt(match[1], 10);
           if (num > maxNum) maxNum = num;
         }
       });
       newOrderNumber = maxNum + 1;
    }

    const newSaleName = `Order ${newOrderNumber}`;

    const newSale: PendingSale = {
        id: newSaleId,
        name: newSaleName,
        items: [],
        createdAt: new Date().toISOString(),
    };

    setPendingSales(prev => [...prev, newSale]);
    setActiveSaleId(newSaleId);

    toast({ title: "New Order Started", description: `Switched to ${newSale.name}.` });
    return newSaleId;
  }, [pendingSales, toast]);

  const switchToSale = useCallback((saleId: string) => {
    if (saleId === activeSaleId) return;

    const saleToSwitchTo = pendingSales.find(s => s.id === saleId);
    if (saleToSwitchTo) {
        setActiveSaleId(saleId);
        toast({ title: "Switched Order", description: `Now viewing ${saleToSwitchTo.name}.` });
    } else {
        toast({ variant: "destructive", title: "Error", description: "Order not found." });
    }
  }, [activeSaleId, pendingSales, toast]);
  
  const deletePendingSale = useCallback((saleIdToDelete: string) => {
    setPendingSales(prevSales => {
        if (prevSales.length <= 1) {
            toast({ variant: "destructive", title: "Cannot Delete", description: "Cannot delete the last pending order." });
            return prevSales;
        }

        const saleBeingDeleted = prevSales.find(s => s.id === saleIdToDelete);
        const updatedSales = prevSales.filter(s => s.id !== saleIdToDelete);

        if (activeSaleId === saleIdToDelete) {
            setActiveSaleId(updatedSales.length > 0 ? updatedSales[0].id : null);
        }
        toast({ title: "Order Discarded", description: `Pending order "${saleBeingDeleted?.name || 'Unknown'}" discarded.` });
        return updatedSales;
    });
  }, [activeSaleId, toast]);


  const renamePendingSale = useCallback((saleIdToRename: string, newName: string) => {
    const trimmedName = newName.trim();
    if (!trimmedName) {
        toast({ variant: "destructive", title: "Error", description: "Order name cannot be empty." });
        return;
    }
    setPendingSales(prev =>
        prev.map(sale =>
            sale.id === saleIdToRename ? { ...sale, name: trimmedName } : sale
        )
    );
    toast({ title: "Order Renamed", description: `Order renamed to "${trimmedName}".` });
  }, [toast]);

  // --- Cart Operations (now act on the active pending sale) ---
  const updateActiveSaleItems = useCallback((newItemsForActiveSale: CartItem[]) => {
    setPendingSales(prevPendingSales =>
        prevPendingSales.map(ps =>
            ps.id === activeSaleId ? { ...ps, items: newItemsForActiveSale } : ps
        )
    );
  }, [activeSaleId]);


  const addToCart = useCallback((item: Item, quantity: number) => {
    if (!activeSaleId) {
        toast({ variant: "destructive", title: "Error", description: "No active order." }); return;
    }
    if (quantity <= 0) {
      toast({ variant: "destructive", title: "Invalid Quantity", description: "Quantity must be > 0." }); return;
    }
    
    const currentActiveSaleItems = pendingSales.find(s => s.id === activeSaleId)?.items || [];
    let newItems;
    const existingItem = currentActiveSaleItems.find(cartItem => cartItem.id === item.id);

    if (existingItem) {
        newItems = currentActiveSaleItems.map(cartItem =>
            cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + quantity }
            : cartItem
        );
    } else {
        newItems = [...currentActiveSaleItems, { ...item, quantity }];
    }
    updateActiveSaleItems(newItems);
    toast({ title: "Added to Cart", description: `${quantity} x ${item.name} added to ${getActiveSaleName()}.` });
  }, [activeSaleId, pendingSales, toast, getActiveSaleName, updateActiveSaleItems]);

  const removeFromCart = useCallback((itemId: string) => {
    if (!activeSaleId) return;
    const currentActiveSaleItems = pendingSales.find(s => s.id === activeSaleId)?.items || [];
    const itemToRemove = currentActiveSaleItems.find(cartItem => cartItem.id === itemId);
    const newItems = currentActiveSaleItems.filter(item => item.id !== itemId);
    updateActiveSaleItems(newItems);
    if (itemToRemove) {
        toast({ title: "Item Removed", description: `${itemToRemove.name} removed from ${getActiveSaleName()}.` });
    }
  }, [activeSaleId, pendingSales, toast, getActiveSaleName, updateActiveSaleItems]);

  const updateCartItemQuantity = useCallback((itemId: string, quantity: number) => {
    if (!activeSaleId) return;
     if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    const currentActiveSaleItems = pendingSales.find(s => s.id === activeSaleId)?.items || [];
    const newItems = currentActiveSaleItems.map(item =>
        item.id === itemId ? { ...item, quantity } : item
    );
    updateActiveSaleItems(newItems);
  }, [activeSaleId, pendingSales, removeFromCart, updateActiveSaleItems]);

  const clearCart = useCallback(() => { // Clears items of the active pending sale
    if (!activeSaleId) return;
    updateActiveSaleItems([]);
    toast({ title: "Cart Cleared", description: `${getActiveSaleName()}'s items cleared.` });
  }, [activeSaleId, toast, getActiveSaleName, updateActiveSaleItems]);

  const completeSale = useCallback((): string | null => {
    if (!activeSaleId) {
        toast({ variant: "destructive", title: "Error", description: "No active order to complete." }); return null;
    }
    const activeSaleInstance = pendingSales.find(s => s.id === activeSaleId);
    if (!activeSaleInstance || activeSaleInstance.items.length === 0) {
      toast({ variant: "destructive", title: "Empty Cart", description: "Cannot complete order for an empty cart." }); return null;
    }

    const totalAmount = activeSaleInstance.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const newSaleRecord: Sale = {
      id: activeSaleInstance.id, 
      items: [...activeSaleInstance.items],
      totalAmount,
      date: new Date().toISOString(),
    };
    setSalesHistory(prevHistory => [newSaleRecord, ...prevHistory]);
    
    const completedSaleName = activeSaleInstance.name;
    
    setPendingSales(prev => {
        const updatedSales = prev.filter(s => s.id !== activeSaleId);
        if (updatedSales.length > 0) {
            setActiveSaleId(updatedSales[0].id);
        } else {
            const newInitialSaleId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
            const newDefaultSale: PendingSale = { id: newInitialSaleId, name: 'Order 1', items: [], createdAt: new Date().toISOString() };
            setActiveSaleId(newDefaultSale.id);
            return [newDefaultSale]; 
        }
        return updatedSales;
    });

    toast({ title: "Order Completed!", description: `${completedSaleName} recorded. Total: ${formatCurrency(totalAmount)}` });
    return newSaleRecord.id;
  }, [activeSaleId, pendingSales, formatCurrency, toast]);


  return (
    <PosContext.Provider
      value={{
        items,
        categories,
        cart, 
        salesHistory,
        historicalSalesDataString,
        addItemToContext,
        editItemInContext,
        deleteItemFromContext,
        addCategoryToContext,
        deleteCategory,
        addToCart,
        removeFromCart,
        updateCartItemQuantity,
        clearCart,
        completeSale,
        selectedCategory,
        setSelectedCategory,
        hasActiveCategorySelection,
        formatCurrency,
        getItemById,
        pendingSales,
        activeSaleId,
        startNewSale,
        switchToSale,
        deletePendingSale,
        renamePendingSale,
        getActiveSaleName,
      }}
    >
      {children}
    </PosContext.Provider>
  );
};

export const usePos = (): PosContextType => {
  const context = useContext(PosContext);
  if (context === undefined) {
    throw new Error('usePos must be used within a PosProvider');
  }
  return context;
};

