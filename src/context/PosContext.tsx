
"use client";

import type { Item, Category, CartItem, Sale } from '@/types';
import { MOCK_CATEGORIES, MOCK_ITEMS, MOCK_INITIAL_SALES_HISTORY } from '@/lib/mock-data';
import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo } from 'react';
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from 'uuid'; // For generating unique IDs

interface PosContextType {
  items: Item[];
  categories: Category[];
  cart: CartItem[];
  salesHistory: Sale[];
  historicalSalesDataString: string;
  addItemToContext: (item: Item) => void;
  editItemInContext: (item: Item) => void;
  addCategoryToContext: (category: Category) => void;
  deleteCategory: (categoryId: string) => void; // Added deleteCategory
  addToCart: (item: Item, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  updateCartItemQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  completeSale: () => string | null; // Returns sale ID or null
  selectedCategory: string | null;
  setSelectedCategory: (categoryId: string | null) => void;
  hasActiveCategorySelection: boolean; 
  formatCurrency: (amount: number) => string;
  getItemById: (itemId: string) => Item | undefined;
}

const PosContext = createContext<PosContextType | undefined>(undefined);

export const PosProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Item[]>(MOCK_ITEMS);
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [salesHistory, setSalesHistory] = useState<Sale[]>(MOCK_INITIAL_SALES_HISTORY);
  const [selectedCategory, _setSelectedCategory] = useState<string | null>(null); 
  const [hasActiveCategorySelection, setHasActiveCategorySelection] = useState<boolean>(false);
  const { toast } = useToast();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  };

  const historicalSalesDataString = useMemo(() => {
    const aiFriendlySales = salesHistory.map(sale => ({
      orderId: sale.id,
      items: sale.items.map(item => item.name),
      date: new Date(sale.date).toISOString().split('T')[0], 
    }));
    return JSON.stringify(aiFriendlySales);
  }, [salesHistory]);

  const addItemToContext = useCallback((item: Item) => {
    setItems(prevItems => [...prevItems, { ...item, id: item.id || uuidv4() }]);
    toast({ title: "Success", description: `${item.name} added to products.` });
  }, [toast]);

  const editItemInContext = useCallback((updatedItem: Item) => {
    setItems(prevItems => prevItems.map(item => item.id === updatedItem.id ? updatedItem : item));
    toast({ title: "Item Updated", description: `${updatedItem.name} has been updated.` });
  }, [toast]);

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
    // If the deleted category was selected, reset selection
    if (selectedCategory === categoryId) {
        _setSelectedCategory(null);
        setHasActiveCategorySelection(false); // Reset active selection too
    }
    toast({ title: "Category Deleted", description: `Category "${categoryToDelete.name}" has been deleted.` });
  }, [toast, categories, selectedCategory]);

  const addToCart = useCallback((item: Item, quantity: number) => {
    if (quantity <= 0) {
      toast({ variant: "destructive", title: "Invalid Quantity", description: "Quantity must be greater than zero." });
      return;
    }
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.id === item.id);
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + quantity }
            : cartItem
        );
      }
      return [...prevCart, { ...item, quantity }];
    });
    toast({ title: "Added to Cart", description: `${quantity} x ${item.name} added.` });
  }, [toast]);

  const removeFromCart = useCallback((itemId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== itemId));
    toast({ title: "Item Removed", description: "Item removed from cart." });
  }, [toast]);

  const updateCartItemQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
    toast({ title: "Cart Cleared", description: "Current sale has been cleared." });
  }, [toast]);

  const completeSale = useCallback((): string | null => {
    if (cart.length === 0) {
      toast({ variant: "destructive", title: "Empty Cart", description: "Cannot complete sale with an empty cart." });
      return null;
    }
    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const newSale: Sale = {
      id: `SALE-${uuidv4().substring(0,8).toUpperCase()}`,
      items: [...cart],
      totalAmount,
      date: new Date().toISOString(),
    };
    setSalesHistory(prevHistory => [newSale, ...prevHistory]);
    clearCart();
    toast({ title: "Sale Completed!", description: `Sale ${newSale.id} recorded. Total: ${formatCurrency(totalAmount)}` });
    return newSale.id;
  }, [cart, clearCart, toast, formatCurrency]);

  const getItemById = useCallback((itemId: string): Item | undefined => {
    return items.find(item => item.id === itemId);
  }, [items]);

  const setSelectedCategory = useCallback((categoryId: string | null) => {
    _setSelectedCategory(categoryId);
    setHasActiveCategorySelection(true); 
  }, []);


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
        addCategoryToContext,
        deleteCategory, // Expose deleteCategory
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

