
"use client";

import type { Item, Category, CartItem, Sale, PosContextType, PendingSale, ThemeSetting, CsvMapping, MappingEntry } from '@/types';
import { MOCK_CATEGORIES, MOCK_ITEMS, MOCK_INITIAL_SALES_HISTORY } from '@/lib/mock-data';
import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo, useEffect, useRef } from 'react';
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from 'uuid'; 
import { sendDailyReport } from '@/ai/flows/send-daily-report';

const PosContext = createContext<PosContextType | undefined>(undefined);

const STORAGE_KEYS = {
  AUTH_TOKEN: 'lorvenPosAuthToken',
  COMPANY_NAME: 'lorvenPosCompanyName',
  COMPANY_ADDRESS: 'lorvenPosCompanyAddress',
  COMPANY_PHONE: 'lorvenPosCompanyPhone',
  COMPANY_EMAIL: 'lorvenPosCompanyEmail',
  RESEND_API_KEY: 'lorvenPosResendApiKey',
  REPORT_EMAILS: 'lorvenPosReportEmails',
  IS_DAILY_REPORT_ENABLED: 'lorvenPosIsDailyReportEnabled',
  DAILY_REPORT_TIME: 'lorvenPosDailyReportTime',
  THEME: 'lorvenPosTheme',
  IS_TAX_ENABLED: 'lorvenPosIsTaxEnabled',
  TAX_RATE: 'lorvenPosTaxRate',
  UPI_ID: 'lorvenPosUpiId',
  IS_TOKEN_SYSTEM_ENABLED: 'lorvenPosIsTokenSystemEnabled',
  CSV_MAPPING: 'lorvenPosCsvMapping',
  ITEMS: 'lorvenPosItems',
  CATEGORIES: 'lorvenPosCategories',
  SALES_HISTORY: 'lorvenPosSalesHistory',
  LAST_ORDER_NUMBER: 'lorvenPosLastOrderNumber',
};

const DEFAULTS = {
  COMPANY_NAME: 'LorvenPOS',
  COMPANY_ADDRESS: '123 Tech Lane, Innovation City, 45678',
  COMPANY_PHONE: '',
  COMPANY_EMAIL: '',
  TAX_RATE: 0.08,
  UPI_ID: 'your-upi-id@example',
  REPORT_TIME: '20:00',
  STARTING_ORDER_NUMBER: 101,
  SESSION_TIMEOUT_MS: 30 * 60 * 1000, // 30 minutes
  CSV_MAPPING: [
    { id: '1', field: 'name', header: 'name' },
    { id: '2', field: 'category', header: 'category' },
    { id: '3', field: 'price', header: 'price' }
  ] as CsvMapping,
};

export const PosProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);
  
  // Ref to prevent premature saving of mock data over real data
  const isInitialLoadPerformed = useRef(false);

  // Core Data State
  const [items, setItems] = useState<Item[]>(MOCK_ITEMS);
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [salesHistory, setSalesHistory] = useState<Sale[]>(MOCK_INITIAL_SALES_HISTORY);
  
  const [selectedCategory, setSelectedCategoryState] = useState<string | null>(null);
  const [hasActiveCategorySelection, setHasActiveCategorySelection] = useState<boolean>(false);

  // Settings State
  const [companyName, setCompanyNameState] = useState<string>(DEFAULTS.COMPANY_NAME);
  const [companyAddress, setCompanyAddressState] = useState<string>(DEFAULTS.COMPANY_ADDRESS);
  const [companyPhone, setCompanyPhoneState] = useState<string>(DEFAULTS.COMPANY_PHONE);
  const [companyEmail, setCompanyEmailState] = useState<string>(DEFAULTS.COMPANY_EMAIL);
  const [resendApiKey, setResendApiKeyState] = useState<string>('');
  const [reportEmails, setReportEmailsState] = useState<string>('');
  const [isDailyReportEnabled, setIsDailyReportEnabledState] = useState<boolean>(false);
  const [dailyReportTime, setDailyReportTimeState] = useState<string>(DEFAULTS.REPORT_TIME);
  
  const [theme, setThemeState] = useState<ThemeSetting>('system');
  const [isTaxEnabled, setIsTaxEnabledState] = useState<boolean>(false);
  const [taxRate, setTaxRateState] = useState<number>(DEFAULTS.TAX_RATE);
  const [upiId, setUpiIdState] = useState<string>(DEFAULTS.UPI_ID);
  const [isTokenSystemEnabled, setIsTokenSystemEnabledState] = useState<boolean>(false);
  const [csvMapping, setCsvMappingState] = useState<CsvMapping>(DEFAULTS.CSV_MAPPING);

  const lastReportTriggeredRef = useRef<string | null>(null);
  const orderNumberCounterRef = useRef(DEFAULTS.STARTING_ORDER_NUMBER); 
  const lastActivityRef = useRef<number>(Date.now());

  // Pending Sales (Tab System)
  const [pendingSales, setPendingSales] = useState<PendingSale[]>([]);
  const [activeSaleId, setActiveSaleId] = useState<string | null>(null);

  // Load from LocalStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    try {
      const load = (key: string) => localStorage.getItem(key);
      
      const storedAuth = load(STORAGE_KEYS.AUTH_TOKEN);
      if (storedAuth === 'lorven-authenticated') setIsAuthenticated(true);
      
      const storedItems = load(STORAGE_KEYS.ITEMS);
      if (storedItems) setItems(JSON.parse(storedItems));

      const storedCategories = load(STORAGE_KEYS.CATEGORIES);
      if (storedCategories) setCategories(JSON.parse(storedCategories));

      const storedSalesHistory = load(STORAGE_KEYS.SALES_HISTORY);
      if (storedSalesHistory) setSalesHistory(JSON.parse(storedSalesHistory));

      const storedName = load(STORAGE_KEYS.COMPANY_NAME);
      if (storedName) setCompanyNameState(storedName);
      
      const storedAddress = load(STORAGE_KEYS.COMPANY_ADDRESS);
      if (storedAddress) setCompanyAddressState(storedAddress);

      const storedPhone = load(STORAGE_KEYS.COMPANY_PHONE);
      if (storedPhone) setCompanyPhoneState(storedPhone);

      const storedEmail = load(STORAGE_KEYS.COMPANY_EMAIL);
      if (storedEmail) setCompanyEmailState(storedEmail);

      const storedResendKey = load(STORAGE_KEYS.RESEND_API_KEY);
      if (storedResendKey) setResendApiKeyState(storedResendKey);

      const storedEmails = load(STORAGE_KEYS.REPORT_EMAILS);
      if (storedEmails) setReportEmailsState(storedEmails);

      const storedReportEnabled = load(STORAGE_KEYS.IS_DAILY_REPORT_ENABLED);
      if (storedReportEnabled !== null) setIsDailyReportEnabledState(JSON.parse(storedReportEnabled));

      const storedReportTime = load(STORAGE_KEYS.DAILY_REPORT_TIME);
      if (storedReportTime) setDailyReportTimeState(storedReportTime);

      const storedUpiId = load(STORAGE_KEYS.UPI_ID);
      if (storedUpiId) setUpiIdState(storedUpiId);

      const storedTheme = load(STORAGE_KEYS.THEME) as ThemeSetting | null;
      if (storedTheme) setThemeState(storedTheme);

      const storedIsTaxEnabled = load(STORAGE_KEYS.IS_TAX_ENABLED);
      if (storedIsTaxEnabled !== null) setIsTaxEnabledState(JSON.parse(storedIsTaxEnabled));

      const storedTaxRate = load(STORAGE_KEYS.TAX_RATE);
      if (storedTaxRate !== null) setTaxRateState(parseFloat(storedTaxRate));

      const storedIsTokenSystemEnabled = load(STORAGE_KEYS.IS_TOKEN_SYSTEM_ENABLED);
      if (storedIsTokenSystemEnabled !== null) setIsTokenSystemEnabledState(JSON.parse(storedIsTokenSystemEnabled));

      const storedCsvMapping = load(STORAGE_KEYS.CSV_MAPPING);
      if (storedCsvMapping) setCsvMappingState(JSON.parse(storedCsvMapping));

      const storedLastOrderNumber = load(STORAGE_KEYS.LAST_ORDER_NUMBER);
      if (storedLastOrderNumber) {
        orderNumberCounterRef.current = parseInt(storedLastOrderNumber);
      } else {
        orderNumberCounterRef.current = DEFAULTS.STARTING_ORDER_NUMBER;
      }

      // Initialize pending sales after loading
      const initialSaleId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
      const currentNum = orderNumberCounterRef.current;
      setPendingSales([{ id: initialSaleId, name: currentNum.toString(), items: [], createdAt: new Date().toISOString() }]);
      setActiveSaleId(initialSaleId);
      
      // Mark initialization as finished
      isInitialLoadPerformed.current = true;
      setIsDataLoaded(true);
      setIsAuthLoading(false);
    } catch (e) {
      console.warn("Failed to load settings from storage", e);
      isInitialLoadPerformed.current = true; 
      setIsAuthLoading(false);
      setIsDataLoaded(true);
    }
  }, []);

  // Save Core Data to LocalStorage
  useEffect(() => {
    if (isInitialLoadPerformed.current) {
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    }
  }, [items]);

  useEffect(() => {
    if (isInitialLoadPerformed.current) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    }
  }, [categories]);

  useEffect(() => {
    if (isInitialLoadPerformed.current) {
      localStorage.setItem(STORAGE_KEYS.SALES_HISTORY, JSON.stringify(salesHistory));
    }
  }, [salesHistory]);

  // Theme Management
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = window.document.documentElement;
    const applyThemeClasses = (effectiveTheme: 'light' | 'dark') => {
      root.classList.remove('light', 'dark');
      root.classList.add(effectiveTheme);
    };
    
    if (theme === 'light') applyThemeClasses('light');
    else if (theme === 'dark') applyThemeClasses('dark');
    else {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyThemeClasses(isDark ? 'dark' : 'light');
    }
  }, [theme]);

  // Helper to filter sales for the 9 AM - 11:59 PM IST Session
  const getSessionSales = useCallback(() => {
    const now = new Date();
    // Get current IST date
    const istOptions: Intl.DateTimeFormatOptions = { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric' };
    const istDateString = now.toLocaleDateString('en-CA', istOptions); // YYYY-MM-DD
    
    // Create boundaries for 9:00 AM and 11:59:59 PM IST for the current calendar day
    const sessionStart = new Date(`${istDateString}T09:00:00+05:30`);
    const sessionEnd = new Date(`${istDateString}T23:59:59+05:30`);

    return salesHistory.filter(sale => {
      const saleDate = new Date(sale.date);
      return saleDate >= sessionStart && saleDate <= sessionEnd;
    });
  }, [salesHistory]);

  // Daily Report Trigger Logic (IST)
  useEffect(() => {
    if (!isDailyReportEnabled || !isInitialLoadPerformed.current) return;

    const checkReportTime = () => {
      const now = new Date();
      const istTime = now.toLocaleTimeString('en-GB', { 
        timeZone: 'Asia/Kolkata', 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      
      const istDate = now.toLocaleDateString('en-GB', { 
        timeZone: 'Asia/Kolkata' 
      });

      if (istTime === dailyReportTime && lastReportTriggeredRef.current !== istDate) {
        const sessionSales = getSessionSales();
        const totalRevenue = sessionSales.reduce((sum, s) => sum + s.totalAmount, 0);
        const salesCount = sessionSales.length;
        const emails = reportEmails.split(',').map(e => e.trim()).filter(e => e !== '');

        if (emails.length > 0) {
          sendDailyReport({
            emails,
            totalRevenue,
            salesCount,
            companyName,
            fromEmail: companyEmail || undefined,
            apiKey: resendApiKey || undefined
          }).then(res => {
            if (res.success) {
              toast({ title: "Daily Report Sent", description: res.message });
              lastReportTriggeredRef.current = istDate;
            }
          }).catch(err => {
            console.error("Scheduled report failed:", err);
          });
        }
      }
    };

    const intervalId = setInterval(checkReportTime, 30000); 
    return () => clearInterval(intervalId);
  }, [isDailyReportEnabled, dailyReportTime, getSessionSales, reportEmails, companyName, companyEmail, resendApiKey, toast]);

  // Derived active cart
  const cart = useMemo(() => {
    const active = pendingSales.find(s => s.id === activeSaleId);
    return active ? active.items : [];
  }, [activeSaleId, pendingSales]);

  // Handlers
  const login = useCallback((code: string, pass: string) => {
    if (code === 'Lorven' && pass === 'Lorven2020') {
      setIsAuthenticated(true);
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'lorven-authenticated');
      toast({ title: "Login Successful", description: "Welcome back to LorvenPOS!" });
      lastActivityRef.current = Date.now();
      return true;
    }
    return false;
  }, [toast]);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    toast({ title: "Session Ended", description: "You have been logged out due to inactivity or manual logout." });
  }, [toast]);

  // Session Timeout Logic
  useEffect(() => {
    if (!isAuthenticated) return;

    const resetActivity = () => {
      lastActivityRef.current = Date.now();
    };

    const checkInactivity = () => {
      if (Date.now() - lastActivityRef.current > DEFAULTS.SESSION_TIMEOUT_MS) {
        logout();
      }
    };

    const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart', 'mousemove'];
    activityEvents.forEach(event => window.addEventListener(event, resetActivity));
    const inactivityInterval = setInterval(checkInactivity, 30000);

    return () => {
      activityEvents.forEach(event => window.removeEventListener(event, resetActivity));
      clearInterval(inactivityInterval);
    };
  }, [isAuthenticated, logout]);

  const setCompanyName = useCallback((name: string) => {
    const val = name.trim() || DEFAULTS.COMPANY_NAME;
    setCompanyNameState(val);
    localStorage.setItem(STORAGE_KEYS.COMPANY_NAME, val);
  }, []);

  const setCompanyAddress = useCallback((address: string) => {
    const val = address.trim() || DEFAULTS.COMPANY_ADDRESS;
    setCompanyAddressState(val);
    localStorage.setItem(STORAGE_KEYS.COMPANY_ADDRESS, val);
  }, []);

  const setCompanyPhone = useCallback((phone: string) => {
    setCompanyPhoneState(phone);
    localStorage.setItem(STORAGE_KEYS.COMPANY_PHONE, phone);
  }, []);

  const setCompanyEmail = useCallback((email: string) => {
    setCompanyEmailState(email);
    localStorage.setItem(STORAGE_KEYS.COMPANY_EMAIL, email);
  }, []);

  const setResendApiKey = useCallback((key: string) => {
    setResendApiKeyState(key);
    localStorage.setItem(STORAGE_KEYS.RESEND_API_KEY, key);
  }, []);

  const setReportEmails = useCallback((emails: string) => {
    setReportEmailsState(emails);
    localStorage.setItem(STORAGE_KEYS.REPORT_EMAILS, emails);
  }, []);

  const setIsDailyReportEnabled = useCallback((enabled: boolean) => {
    setIsDailyReportEnabledState(enabled);
    localStorage.setItem(STORAGE_KEYS.IS_DAILY_REPORT_ENABLED, JSON.stringify(enabled));
  }, []);

  const setDailyReportTime = useCallback((time: string) => {
    setDailyReportTimeState(time);
    localStorage.setItem(STORAGE_KEYS.DAILY_REPORT_TIME, time);
  }, []);

  const setTheme = useCallback((newTheme: ThemeSetting) => {
    setThemeState(newTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
  }, []);

  const setIsTaxEnabled = useCallback((enabled: boolean) => {
    setIsTaxEnabledState(enabled);
    localStorage.setItem(STORAGE_KEYS.IS_TAX_ENABLED, JSON.stringify(enabled));
  }, []);

  const setTaxRate = useCallback((rate: number) => {
    setTaxRateState(rate);
    localStorage.setItem(STORAGE_KEYS.TAX_RATE, rate.toString());
  }, []);

  const setUpiId = useCallback((id: string) => {
    const val = id.trim() || DEFAULTS.UPI_ID;
    setUpiIdState(val);
    localStorage.setItem(STORAGE_KEYS.UPI_ID, val);
  }, []);

  const setIsTokenSystemEnabled = useCallback((enabled: boolean) => {
    setIsTokenSystemEnabledState(enabled);
    localStorage.setItem(STORAGE_KEYS.IS_TOKEN_SYSTEM_ENABLED, JSON.stringify(enabled));
  }, []);

  const setCsvMapping = useCallback((mapping: CsvMapping) => {
    setCsvMappingState(mapping);
    localStorage.setItem(STORAGE_KEYS.CSV_MAPPING, JSON.stringify(mapping));
  }, []);

  const addItemToContext = useCallback((item: Item) => {
    setItems(prev => [...prev, { ...item, id: item.id || uuidv4() }]);
    toast({ title: "Success", description: `${item.name} added.` });
  }, [toast]);

  const editItemInContext = useCallback((updatedItem: Item) => {
    setItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
    toast({ title: "Item Updated" });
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

  const setSelectedCategory = useCallback((categoryId: string | null) => {
    setSelectedCategoryState(categoryId);
    setHasActiveCategorySelection(true);
  }, []);

  // Unique Order Logic
  const getNextOrderNumber = useCallback(() => {
    const nextNum = orderNumberCounterRef.current + 1;
    orderNumberCounterRef.current = nextNum;
    localStorage.setItem(STORAGE_KEYS.LAST_ORDER_NUMBER, nextNum.toString());
    return nextNum;
  }, []);

  const startNewSale = useCallback((): string => {
    const id = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
    const nextNum = getNextOrderNumber();
    setPendingSales(prev => [...prev, { id, name: nextNum.toString(), items: [], createdAt: new Date().toISOString() }]);
    setActiveSaleId(id);
    return id;
  }, [getNextOrderNumber]);

  const switchToSale = useCallback((saleId: string) => {
    setActiveSaleId(saleId);
  }, []);
  
  const deletePendingSale = useCallback((id: string) => {
    setPendingSales(prev => {
      if (prev.length <= 1) return prev;
      const filtered = prev.filter(s => s.id !== id);
      if (activeSaleId === id) setActiveSaleId(filtered[0].id);
      return filtered;
    });
  }, [activeSaleId]);

  const renamePendingSale = useCallback((id: string, name: string) => {
    setPendingSales(prev => prev.map(s => s.id === id ? { ...s, name } : s));
  }, []);

  const addToCart = useCallback((item: Item, qty: number) => {
    setPendingSales(prev => {
      const psIndex = prev.findIndex(p => p.id === activeSaleId);
      if (psIndex === -1) return prev;
      const ps = prev[psIndex];
      const existingIndex = ps.items.findIndex(i => i.id === item.id);
      const newItems = [...ps.items];
      if (existingIndex !== -1) {
        newItems[existingIndex] = { ...newItems[existingIndex], quantity: newItems[existingIndex].quantity + qty };
      } else {
        newItems.push({ ...item, quantity: qty });
      }
      const nextPending = [...prev];
      nextPending[psIndex] = { ...ps, items: newItems };
      return nextPending;
    });
  }, [activeSaleId]);

  const removeFromCart = useCallback((itemId: string) => {
    setPendingSales(prev => prev.map(ps => ps.id === activeSaleId ? { ...ps, items: ps.items.filter(i => i.id !== itemId) } : ps));
  }, [activeSaleId]);

  const updateCartItemQuantity = useCallback((itemId: string, qty: number) => {
    if (qty <= 0) { removeFromCart(itemId); return; }
    setPendingSales(prev => prev.map(ps => ps.id === activeSaleId ? { ...ps, items: ps.items.map(i => i.id === itemId ? { ...i, quantity: qty } : i) } : ps));
  }, [activeSaleId, removeFromCart]);

  const clearCart = useCallback(() => { 
    setPendingSales(prev => prev.map(ps => ps.id === activeSaleId ? { ...ps, items: [] } : ps));
  }, [activeSaleId]);

  const completeSale = useCallback((): string | null => {
    const active = pendingSales.find(s => s.id === activeSaleId);
    if (!active || active.items.length === 0) return null;
    
    const subtotal = active.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const taxAmount = isTaxEnabled ? subtotal * taxRate : 0;
    const total = subtotal + taxAmount;
    
    const newSale: Sale = { id: active.id, items: [...active.items], totalAmount: total, date: new Date().toISOString() };
    setSalesHistory(prev => [newSale, ...prev]);

    if (pendingSales.length > 1) {
      setPendingSales(prev => prev.filter(s => s.id !== activeSaleId));
      setActiveSaleId(pendingSales.find(s => s.id !== activeSaleId)?.id || null);
    } else {
      const nextId = `SALE-${uuidv4().substring(0, 8).toUpperCase()}`;
      const nextNum = getNextOrderNumber();
      setPendingSales([{ id: nextId, name: nextNum.toString(), items: [], createdAt: new Date().toISOString() }]);
      setActiveSaleId(nextId);
    }
    return newSale.id;
  }, [activeSaleId, pendingSales, isTaxEnabled, taxRate, getNextOrderNumber]);

  const formatCurrency = useCallback((amount: number): string => {
    const safeAmount = (typeof amount === 'number' && !isNaN(amount)) ? amount : 0;
    return `\u20B9${safeAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }, []);

  const historicalSalesDataString = useMemo(() => {
    return JSON.stringify(salesHistory.slice(0, 50).map(sale => ({
      orderId: sale.id,
      items: sale.items.map(item => item.name),
      date: sale.date.split('T')[0],
    })));
  }, [salesHistory]);

  const getActiveSaleName = useCallback(() => {
    const active = pendingSales.find(s => s.id === activeSaleId);
    return active ? active.name : "N/A";
  }, [activeSaleId, pendingSales]);

  const getItemById = useCallback((id: string) => items.find(i => i.id === id), [items]);

  const contextValue = useMemo(() => ({
    isAuthenticated, login, logout,
    items, categories, cart, salesHistory, historicalSalesDataString,
    addItemToContext, editItemInContext, deleteItemFromContext, addCategoryToContext, deleteCategory,
    addToCart, removeFromCart, updateCartItemQuantity, clearCart, completeSale,
    selectedCategory, setSelectedCategory, hasActiveCategorySelection, formatCurrency, getItemById,
    pendingSales, activeSaleId, startNewSale, switchToSale, deletePendingSale, renamePendingSale, getActiveSaleName,
    companyName, setCompanyName, companyAddress, setCompanyAddress, companyPhone, setCompanyPhone,
    companyEmail, setCompanyEmail, resendApiKey, setResendApiKey,
    reportEmails, setReportEmails, isDailyReportEnabled, setIsDailyReportEnabled, dailyReportTime, setDailyReportTime,
    theme, setTheme, isTaxEnabled, setIsTaxEnabled, taxRate, setTaxRate, upiId, setUpiId,
    isTokenSystemEnabled, setIsTokenSystemEnabled,
    csvMapping, setCsvMapping,
  }), [
    isAuthenticated, login, logout, items, categories, cart, salesHistory, historicalSalesDataString,
    addItemToContext, editItemInContext, deleteItemFromContext, addCategoryToContext, deleteCategory,
    addToCart, removeFromCart, updateCartItemQuantity, clearCart, completeSale,
    selectedCategory, setSelectedCategory, hasActiveCategorySelection, formatCurrency, getItemById,
    pendingSales, activeSaleId, startNewSale, switchToSale, deletePendingSale, renamePendingSale, getActiveSaleName,
    companyName, setCompanyName, companyAddress, setCompanyAddress, companyPhone, setCompanyPhone,
    companyEmail, setCompanyEmail, resendApiKey, setResendApiKey,
    reportEmails, setReportEmails, isDailyReportEnabled, setIsDailyReportEnabled, dailyReportTime, setDailyReportTime,
    theme, setTheme, isTaxEnabled, setIsTaxEnabled, taxRate, setTaxRate, upiId, setUpiId,
    isTokenSystemEnabled, setIsTokenSystemEnabled, csvMapping, setCsvMapping,
  ]);

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="animate-pulse text-primary font-bold">Initializing LorvenPOS...</p>
      </div>
    );
  }

  return <PosContext.Provider value={contextValue}>{children}</PosContext.Provider>;
};

export const usePos = () => {
  const context = useContext(PosContext);
  if (!context) throw new Error('usePos must be used within PosProvider');
  return context;
};
