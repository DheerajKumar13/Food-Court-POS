
"use client";

import type { Item, Category, CartItem, Sale, PosContextType, PendingSale, ThemeSetting } from '@/types';
import { MOCK_CATEGORIES, MOCK_ITEMS, MOCK_INITIAL_SALES_HISTORY } from '@/lib/mock-data';
import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo, useEffect, useRef } from 'react';
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from 'uuid'; // For generating unique IDs

const PosContext = createContext<PosContextType | undefined>(undefined);

const COMPANY_NAME_STORAGE_KEY = 'lorvenPosCompanyName';
const COMPANY_ADDRESS_STORAGE_KEY = 'lorvenPosCompanyAddress';
const THEME_STORAGE_KEY = 'lorvenPosTheme';
const IS_TAX_ENABLED_STORAGE_KEY = 'lorvenPosIsTaxEnabled';
const TAX_RATE_STORAGE_KEY = 'lorvenPosTaxRate';
const IS_TOKEN_SYSTEM_ENABLED_STORAGE_KEY = 'lorvenPosIsTokenSystemEnabled';

const DEFAULT_COMPANY_NAME = 'LorvenPOS';
const DEFAULT_COMPANY_ADDRESS = '123 Tech Lane, Innovation City, 45678';
const DEFAULT_TAX_RATE = 0.08; // 8%

export const PosProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Item[]>(MOCK_ITEMS);
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [salesHistory, setSalesHistory] = useState<Sale[]>(MOCK_INITIAL_SALES_HISTORY);
  const [selectedCategory, _setSelectedCategory] = useState<string | null>(null);
  const [hasActiveCategorySelection, setHasActiveCategorySelection] = useState<boolean>(false);
  const { toast } = useToast();

  const [companyName, setCompanyNameState] = useState<string>(DEFAULT_COMPANY_NAME);
  const [companyAddress, setCompanyAddressState] = useState<string>(DEFAULT_COMPANY_ADDRESS);
  const [theme, setThemeState] = useState<ThemeSetting>('system');
  const [isTaxEnabled, setIsTaxEnabledState] = useState<boolean>(false);
  const [taxRate, setTaxRateState] = useState<number>(DEFAULT_TAX_RATE);
  const [isTokenSystemEnabled, setIsTokenSystemEnabledState] = useState<boolean>(false);


  // Effect for Company Info
  useEffect(() => {
    const storedCompanyName = localStorage.getItem(COMPANY_NAME_STORAGE_KEY);
    if (storedCompanyName) {
      setCompanyNameState(storedCompanyName);
    }
    const storedCompanyAddress = localStorage.getItem(COMPANY_ADDRESS_STORAGE_KEY);
    if (storedCompanyAddress) {
      setCompanyAddressState(storedCompanyAddress);
    }
  }, []);

  // Effect for Theme
   useEffect(() => {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY) as ThemeSetting | null;
    if (storedTheme && ['light', 'dark', 'system'].includes(storedTheme)) {
      setThemeState(storedTheme);
    }
  }, []);

  // Effect for Tax Settings
  useEffect(() => {
    const storedIsTaxEnabled = localStorage.getItem(IS_TAX_ENABLED_STORAGE_KEY);
    if (storedIsTaxEnabled !== null) {
      setIsTaxEnabledState(JSON.parse(storedIsTaxEnabled));
    }
    const storedTaxRate = localStorage.getItem(TAX_RATE_STORAGE_KEY);
    if (storedTaxRate !== null) {
      const rate = parseFloat(storedTaxRate);
      if (!isNaN(rate)) {
        setTaxRateState(rate);
      }
    }
  }, []);

  // Effect for Token System Setting
  useEffect(() => {
    const storedIsTokenSystemEnabled = localStorage.getItem(IS_TOKEN_SYSTEM_ENABLED_STORAGE_KEY);
    if (storedIsTokenSystemEnabled !== null) {
      setIsTokenSystemEnabledState(JSON.parse(storedIsTokenSystemEnabled));
    }
  }, []);


  useEffect(() => {
    const root = window.document.documentElement;
  
    const applyThemeClasses = (effectiveTheme: 'light' | 'dark') => {
      root.classList.remove('light', 'dark');
      root.classList.add(effectiveTheme);
    };
  
    const updateTheme = () => {
      if (theme === 'light') {
        applyThemeClasses('light');
      } else if (theme === 'dark') {
        applyThemeClasses('dark');
      } else { // theme === 'system'
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
          applyThemeClasses('dark');
        } else {
          applyThemeClasses('light');
        }
      }
    };
  
    updateTheme(); 
  
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const systemThemeChangeHandler = () => {
      if (theme === 'system') {
        updateTheme();
      }
    };
  
    mediaQuery.addEventListener('change', systemThemeChangeHandler);
  
    return () => {
      mediaQuery.removeEventListener('change', systemThemeChangeHandler);
    };
  }, [theme]);


  const setCompanyName = useCallback((name: string) => {
    const newName = name.trim() === "" ? DEFAULT_COMPANY_NAME : name;
    setCompanyNameState(newName);
    localStorage.setItem(COMPANY_NAME_STORAGE_KEY, newName);
    toast({ title: "Company Name Updated", description: `Set to ${newName}` });
  }, [toast]);
  
  const setCompanyAddress = useCallback((address: string) => {
    const newAddress = address.trim() === "" ? DEFAULT_COMPANY_ADDRESS : address;
    setCompanyAddressState(newAddress);
    localStorage.setItem(COMPANY_ADDRESS_STORAGE_KEY, newAddress);
    toast({ title: "Company Address Updated" });
  }, [toast]);


  const setTheme = useCallback((newTheme: ThemeSetting) => {
    setThemeState(newTheme);
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    toast({ title: "Theme Updated", description: `Theme set to ${newTheme.charAt(0).toUpperCase() + newTheme.slice(1)}.` });
  }, [toast]);

  const setIsTaxEnabled = useCallback((enabled: boolean) => {
    setIsTaxEnabledState(enabled);
    localStorage.setItem(IS_TAX_ENABLED_STORAGE_KEY, JSON.stringify(enabled));
    toast({ title: "Tax Setting Updated", description: `Sales tax ${enabled ? 'enabled' : 'disabled'}.` });
  }, [toast]);

  const setTaxRate = useCallback((rate: number) => {
    // Assuming rate is passed as decimal, e.g., 0.08 for 8%
    if (isNaN(rate) || rate < 0 || rate > 1) {
        toast({ variant: "destructive", title: "Invalid Tax Rate", description: "Rate must be between 0 and 1 (e.g., 0.08 for 8%)." });
        return;
    }
    setTaxRateState(rate);
    localStorage.setItem(TAX_RATE_STORAGE_KEY, rate.toString());
    toast({ title: "Tax Rate Updated", description: `Sales tax rate set to ${(rate * 100).toFixed(2)}%.` });
  }, [toast]);

  const setIsTokenSystemEnabled = useCallback((enabled: boolean) => {
    setIsTokenSystemEnabledState(enabled);
    localStorage.setItem(IS_TOKEN_SYSTEM_ENABLED_STORAGE_KEY, JSON.stringify(enabled));
    toast({ title: "Token System Updated", description: `Token system ${enabled ? 'enabled' : 'disabled'}.` });
  }, [toast]);


  const saleNameCounterRef = useRef(100); 

  const [pendingSales, setPendingSales] = useState<PendingSale[]>(() => {
    const initialSaleName = saleNameCounterRef.current.toString();
    saleNameCounterRef.current++; 
    const initialSaleId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
    return [{ id: initialSaleId, name: initialSaleName, items: [], createdAt: new Date().toISOString() }];
  });
  const [activeSaleId, setActiveSaleId] = useState<string | null>(pendingSales[0].id);
  
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    if (activeSaleId) {
        const currentActiveSale = pendingSales.find(s => s.id === activeSaleId);
        if (currentActiveSale) {
            setCart(currentActiveSale.items);
        } else {
            if (pendingSales.length > 0) {
                setActiveSaleId(pendingSales[0].id);
            } else {
                const newInitialSaleId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
                const newSaleName = saleNameCounterRef.current.toString();
                saleNameCounterRef.current++;
                const newSale = { id: newInitialSaleId, name: newSaleName, items: [], createdAt: new Date().toISOString() };
                setPendingSales([newSale]);
                setActiveSaleId(newSale.id);
            }
        }
    } else if (pendingSales.length > 0) { 
        setActiveSaleId(pendingSales[0].id);
    } else { 
        const newInitialSaleId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
        const newSaleName = saleNameCounterRef.current.toString();
        saleNameCounterRef.current++;
        const newSale = { id: newInitialSaleId, name: newSaleName, items: [], createdAt: new Date().toISOString() };
        setPendingSales([newSale]);
        setActiveSaleId(newSale.id);
    }
  }, [activeSaleId, pendingSales]);


  const formatCurrency = (amount: number): string => {
    if (typeof amount !== 'number' || isNaN(amount)) {
        return '₹0.00';
    }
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

  const getActiveSaleName = useCallback((): string => {
    if (!activeSaleId) return "N/A";
    const currentSale = pendingSales.find(s => s.id === activeSaleId);
    return currentSale ? currentSale.name : "N/A";
  }, [activeSaleId, pendingSales]);

  const startNewSale = useCallback((): string => {
    const newSaleId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
    
    const newSaleName = saleNameCounterRef.current.toString();
    saleNameCounterRef.current++;

    const newSale: PendingSale = {
        id: newSaleId,
        name: newSaleName,
        items: [],
        createdAt: new Date().toISOString(),
    };

    setPendingSales(prev => [...prev, newSale]);
    setActiveSaleId(newSaleId);

    toast({ title: "New Order Started", description: `Switched to Order ${newSale.name}.` });
    return newSaleId;
  }, [toast]);

  const switchToSale = useCallback((saleId: string) => {
    if (saleId === activeSaleId) return;

    const saleToSwitchTo = pendingSales.find(s => s.id === saleId);
    if (saleToSwitchTo) {
        setActiveSaleId(saleId);
        toast({ title: "Switched Order", description: `Now viewing Order ${saleToSwitchTo.name}.` });
    } else {
        toast({ variant: "destructive", title: "Error", description: "Order not found." });
    }
  }, [activeSaleId, pendingSales, toast]);
  
  const deletePendingSale = useCallback((saleIdToDelete: string) => {
    if (pendingSales.length <= 1) {
      toast({ variant: "destructive", title: "Cannot Delete", description: "Cannot delete the last pending order." });
      return;
    }
  
    const saleBeingDeleted = pendingSales.find(s => s.id === saleIdToDelete);
    if (!saleBeingDeleted) return;
  
    const updatedSales = pendingSales.filter(s => s.id !== saleIdToDelete);
    setPendingSales(updatedSales);
  
    if (activeSaleId === saleIdToDelete) {
      // Find the next sale to activate. If the deleted one was last, activate the new last one.
      const indexBeingDeleted = pendingSales.findIndex(s => s.id === saleIdToDelete);
      const nextActiveSale = updatedSales[indexBeingDeleted] || updatedSales[updatedSales.length - 1] || updatedSales[0];
      setActiveSaleId(nextActiveSale ? nextActiveSale.id : null);
    }
    
    toast({ title: "Order Discarded", description: `Pending order "${saleBeingDeleted.name}" discarded.` });
  }, [activeSaleId, pendingSales, toast]);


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
    toast({ title: "Added to Cart", description: `${quantity} x ${item.name} added to Order ${getActiveSaleName()}.` });
  }, [activeSaleId, pendingSales, toast, getActiveSaleName, updateActiveSaleItems]);

  const removeFromCart = useCallback((itemId: string) => {
    if (!activeSaleId) return;
    const currentActiveSaleItems = pendingSales.find(s => s.id === activeSaleId)?.items || [];
    const itemToRemove = currentActiveSaleItems.find(cartItem => cartItem.id === itemId);
    const newItems = currentActiveSaleItems.filter(item => item.id !== itemId);
    updateActiveSaleItems(newItems);
    if (itemToRemove) {
        toast({ title: "Item Removed", description: `${itemToRemove.name} removed from Order ${getActiveSaleName()}.` });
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

  const clearCart = useCallback(() => { 
    if (!activeSaleId) return;
    updateActiveSaleItems([]);
    toast({ title: "Cart Cleared", description: `Order ${getActiveSaleName()}'s items cleared.` });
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
            const newSaleName = saleNameCounterRef.current.toString();
            saleNameCounterRef.current++;
            const newDefaultSale: PendingSale = { id: newInitialSaleId, name: newSaleName, items: [], createdAt: new Date().toISOString() };
            setActiveSaleId(newDefaultSale.id);
            return [newDefaultSale]; 
        }
        return updatedSales;
    });

    toast({ title: "Order Completed!", description: `Order ${completedSaleName} recorded. Total: ${formatCurrency(totalAmount)}` });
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
        companyName,
        setCompanyName,
        companyAddress,
        setCompanyAddress,
        theme,
        setTheme,
        isTaxEnabled,
        setIsTaxEnabled,
        taxRate,
        setTaxRate,
        isTokenSystemEnabled,
        setIsTokenSystemEnabled,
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
