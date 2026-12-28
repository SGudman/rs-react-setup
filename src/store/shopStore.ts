import { create } from 'zustand';

export interface Product {
  id: number;
  title: string;
  price: number;
  image: string;
}

interface ShopState {
  products: Product[];
  isLoading: boolean;
  hasError: boolean;
  loadProducts: () => Promise<void>;
}

export const useShopStore = create<ShopState>()((set) => ({
  products: [],
  isLoading: true,
  hasError: false,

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
}));
