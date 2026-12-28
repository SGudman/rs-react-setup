import { selectCount, selectTotal, useShopStore } from './shopStore';

const backpack = { id: 1, title: 'Backpack', price: 109.95, image: 'backpack.jpg' };

beforeEach(() => {
  useShopStore.setState(useShopStore.getInitialState());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loadProducts', () => {
  it('puts the products from the API into the store', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json([backpack])));

    await useShopStore.getState().loadProducts();

    expect(useShopStore.getState().products).toEqual([backpack]);
    expect(useShopStore.getState().isLoading).toBe(false);
  });

  it('remembers that the request failed', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(null, { status: 500 })));

    await useShopStore.getState().loadProducts();

    expect(useShopStore.getState().hasError).toBe(true);
    expect(useShopStore.getState().isLoading).toBe(false);
  });
});

describe('cart', () => {
  beforeEach(() => {
    useShopStore.getState().addToCart(backpack);
  });

  it('adds a product with quantity 1', () => {
    expect(useShopStore.getState().cart).toEqual([
      { id: 1, title: 'Backpack', price: 109.95, quantity: 1 },
    ]);
  });

  it('increases the quantity when the same product is added again', () => {
    useShopStore.getState().addToCart(backpack);

    expect(useShopStore.getState().cart).toHaveLength(1);
    expect(useShopStore.getState().cart[0]?.quantity).toBe(2);
  });

  it('changes the quantity of one product only', () => {
    useShopStore.getState().addToCart({ ...backpack, id: 2 });

    useShopStore.getState().changeQuantity(1, 5);

    expect(useShopStore.getState().cart.map((item) => item.quantity)).toEqual([5, 1]);
  });

  it('removes one product and keeps the other', () => {
    useShopStore.getState().addToCart({ ...backpack, id: 2 });

    useShopStore.getState().removeFromCart(1);

    expect(useShopStore.getState().cart.map((item) => item.id)).toEqual([2]);
  });

  it('saves only the cart to localStorage', () => {
    const saved = JSON.parse(localStorage.getItem('mini-shop-cart') ?? '{}');

    expect(saved.state).toEqual({ cart: useShopStore.getState().cart });
  });

  it('calculates the count and the total', () => {
    useShopStore.getState().addToCart({ ...backpack, id: 2, price: 10 });
    useShopStore.getState().changeQuantity(2, 3);

    expect(selectCount(useShopStore.getState())).toBe(4);
    expect(selectTotal(useShopStore.getState())).toBeCloseTo(139.95);
  });
});
