import type { LucideIcon } from 'lucide-react';

export interface Item {
  id: string;
  name: string;
  description: string;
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
