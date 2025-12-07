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
  isLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "veegie_cart";
const CART_TIMESTAMP_KEY = "veegie_cart_timestamp";
const CART_EXPIRY_HOURS = 24;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load cart from localStorage on mount
  useEffect(() => {
    const loadCart = () => {
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        const savedTimestamp = localStorage.getItem(CART_TIMESTAMP_KEY);

        if (savedCart && savedTimestamp) {
          const timestamp = parseInt(savedTimestamp, 10);
          const now = Date.now();
          const hoursSinceUpdate = (now - timestamp) / (1000 * 60 * 60);

          // Check if cart is expired
          if (hoursSinceUpdate < CART_EXPIRY_HOURS) {
            const parsedCart = JSON.parse(savedCart);
            setItems(parsedCart);
          } else {
            // Cart expired, clear it
            localStorage.removeItem(CART_STORAGE_KEY);
            localStorage.removeItem(CART_TIMESTAMP_KEY);
            console.log("Cart expired after 24 hours");
          }
        }
      } catch (error) {
        console.error("Failed to load cart:", error);
        localStorage.removeItem(CART_STORAGE_KEY);
        localStorage.removeItem(CART_TIMESTAMP_KEY);
      } finally {
        setMounted(true);
        setIsLoading(false);
      }
    };

    loadCart();
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (mounted) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        localStorage.setItem(CART_TIMESTAMP_KEY, Date.now().toString());

        // Dispatch custom event for other tabs
        window.dispatchEvent(new Event("cart-updated"));
      } catch (error) {
        console.error("Failed to save cart:", error);
        toast.error("Failed to save cart. Please try again.");
      }
    }
  }, [items, mounted]);

  // Listen for cart updates from other tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === CART_STORAGE_KEY && e.newValue) {
        try {
          const newCart = JSON.parse(e.newValue);
          setItems(newCart);
        } catch (error) {
          console.error("Failed to sync cart from other tab:", error);
        }
      }
    };

    const handleCartUpdate = () => {
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (savedCart) {
          const newCart = JSON.parse(savedCart);
          setItems(newCart);
        }
      } catch (error) {
        console.error("Failed to sync cart:", error);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("cart-updated", handleCartUpdate);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("cart-updated", handleCartUpdate);
    };
  }, []);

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
      // Check if adding would exceed stock
      if (quantity > product.stockQuantity) {
        toast.error(`Only ${product.stockQuantity} ${product.unit} available in stock`);
        return;
      }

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
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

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
    localStorage.removeItem(CART_STORAGE_KEY);
    localStorage.removeItem(CART_TIMESTAMP_KEY);
    toast.success("Cart cleared");
  };

  // Return TOTAL QUANTITY across all items, not just unique product count
  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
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
        isLoading,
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
