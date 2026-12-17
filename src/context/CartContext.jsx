
import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "sk_cart";

// Identify Name Plate products using their category
const isNamePlateProduct = (product) => {
  const slug = (
    product.category_slug ||
    product.category?.slug ||
    ""
  ).toLowerCase();

  const categoryName = (
    product.category_name ||
    product.category?.name ||
    ""
  ).toLowerCase();

  return (
    slug.includes("name-plates") ||
    slug.includes("nameplate") ||
    categoryName.includes("name plate") ||
    categoryName.includes("nameplate")
  );
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product, qty = 1) => {
    const namePlate = isNamePlateProduct(product);

    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);

      if (existing) {
        return prev.map((i) =>
          i.id === product.id
            ? { ...i, qty: i.qty + qty }
            : i
        );
      }

      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: parseFloat(product.price),
          image: product.image,
          categorySlug: product.category_slug || "",
          categoryName: product.category_name || "",
          isNamePlate: namePlate,
          qty,
          customName: "",
          customSubtitle: "",
        },
      ];
    });
  };

  const updateCustomization = (id, field, value) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, [field]: value } : i
      )
    );
  };

  const updateQty = (id, qty) => {
    if (qty <= 0) return removeFromCart(id);

    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, qty } : i
      )
    );
  };

  const removeFromCart = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce(
    (sum, i) => sum + i.qty,
    0
  );

  const totalAmount = items.reduce(
    (sum, i) => sum + i.qty * i.price,
    0
  );

  const hasNamePlate = items.some((i) => i.isNamePlate);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQty,
        removeFromCart,
        updateCustomization,
        clearCart,
        totalItems,
        totalAmount,
        hasNamePlate,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
