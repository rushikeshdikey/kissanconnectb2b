"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ProductWithRelations } from "./types";
import toast from "react-hot-toast";

interface FavoriteContextType {
  favorites: Set<string>; // Product IDs
  toggleFavorite: (productId: string) => Promise<void>;
  isFavorite: (productId: string) => boolean;
  loadFavorites: () => Promise<void>;
  loading: boolean;
}

const FavoriteContext = createContext<FavoriteContextType | undefined>(undefined);

export function FavoriteProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  // Load favorites on mount
  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/favorites");
      if (res.ok) {
        const data = await res.json();
        const favoriteIds = new Set<string>(
          data.favorites.map((fav: any) => fav.productId as string)
        );
        setFavorites(favoriteIds);
      }
    } catch (error) {
      console.error("Failed to load favorites:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (productId: string) => {
    const wasFavorite = favorites.has(productId);

    // Optimistic update
    setFavorites((prev) => {
      const newSet = new Set(prev);
      if (wasFavorite) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });

    try {
      if (wasFavorite) {
        // Remove from favorites
        const res = await fetch(`/api/favorites?productId=${productId}`, {
          method: "DELETE",
        });

        if (!res.ok) {
          throw new Error("Failed to remove favorite");
        }

        toast.success("Removed from favorites");
      } else {
        // Add to favorites
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });

        if (!res.ok) {
          throw new Error("Failed to add favorite");
        }

        toast.success("Added to favorites");
      }
    } catch (error) {
      // Revert optimistic update on error
      setFavorites((prev) => {
        const newSet = new Set(prev);
        if (wasFavorite) {
          newSet.add(productId);
        } else {
          newSet.delete(productId);
        }
        return newSet;
      });

      toast.error("Failed to update favorites");
      console.error("Toggle favorite error:", error);
    }
  };

  const isFavorite = (productId: string) => {
    return favorites.has(productId);
  };

  return (
    <FavoriteContext.Provider
      value={{ favorites, toggleFavorite, isFavorite, loadFavorites, loading }}
    >
      {children}
    </FavoriteContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoriteContext);
  if (context === undefined) {
    throw new Error("useFavorites must be used within a FavoriteProvider");
  }
  return context;
}
