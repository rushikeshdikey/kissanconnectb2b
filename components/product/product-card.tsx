"use client";

import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ShoppingCart, MapPin, Heart, Info } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { ProductWithRelations } from "@/lib/types";
import { useCart } from "@/lib/cart-context";
import { useFavorites } from "@/lib/favorites-context";

interface ProductCardProps {
  product: ProductWithRelations & {
    indicativePrice?: number;
    priceVariance?: {
      min: number;
      max: number;
    };
    priceRange?: {
      min: number;
      max: number;
    };
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const handleAddToCart = () => {
    addToCart(product, product.minimumOrder);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product.id);
  };

  // Use indicative price if available, otherwise fall back to base price
  const displayPrice = product.indicativePrice || product.basePrice;
  const hasVariance = product.priceVariance && (product.priceVariance.min !== 0 || product.priceVariance.max !== 0);

  // Format variance for display (convert paise to rupees)
  const varianceText = hasVariance
    ? `±₹${Math.abs(product.priceVariance!.max) / 100}`
    : null;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <Link href={`/products/${product.slug}`}>
        <div className="relative h-48 bg-gray-100">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {product.grade && (
            <Badge className="absolute top-2 right-2 bg-green-600">Grade {product.grade}</Badge>
          )}
          {/* Favorite Button */}
          <button
            onClick={handleToggleFavorite}
            className="absolute top-2 left-2 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-sm"
          >
            <Heart
              className={`h-5 w-5 transition-colors ${
                isFavorite(product.id)
                  ? "fill-red-500 text-red-500"
                  : "text-gray-600 hover:text-red-500"
              }`}
            />
          </button>
        </div>
      </Link>

      <CardContent className="p-4 space-y-3">
        <Link href={`/products/${product.slug}`}>
          <div>
            <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">
              {product.name}
            </h3>
            <p className="text-sm text-gray-600">{product.nameHindi}</p>
          </div>
        </Link>

        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-2xl font-bold text-green-700">
            {formatPrice(displayPrice)}
          </span>
          <span className="text-sm text-gray-500">/ {product.unit.toLowerCase()}</span>

          {/* Variance Badge with Tooltip */}
          {hasVariance && varianceText && (
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge
                    variant="outline"
                    className="text-xs bg-amber-50 text-amber-700 border-amber-200 cursor-help"
                  >
                    {varianceText}
                    <Info className="h-3 w-3 ml-1" />
                  </Badge>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="text-sm">
                    <strong>Indicative Price</strong>
                  </p>
                  <p className="text-xs mt-1">
                    Final price confirmed before dispatch (may vary slightly based on market rates)
                  </p>
                  <p className="text-xs mt-1 text-gray-500">
                    Range: {formatPrice(product.priceRange!.min)} - {formatPrice(product.priceRange!.max)}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>

        {product.origin && (
          <div className="flex items-center gap-1 text-xs text-gray-600">
            <MapPin className="h-3 w-3" />
            <span>{product.origin}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-gray-500">
            Min: {product.minimumOrder} {product.unit.toLowerCase()}
          </div>
          <div className="text-xs">
            {product.stockQuantity > 0 ? (
              <span className="text-green-600 font-medium">In Stock</span>
            ) : (
              <span className="text-red-600">Out of Stock</span>
            )}
          </div>
        </div>

        <Button
          onClick={handleAddToCart}
          className="w-full"
          disabled={!product.isInStock}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          Add to Cart
        </Button>
      </CardContent>
    </Card>
  );
}
