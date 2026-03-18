import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MAX_CART_ITEM_QUANTITY } from '@/lib/constants';

interface CartItem {
  productName: string;
  productPrice: number;
  productImage?: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (productName: string) => void;
  updateQuantity: (productName: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        const items = get().items;
        const existingItem = items.find((i) => i.productName === item.productName);

        if (existingItem) {
          if (existingItem.quantity >= MAX_CART_ITEM_QUANTITY) return;
          set({
            items: items.map((i) =>
              i.productName === item.productName
                ? { ...i, quantity: i.quantity + 1 }
                : i,
            ),
          });
        } else {
          set({ items: [...items, { ...item, quantity: 1 }] });
        }
      },
      removeItem: (productName) => {
        set({ items: get().items.filter((i) => i.productName !== productName) });
      },
      updateQuantity: (productName, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productName);
          return;
        }
        const clampedQuantity = Math.min(quantity, MAX_CART_ITEM_QUANTITY);
        set({
          items: get().items.map((i) =>
            i.productName === productName ? { ...i, quantity: clampedQuantity } : i,
          ),
        });
      },
      clearCart: () => set({ items: [] }),
      getTotal: () => {
        return get().items.reduce(
          (total, item) => total + item.productPrice * item.quantity,
          0,
        );
      },
    }),
    { name: 'cart-storage' },
  ),
);
