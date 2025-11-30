"use client";

import { useState, useEffect } from "react";
import { ProductCard } from "@/components/product/product-card";
import { Loader2, Heart, ShoppingBag } from "lucide-react";
import { ProductWithRelations } from "@/lib/types";
import { useFavorites } from "@/lib/favorites-context";
import toast from "react-hot-toast";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface FavoriteWithProduct {
  id: string;
  productId: string;
  product: ProductWithRelations;
  createdAt: string;
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const { favorites: favoriteIds } = useFavorites();

  useEffect(() => {
    fetchFavorites();
  }, [favoriteIds]); // Re-fetch when favorites change

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/favorites");
      const data = await res.json();

      if (res.ok) {
        setFavorites(data.favorites || []);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Failed to fetch favorites:", error);
      toast.error("Failed to load favorites");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">My Favorites</h1>

          {/* Empty State */}
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <Heart className="h-12 w-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              No Favorites Yet
            </h2>
            <p className="text-gray-600 text-center max-w-md mb-8">
              Start adding products to your favorites by clicking the heart icon on any
              product you like!
            </p>
            <Link href="/products">
              <Button className="bg-green-600 hover:bg-green-700">
                <ShoppingBag className="h-4 w-4 mr-2" />
                Browse Products
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Heart className="h-8 w-8 text-red-500 fill-red-500" />
            My Favorites
          </h1>
          <p className="text-gray-600 mt-2">
            You have {favorites.length} product{favorites.length !== 1 ? "s" : ""} in your
            favorites
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favorites.map((favorite) => (
            <ProductCard key={favorite.id} product={favorite.product} />
          ))}
        </div>
      </div>
    </div>
  );
}
