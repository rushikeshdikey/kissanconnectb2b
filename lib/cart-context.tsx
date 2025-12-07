"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ProductWithRelations } from "@/lib/types";
import toast from "react-hot-toast";

export interface CartItem {
  product: ProductWithRelations;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: ProductWithRelations, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart));
      } catch (error) {
        console.error("Failed to load cart:", error);
      }
    }
    setMounted(true);
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (mounted) {
      localStorage.setItem("cart", JSON.stringify(items));
    }
  }, [items, mounted]);

  const addToCart = (product: ProductWithRelations, quantity: number = 1) => {
    const existingItem = items.find((item) => item.product.id === product.id);

    if (existingItem) {
      // Update quantity if item already exists
      const newQuantity = existingItem.quantity + quantity;

      // Check stock limit
      if (newQuantity > product.stockQuantity) {
        toast.error(`Only ${product.stockQuantity} ${product.unit} available in stock`);
        return;
      }

      setItems((prev) =>
        prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: newQuantity }
            : item
        )
      );

      toast.success(`Updated ${product.name} quantity to ${newQuantity} ${product.unit}`);
    } else {
      // Add new item
      setItems((prev) => [...prev, { product, quantity }]);
      toast.success(`${product.name} added to cart!`);
    }
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.product.id === productId);
      if (item) {
        toast.success(`${item.product.name} removed from cart`);
      }
      return prev.filter((item) => item.product.id !== productId);
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setItems((prev) => {
      return prev.map((item) => {
        if (item.product.id === productId) {
          // Validate against min and max
          if (quantity < item.product.minimumOrder) {
            toast.error(`Minimum order is ${item.product.minimumOrder} ${item.product.unit}`);
            return item;
          }
          if (quantity > item.product.stockQuantity) {
            toast.error(`Only ${item.product.stockQuantity} ${item.product.unit} available`);
            return item;
          }
          return { ...item, quantity };
        }
        return item;
      });
    });
  };

  const clearCart = () => {
    setItems([]);
    toast.success("Cart cleared");
  };

  const getTotalItems = () => {
    return items.length; // Return number of unique products, not total quantity
  };

  const getTotalPrice = () => {
    return items.reduce(
      (total, item) => total + item.product.basePrice * item.quantity,
      0
    );
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalItems,
        getTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
