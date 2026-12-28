import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Product {
  id: number;
  title: string;
  price: number;
  image: string;
}

export interface CartItem {
  id: number;
  title: string;
  price: number;
  quantity: number;
}

interface ShopState {
  products: Product[];
  isLoading: boolean;
  hasError: boolean;
  cart: CartItem[];
  loadProducts: () => Promise<void>;
  addToCart: (product: Product) => void;
  removeFromCart: (id: number) => void;
  changeQuantity: (id: number, quantity: number) => void;
}

export const selectCount = (state: ShopState) =>
  state.cart.reduce((sum, item) => sum + item.quantity, 0);

export const selectTotal = (state: ShopState) =>
  state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const useShopStore = create<ShopState>()(
  persist(
    (set) => ({
      products: [],
      isLoading: true,
      hasError: false,
      cart: [],

      loadProducts: async () => {
        try {
          const response = await fetch('https://fakestoreapi.com/products');
          if (!response.ok) {
            throw new Error('Request failed');
          }
          const products = (await response.json()) as Product[];
          set({ products, isLoading: false, hasError: false });
        } catch {
          set({ isLoading: false, hasError: true });
        }
      },

      addToCart: ({ id, title, price }) => {
        set((state) => {
          const isInCart = state.cart.some((item) => item.id === id);

          if (isInCart) {
            return {
              cart: state.cart.map((item) =>
                item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
              ),
            };
          }

          return { cart: [...state.cart, { id, title, price, quantity: 1 }] };
        });
      },

      removeFromCart: (id) => {
        set((state) => ({ cart: state.cart.filter((item) => item.id !== id) }));
      },

      changeQuantity: (id, quantity) => {
        set((state) => ({
          cart: state.cart.map((item) => (item.id === id ? { ...item, quantity } : item)),
        }));
      },
    }),
    { name: 'mini-shop-cart', partialize: (state) => ({ cart: state.cart }) },
  ),
);
