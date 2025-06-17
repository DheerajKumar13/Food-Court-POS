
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
  id: string;
  items: CartItem[];
  totalAmount: number;
  date: string; // ISO string date
}

export interface PosContextType {
  items: Item[];
  categories: Category[];
  cart: CartItem[];
  salesHistory: Sale[];
  historicalSalesDataString: string;
  addItemToContext: (item: Item) => void;
  editItemInContext: (item: Item) => void;
  deleteItemFromContext: (itemId: string) => void; // Added deleteItemFromContext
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
}
