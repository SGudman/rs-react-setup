import { useShopStore } from './shopStore';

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
