import { useEffect } from 'react';
import { useShopStore } from '../store/shopStore';

export function CatalogPage() {
  const products = useShopStore((state) => state.products);
  const isLoading = useShopStore((state) => state.isLoading);
  const hasError = useShopStore((state) => state.hasError);
  const loadProducts = useShopStore((state) => state.loadProducts);
  const addToCart = useShopStore((state) => state.addToCart);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  return (
    <>
      <h2>Catalog</h2>
      {isLoading && <p>Loading…</p>}
      {hasError && <p role="alert">Could not load products.</p>}
      <ul className="products">
        {products.map((product) => (
          <li key={product.id}>
            <img src={product.image} alt={product.title} />
            <h3>{product.title}</h3>
            <p>${product.price.toFixed(2)}</p>
            <button type="button" onClick={() => addToCart(product)}>
              Add to cart
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
