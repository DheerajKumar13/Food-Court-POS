
import type { LucideIcon } from 'lucide-react';

export interface Item {
  id: string;
  name: string;
  description?: string; // Made optional
  category: string; // Category ID
  price: number;
  imageUrl?: string;
  itemCode?: string; // For Source Code Pro font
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
  id: string; // This will now typically be the ID of the PendingSale that was completed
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

export interface PosContextType {
  items: Item[];
  categories: Category[];
  cart: CartItem[]; // Represents items of the *active* pending sale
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
  clearCart: () => void; // Clears the *active* pending sale's items
  completeSale: () => string | null; // Completes the *active* pending sale
  selectedCategory: string | null;
  setSelectedCategory: (categoryId: string | null) => void;
  hasActiveCategorySelection: boolean;
  formatCurrency: (amount: number) => string;
  getItemById: (itemId: string) => Item | undefined;

  // New properties for multi-sale management
  pendingSales: PendingSale[];
  activeSaleId: string | null;
  startNewSale: () => string; // Returns ID of the new sale
  switchToSale: (saleId: string) => void;
  deletePendingSale: (saleId: string) => void;
  renamePendingSale: (saleId: string, newName: string) => void;
  getActiveSaleName: () => string;

  // Company Info Settings
  companyName: string;
  setCompanyName: (name: string) => void;
  companyAddress: string;
  setCompanyAddress: (address: string) => void;
  reportEmails: string;
  setReportEmails: (emails: string) => void;
  isDailyReportEnabled: boolean;
  setIsDailyReportEnabled: (enabled: boolean) => void;
  dailyReportTime: string;
  setDailyReportTime: (time: string) => void;

  // Theme Setting
  theme: ThemeSetting;
  setTheme: (theme: ThemeSetting) => void;

  // Tax Settings
  isTaxEnabled: boolean;
  setIsTaxEnabled: (enabled: boolean) => void;
  taxRate: number; // Stored as a decimal, e.g., 0.08 for 8%
  setTaxRate: (rate: number) => void;
  
  // UPI Setting
  upiId: string;
  setUpiId: (id: string) => void;

  // Token System Setting
  isTokenSystemEnabled: boolean;
  setIsTokenSystemEnabled: (enabled: boolean) => void;
}
