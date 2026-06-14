
"use client";

import type { Item, Category, CartItem, Sale, PosContextType, PendingSale, ThemeSetting, CsvMapping, MappingEntry } from '@/types';
import { MOCK_CATEGORIES, MOCK_ITEMS, MOCK_INITIAL_SALES_HISTORY } from '@/lib/mock-data';
import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo, useEffect, useRef } from 'react';
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from 'uuid'; 
import { sendDailyReport } from '@/ai/flows/send-daily-report';

const PosContext = createContext<PosContextType | undefined>(undefined);

const COMPANY_NAME_STORAGE_KEY = 'lorvenPosCompanyName';
const COMPANY_ADDRESS_STORAGE_KEY = 'lorvenPosCompanyAddress';
const COMPANY_PHONE_STORAGE_KEY = 'lorvenPosCompanyPhone';
const REPORT_EMAILS_STORAGE_KEY = 'lorvenPosReportEmails';
const IS_DAILY_REPORT_ENABLED_STORAGE_KEY = 'lorvenPosIsDailyReportEnabled';
const DAILY_REPORT_TIME_STORAGE_KEY = 'lorvenPosDailyReportTime';
const THEME_STORAGE_KEY = 'lorvenPosTheme';
const IS_TAX_ENABLED_STORAGE_KEY = 'lorvenPosIsTaxEnabled';
const TAX_RATE_STORAGE_KEY = 'lorvenPosTaxRate';
const UPI_ID_STORAGE_KEY = 'lorvenPosUpiId';
const IS_TOKEN_SYSTEM_ENABLED_STORAGE_KEY = 'lorvenPosIsTokenSystemEnabled';
const CSV_MAPPING_STORAGE_KEY = 'lorvenPosCsvMapping';

const DEFAULT_COMPANY_NAME = 'LorvenPOS';
const DEFAULT_COMPANY_ADDRESS = '123 Tech Lane, Innovation City, 45678';
const DEFAULT_COMPANY_PHONE = '';
const DEFAULT_TAX_RATE = 0.08;
const DEFAULT_UPI_ID = 'your-upi-id@example';
const DEFAULT_REPORT_TIME = '20:00';

const DEFAULT_CSV_MAPPING: CsvMapping = [
  { id: '1', field: 'name', header: 'name' },
  { id: '2', field: 'category', header: 'category_id' },
  { id: '3', field: 'price', header: 'price' }
];

export const PosProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Item[]>(MOCK_ITEMS);
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [salesHistory, setSalesHistory] = useState<Sale[]>(MOCK_INITIAL_SALES_HISTORY);
  const [selectedCategory, _setSelectedCategory] = useState<string | null>(null);
  const [hasActiveCategorySelection, setHasActiveCategorySelection] = useState<boolean>(false);
  const { toast } = useToast();

  const [companyName, setCompanyNameState] = useState<string>(DEFAULT_COMPANY_NAME);
  const [companyAddress, setCompanyAddressState] = useState<string>(DEFAULT_COMPANY_ADDRESS);
  const [companyPhone, setCompanyPhoneState] = useState<string>(DEFAULT_COMPANY_PHONE);
  const [reportEmails, setReportEmailsState] = useState<string>('');
  const [isDailyReportEnabled, setIsDailyReportEnabledState] = useState<boolean>(false);
  const [dailyReportTime, setDailyReportTimeState] = useState<string>(DEFAULT_REPORT_TIME);
  
  const [theme, setThemeState] = useState<ThemeSetting>('system');
  const [isTaxEnabled, setIsTaxEnabledState] = useState<boolean>(false);
  const [taxRate, setTaxRateState] = useState<number>(DEFAULT_TAX_RATE);
  const [upiId, setUpiIdState] = useState<string>(DEFAULT_UPI_ID);
  const [isTokenSystemEnabled, setIsTokenSystemEnabledState] = useState<boolean>(false);
  const [csvMapping, setCsvMappingState] = useState<CsvMapping>(DEFAULT_CSV_MAPPING);

  const lastReportTriggeredRef = useRef<string | null>(null);

  useEffect(() => {
    const storedCompanyName = localStorage.getItem(COMPANY_NAME_STORAGE_KEY);
    if (storedCompanyName) setCompanyNameState(storedCompanyName);

    const storedCompanyAddress = localStorage.getItem(COMPANY_ADDRESS_STORAGE_KEY);
    if (storedCompanyAddress) setCompanyAddressState(storedCompanyAddress);

    const storedCompanyPhone = localStorage.getItem(COMPANY_PHONE_STORAGE_KEY);
    if (storedCompanyPhone) setCompanyPhoneState(storedCompanyPhone);

    const storedEmails = localStorage.getItem(REPORT_EMAILS_STORAGE_KEY);
    if (storedEmails) setReportEmailsState(storedEmails);

    const storedReportEnabled = localStorage.getItem(IS_DAILY_REPORT_ENABLED_STORAGE_KEY);
    if (storedReportEnabled !== null) setIsDailyReportEnabledState(JSON.parse(storedReportEnabled));

    const storedReportTime = localStorage.getItem(DAILY_REPORT_TIME_STORAGE_KEY);
    if (storedReportTime) setDailyReportTimeState(storedReportTime);

    const storedUpiId = localStorage.getItem(UPI_ID_STORAGE_KEY);
    if (storedUpiId) setUpiIdState(storedUpiId);

    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY) as ThemeSetting | null;
    if (storedTheme) setThemeState(storedTheme);

    const storedIsTaxEnabled = localStorage.getItem(IS_TAX_ENABLED_STORAGE_KEY);
    if (storedIsTaxEnabled !== null) setIsTaxEnabledState(JSON.parse(storedIsTaxEnabled));

    const storedTaxRate = localStorage.getItem(TAX_RATE_STORAGE_KEY);
    if (storedTaxRate !== null) setTaxRateState(parseFloat(storedTaxRate));

    const storedIsTokenSystemEnabled = localStorage.getItem(IS_TOKEN_SYSTEM_ENABLED_STORAGE_KEY);
    if (storedIsTokenSystemEnabled !== null) setIsTokenSystemEnabledState(JSON.parse(storedIsTokenSystemEnabled));

    const storedCsvMapping = localStorage.getItem(CSV_MAPPING_STORAGE_KEY);
    if (storedCsvMapping) setCsvMappingState(JSON.parse(storedCsvMapping));
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      if (!isDailyReportEnabled || !reportEmails || !dailyReportTime) return;
      const now = new Date();
      const currentFormattedTime = now.toLocaleTimeString('en-GB', { 
        timeZone: 'Asia/Kolkata', 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      const todayKey = now.toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' });
      if (currentFormattedTime === dailyReportTime && lastReportTriggeredRef.current !== todayKey) {
        lastReportTriggeredRef.current = todayKey;
        const todaySales = salesHistory.filter(sale => {
          const saleDate = new Date(sale.date);
          return saleDate.toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' }) === todayKey;
        });
        const totalDailyRevenue = todaySales.reduce((sum, s) => sum + s.totalAmount, 0);
        try {
          await sendDailyReport({
            emails: reportEmails.split(',').map(e => e.trim()),
            totalRevenue: totalDailyRevenue,
            salesCount: todaySales.length,
            companyName: companyName
          });
          toast({ title: "Daily Report Sent", description: `Report sent to ${reportEmails}` });
        } catch (error) {
          console.error("Failed to send daily report:", error);
        }
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [isDailyReportEnabled, reportEmails, dailyReportTime, salesHistory, companyName, toast]);

  useEffect(() => {
    const root = window.document.documentElement;
    const applyThemeClasses = (effectiveTheme: 'light' | 'dark') => {
      root.classList.remove('light', 'dark');
      root.classList.add(effectiveTheme);
    };
    const updateTheme = () => {
      if (theme === 'light') applyThemeClasses('light');
      else if (theme === 'dark') applyThemeClasses('dark');
      else {
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) applyThemeClasses('dark');
        else applyThemeClasses('light');
      }
    };
    updateTheme();
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => { if (theme === 'system') updateTheme(); };
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [theme]);

  const setCompanyName = useCallback((name: string) => {
    const newName = name.trim() === "" ? DEFAULT_COMPANY_NAME : name;
    setCompanyNameState(newName);
    localStorage.setItem(COMPANY_NAME_STORAGE_KEY, newName);
  }, []);
  
  const setCompanyAddress = useCallback((address: string) => {
    const newAddress = address.trim() === "" ? DEFAULT_COMPANY_ADDRESS : address;
    setCompanyAddressState(newAddress);
    localStorage.setItem(COMPANY_ADDRESS_STORAGE_KEY, newAddress);
  }, []);

  const setCompanyPhone = useCallback((phone: string) => {
    setCompanyPhoneState(phone);
    localStorage.setItem(COMPANY_PHONE_STORAGE_KEY, phone);
  }, []);

  const setReportEmails = useCallback((emails: string) => {
    setReportEmailsState(emails);
    localStorage.setItem(REPORT_EMAILS_STORAGE_KEY, emails);
  }, []);

  const setIsDailyReportEnabled = useCallback((enabled: boolean) => {
    setIsDailyReportEnabledState(enabled);
    localStorage.setItem(IS_DAILY_REPORT_ENABLED_STORAGE_KEY, JSON.stringify(enabled));
  }, []);

  const setDailyReportTime = useCallback((time: string) => {
    setDailyReportTimeState(time);
    localStorage.setItem(DAILY_REPORT_TIME_STORAGE_KEY, time);
  }, []);

  const setTheme = useCallback((newTheme: ThemeSetting) => {
    setThemeState(newTheme);
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
  }, []);

  const setIsTaxEnabled = useCallback((enabled: boolean) => {
    setIsTaxEnabledState(enabled);
    localStorage.setItem(IS_TAX_ENABLED_STORAGE_KEY, JSON.stringify(enabled));
  }, []);

  const setTaxRate = useCallback((rate: number) => {
    setTaxRateState(rate);
    localStorage.setItem(TAX_RATE_STORAGE_KEY, rate.toString());
  }, []);

  const setUpiId = useCallback((id: string) => {
    const newUpiId = id.trim() === "" ? DEFAULT_UPI_ID : id;
    setUpiIdState(newUpiId);
    localStorage.setItem(UPI_ID_STORAGE_KEY, newUpiId);
  }, []);

  const setIsTokenSystemEnabled = useCallback((enabled: boolean) => {
    setIsTokenSystemEnabledState(enabled);
    localStorage.setItem(IS_TOKEN_SYSTEM_ENABLED_STORAGE_KEY, JSON.stringify(enabled));
  }, []);

  const setCsvMapping = useCallback((mapping: CsvMapping) => {
    setCsvMappingState(mapping);
    localStorage.setItem(CSV_MAPPING_STORAGE_KEY, JSON.stringify(mapping));
  }, []);

  const formatCurrency = useCallback((amount: number): string => {
    const safeAmount = (typeof amount === 'number' && !isNaN(amount)) ? amount : 0;
    return `\u20B9${safeAmount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }, []);

  const saleNameCounterRef = useRef(101); 
  const [pendingSales, setPendingSales] = useState<PendingSale[]>(() => {
    const initialSaleName = "Order 100";
    const initialSaleId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
    return [{ id: initialSaleId, name: initialSaleName, items: [], createdAt: new Date().toISOString() }];
  });
  const [activeSaleId, setActiveSaleId] = useState<string | null>(pendingSales[0].id);
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    if (activeSaleId) {
        const currentActiveSale = pendingSales.find(s => s.id === activeSaleId);
        if (currentActiveSale) setCart(currentActiveSale.items);
    }
  }, [activeSaleId, pendingSales]);

  const historicalSalesDataString = useMemo(() => {
    return JSON.stringify(salesHistory.map(sale => ({
      orderId: sale.id,
      items: sale.items.map(item => item.name),
      date: new Date(sale.date).toISOString().split('T')[0],
    })));
  }, [salesHistory]);

  const addItemToContext = useCallback((item: Item) => {
    setItems(prev => [...prev, { ...item, id: item.id || uuidv4() }]);
    toast({ title: "Success", description: `${item.name} added to products.` });
  }, [toast]);

  const editItemInContext = useCallback((updatedItem: Item) => {
    setItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
    toast({ title: "Item Updated", description: `${updatedItem.name} updated.` });
  }, [toast]);

  const deleteItemFromContext = useCallback((itemId: string) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
    toast({ title: "Item Deleted" });
  }, [toast]);

  const addCategoryToContext = useCallback((category: Category) => {
    setCategories(prev => [...prev, { ...category, id: category.id || uuidv4() }]);
    toast({ title: "Success", description: `Category ${category.name} added.` });
  }, [toast]);

  const deleteCategory = useCallback((categoryId: string) => {
    setCategories(prev => prev.filter(cat => cat.id !== categoryId));
    toast({ title: "Category Deleted" });
  }, [toast]);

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
    const newSaleName = `Order ${saleNameCounterRef.current++}`;
    const newSale: PendingSale = { id: newSaleId, name: newSaleName, items: [], createdAt: new Date().toISOString() };
    setPendingSales(prev => [...prev, newSale]);
    setActiveSaleId(newSaleId);
    return newSaleId;
  }, []);

  const switchToSale = useCallback((saleId: string) => {
    setActiveSaleId(saleId);
  }, []);
  
  const deletePendingSale = useCallback((saleIdToDelete: string) => {
    if (pendingSales.length <= 1) return;
    setPendingSales(prev => prev.filter(s => s.id !== saleIdToDelete));
    if (activeSaleId === saleIdToDelete) setActiveSaleId(pendingSales[0].id);
  }, [activeSaleId, pendingSales]);

  const renamePendingSale = useCallback((saleIdToRename: string, newName: string) => {
    setPendingSales(prev => prev.map(sale => sale.id === saleIdToRename ? { ...sale, name: newName } : sale));
  }, []);

  const addToCart = useCallback((item: Item, quantity: number) => {
    if (!activeSaleId) return;
    setPendingSales(prev => prev.map(ps => {
      if (ps.id !== activeSaleId) return ps;
      const existingItem = ps.items.find(i => i.id === item.id);
      if (existingItem) {
        return { ...ps, items: ps.items.map(i => i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i) };
      }
      return { ...ps, items: [...ps.items, { ...item, quantity }] };
    }));
  }, [activeSaleId]);

  const removeFromCart = useCallback((itemId: string) => {
    if (!activeSaleId) return;
    setPendingSales(prev => prev.map(ps => ps.id === activeSaleId ? { ...ps, items: ps.items.filter(i => i.id !== itemId) } : ps));
  }, [activeSaleId]);

  const updateCartItemQuantity = useCallback((itemId: string, quantity: number) => {
    if (!activeSaleId) return;
    if (quantity <= 0) { removeFromCart(itemId); return; }
    setPendingSales(prev => prev.map(ps => ps.id === activeSaleId ? { ...ps, items: ps.items.map(i => i.id === itemId ? { ...i, quantity } : i) } : ps));
  }, [activeSaleId, removeFromCart]);

  const clearCart = useCallback(() => { 
    if (!activeSaleId) return;
    setPendingSales(prev => prev.map(ps => ps.id === activeSaleId ? { ...ps, items: [] } : ps));
  }, [activeSaleId]);

  const completeSale = useCallback((): string | null => {
    const activeSale = pendingSales.find(s => s.id === activeSaleId);
    if (!activeSale || activeSale.items.length === 0) return null;
    const totalAmount = activeSale.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const newSale: Sale = { id: activeSale.id, items: [...activeSale.items], totalAmount, date: new Date().toISOString() };
    setSalesHistory(prev => [newSale, ...prev]);
    if (pendingSales.length > 1) {
      setPendingSales(prev => prev.filter(s => s.id !== activeSaleId));
      setActiveSaleId(pendingSales[0].id);
    } else {
      clearCart();
    }
    return newSale.id;
  }, [activeSaleId, pendingSales, clearCart]);

  return (
    <PosContext.Provider
      value={{
        items, categories, cart, salesHistory, historicalSalesDataString,
        addItemToContext, editItemInContext, deleteItemFromContext, addCategoryToContext, deleteCategory,
        addToCart, removeFromCart, updateCartItemQuantity, clearCart, completeSale,
        selectedCategory, setSelectedCategory, hasActiveCategorySelection, formatCurrency, getItemById,
        pendingSales, activeSaleId, startNewSale, switchToSale, deletePendingSale, renamePendingSale, getActiveSaleName,
        companyName, setCompanyName, companyAddress, setCompanyAddress, companyPhone, setCompanyPhone,
        reportEmails, setReportEmails, isDailyReportEnabled, setIsDailyReportEnabled, dailyReportTime, setDailyReportTime,
        theme, setTheme, isTaxEnabled, setIsTaxEnabled, taxRate, setTaxRate, upiId, setUpiId,
        isTokenSystemEnabled, setIsTokenSystemEnabled,
        csvMapping, setCsvMapping,
      }}
    >
      {children}
    </PosContext.Provider>
  );
};

export const usePos = () => {
  const context = useContext(PosContext);
  if (context === undefined) throw new Error('usePos must be used within a PosProvider');
  return context;
};
