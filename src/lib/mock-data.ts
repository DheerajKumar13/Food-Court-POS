import type { Category, Item, Sale } from '@/types';
import { Shirt, Laptop, Utensils, BookOpen, Percent } from 'lucide-react'; // Using Utensils for Food & Drinks

export const MOCK_CATEGORIES: Category[] = [
  { id: 'cat1', name: 'Electronics', icon: Laptop },
  { id: 'cat2', name: 'Apparel', icon: Shirt },
  { id: 'cat3', name: 'Food & Drinks', icon: Utensils },
  { id: 'cat4', name: 'Books', icon: BookOpen },
  { id: 'cat5', name: 'Sale Items', icon: Percent },
];

export const MOCK_ITEMS: Item[] = [
  // Electronics
  { id: 'item1', name: 'Super Laptop Pro', description: 'High-performance laptop for professionals.', category: 'cat1', price: 1299.99, imageUrl: 'https://placehold.co/300x200.png', itemCode: 'ELEC-LP-001' },
  { id: 'item2', name: 'Smart Phone X1', description: 'Latest generation smartphone with AI features.', category: 'cat1', price: 799.50, imageUrl: 'https://placehold.co/300x200.png', itemCode: 'ELEC-SP-002' },
  { id: 'item3', name: 'Wireless Ergonomic Mouse', description: 'Comfortable wireless mouse for long hours.', category: 'cat1', price: 49.99, imageUrl: 'https://placehold.co/300x200.png', itemCode: 'ELEC-MS-003' },
  // Apparel
  { id: 'item4', name: 'Organic Cotton T-Shirt', description: 'Soft and sustainable t-shirt.', category: 'cat2', price: 24.99, imageUrl: 'https://placehold.co/300x200.png', itemCode: 'APRL-TS-001' },
  { id: 'item5', name: 'All-Weather Running Shoes', description: 'Durable and comfortable running shoes.', category: 'cat2', price: 119.00, imageUrl: 'https://placehold.co/300x200.png', itemCode: 'APRL-SH-002' },
  // Food & Drinks
  { id: 'item6', name: 'Artisan Coffee Beans', description: 'Premium whole bean coffee, 1kg.', category: 'cat3', price: 18.75, imageUrl: 'https://placehold.co/300x200.png', itemCode: 'FOOD-CB-001' },
  { id: 'item7', name: 'Gourmet Chocolate Bar', description: 'Dark chocolate with sea salt.', category: 'cat3', price: 5.50, imageUrl: 'https://placehold.co/300x200.png', itemCode: 'FOOD-CH-002' },
  // Books
  { id: 'item8', name: 'The Cosmic Labyrinth', description: 'A thrilling science fiction novel.', category: 'cat4', price: 14.99, imageUrl: 'https://placehold.co/300x200.png', itemCode: 'BOOK-SF-001' },
  { id: 'item9', name: 'Minimalist Living Guide', description: 'Tips for a decluttered life.', category: 'cat4', price: 19.95, imageUrl: 'https://placehold.co/300x200.png', itemCode: 'BOOK-LF-002' },
  // Sale Items
  { id: 'item10', name: 'Last Season Smartwatch', description: 'Feature-rich smartwatch, previous model.', category: 'cat5', price: 99.00, imageUrl: 'https://placehold.co/300x200.png', itemCode: 'SALE-SW-001' },
];

// For AI historical data (string format)
export const MOCK_HISTORICAL_SALES_FOR_AI_RAW = [
  { orderId: "SALE001", items: ["Super Laptop Pro", "Wireless Ergonomic Mouse"], date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
  { orderId: "SALE002", items: ["Organic Cotton T-Shirt", "All-Weather Running Shoes", "Artisan Coffee Beans"], date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
  { orderId: "SALE003", items: ["Smart Phone X1", "Gourmet Chocolate Bar"], date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
  { orderId: "SALE004", items: ["The Cosmic Labyrinth", "Artisan Coffee Beans"], date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
];
export const MOCK_HISTORICAL_SALES_DATA_STRING = JSON.stringify(MOCK_HISTORICAL_SALES_FOR_AI_RAW);

// For internal sales history state (typed)
export const MOCK_INITIAL_SALES_HISTORY: Sale[] = MOCK_HISTORICAL_SALES_FOR_AI_RAW.map(sale => {
  const itemsInSale: CartItem[] = sale.items.map(itemName => {
    const itemDetail = MOCK_ITEMS.find(i => i.name === itemName);
    return {
      ...(itemDetail || MOCK_ITEMS[0]), // Fallback to first item if not found
      id: itemDetail?.id || MOCK_ITEMS[0].id,
      quantity: 1, // Assuming quantity 1 for mock history
    };
  });
  const totalAmount = itemsInSale.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  return {
    id: sale.orderId,
    items: itemsInSale,
    totalAmount,
    date: new Date(sale.date).toISOString(),
  };
});
