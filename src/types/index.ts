
import type { LucideIcon } from 'lucide-react';

export interface Item {
  id: string;
  name: string;
  description?: string;
  category: string; // Category ID
  price: number;
  imageUrl?: string;
  itemCode?: string;
}

export interface Category {
  id: string;
  name: string;
  icon?: LucideIcon;
}

export interface CartItem extends Item {
  quantity: number;
}

export interface Sale {
  id: string;
  items: CartItem[];
  totalAmount: number;
  date: string; // ISO string date
}

export interface PendingSale {
  id: string;
  name: string;
  items: CartItem[];
  createdAt: string; // ISO string date
}

export type ThemeSetting = 'light' | 'dark' | 'system';

export interface MappingEntry {
  id: string;
  field: 'name' | 'category' | 'price' | 'itemCode' | 'description';
  header: string;
}

export type CsvMapping = MappingEntry[];

export interface PosContextType {
  // Auth
  isAuthenticated: boolean;
  login: (code: string, pass: string) => boolean;
  logout: () => void;

  items: Item[];
  categories: Category[];
  cart: CartItem[];
  salesHistory: Sale[];
  historicalSalesDataString: string;
  addItemToContext: (item: Item) => void;
  editItemInContext: (item: Item) => void;
  deleteItemFromContext: (itemId: string) => void;
  addCategoryToContext: (category: Category) => void;
  deleteCategory: (categoryId: string) => void;
  addToCart: (item: Item, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  updateCartItemQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  completeSale: () => string | null;
  selectedCategory: string | null;
  setSelectedCategory: (categoryId: string | null) => void;
  hasActiveCategorySelection: boolean;
  formatCurrency: (amount: number) => string;
  getItemById: (itemId: string) => Item | undefined;

  pendingSales: PendingSale[];
  activeSaleId: string | null;
  startNewSale: () => string;
  switchToSale: (saleId: string) => void;
  deletePendingSale: (saleId: string) => void;
  renamePendingSale: (saleId: string, newName: string) => void;
  getActiveSaleName: () => string;

  companyName: string;
  setCompanyName: (name: string) => void;
  companyAddress: string;
  setCompanyAddress: (address: string) => void;
  companyPhone: string;
  setCompanyPhone: (phone: string) => void;
  companyEmail: string;
  setCompanyEmail: (email: string) => void;
  resendApiKey: string;
  setResendApiKey: (key: string) => void;
  reportEmails: string;
  setReportEmails: (emails: string) => void;
  isDailyReportEnabled: boolean;
  setIsDailyReportEnabled: (enabled: boolean) => void;
  dailyReportTime: string;
  setDailyReportTime: (time: string) => void;

  theme: ThemeSetting;
  setTheme: (theme: ThemeSetting) => void;

  isTaxEnabled: boolean;
  setIsTaxEnabled: (enabled: boolean) => void;
  taxRate: number;
  setTaxRate: (rate: number) => void;
  
  upiId: string;
  setUpiId: (id: string) => void;

  isTokenSystemEnabled: boolean;
  setIsTokenSystemEnabled: (enabled: boolean) => void;

  // CSV Mapping Settings
  csvMapping: CsvMapping;
  setCsvMapping: (mapping: CsvMapping) => void;
}
