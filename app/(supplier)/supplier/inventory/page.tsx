"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import {
  Package,
  Search,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Edit,
  Plus,
  Loader2,
  CheckCircle,
  XCircle,
  Filter,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface Product {
  id: string;
  name: string;
  nameHindi: string;
  image: string;
  unit: string;
  basePrice: number;
  stockQuantity: number;
  minStockLevel: number;
  isActive: boolean;
  category: {
    name: string;
    nameHindi: string;
  };
}

export default function InventoryPage() {
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [updating, setUpdating] = useState(false);

  // Edit form state
  const [editForm, setEditForm] = useState({
    stockQuantity: 0,
    basePrice: 0,
    minStockLevel: 0,
    isActive: true,
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, searchQuery, stockFilter]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/supplier/products");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch products");
      }

      setProducts(data.products || []);
    } catch (error: any) {
      console.error("Failed to fetch products:", error);
      toast.error(error.message || "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.nameHindi.includes(searchQuery) ||
          p.category.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Stock filter
    if (stockFilter === "low") {
      filtered = filtered.filter((p) => p.stockQuantity <= p.minStockLevel);
    } else if (stockFilter === "out") {
      filtered = filtered.filter((p) => p.stockQuantity === 0);
    } else if (stockFilter === "available") {
      filtered = filtered.filter((p) => p.stockQuantity > p.minStockLevel);
    } else if (stockFilter === "inactive") {
      filtered = filtered.filter((p) => !p.isActive);
    }

    setFilteredProducts(filtered);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setEditForm({
      stockQuantity: product.stockQuantity,
      basePrice: product.basePrice,
      minStockLevel: product.minStockLevel,
      isActive: product.isActive,
    });
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct) return;

    try {
      setUpdating(true);
      const res = await fetch(`/api/supplier/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update product");
      }

      toast.success("Product updated successfully");
      setEditingProduct(null);
      fetchProducts();
    } catch (error: any) {
      console.error("Update product error:", error);
      toast.error(error.message || "Failed to update product");
    } finally {
      setUpdating(false);
    }
  };

  const getStockStatus = (product: Product) => {
    if (product.stockQuantity === 0) {
      return {
        label: "Out of Stock",
        color: "bg-red-100 text-red-800",
        icon: XCircle,
      };
    } else if (product.stockQuantity <= product.minStockLevel) {
      return {
        label: "Low Stock",
        color: "bg-yellow-100 text-yellow-800",
        icon: AlertTriangle,
      };
    } else {
      return {
        label: "In Stock",
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
      };
    }
  };

  const stats = {
    totalProducts: products.length,
    lowStock: products.filter((p) => p.stockQuantity <= p.minStockLevel && p.stockQuantity > 0).length,
    outOfStock: products.filter((p) => p.stockQuantity === 0).length,
    totalValue: products.reduce((sum, p) => sum + p.basePrice * p.stockQuantity, 0),
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Package className="h-8 w-8 text-green-600" />
            Inventory Management
          </h1>
          <p className="text-gray-600 mt-2">Manage your product stock and pricing</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Products</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalProducts}</p>
                </div>
                <Package className="h-10 w-10 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Low Stock</p>
                  <p className="text-3xl font-bold text-yellow-600">{stats.lowStock}</p>
                </div>
                <AlertTriangle className="h-10 w-10 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Out of Stock</p>
                  <p className="text-3xl font-bold text-red-600">{stats.outOfStock}</p>
                </div>
                <XCircle className="h-10 w-10 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Value</p>
                  <p className="text-2xl font-bold text-green-600">{formatPrice(stats.totalValue)}</p>
                </div>
                <TrendingUp className="h-10 w-10 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="sm:w-48">
                <Select value={stockFilter} onValueChange={setStockFilter}>
                  <SelectTrigger>
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Products</SelectItem>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="low">Low Stock</SelectItem>
                    <SelectItem value="out">Out of Stock</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Table */}
        <Card>
          <CardHeader>
            <CardTitle>Products ({filteredProducts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b">
                  <tr className="text-left text-sm text-gray-600">
                    <th className="pb-3 font-semibold">Product</th>
                    <th className="pb-3 font-semibold">Category</th>
                    <th className="pb-3 font-semibold">Price</th>
                    <th className="pb-3 font-semibold">Stock</th>
                    <th className="pb-3 font-semibold">Min Level</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => {
                    const stockStatus = getStockStatus(product);
                    const StockIcon = stockStatus.icon;

                    return (
                      <tr key={product.id} className="border-b last:border-0">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-12 bg-gray-100 rounded flex-shrink-0">
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                className="object-cover rounded"
                              />
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">{product.name}</div>
                              <div className="text-sm text-gray-600">{product.nameHindi}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="text-sm">
                            <div className="font-medium text-gray-900">{product.category.name}</div>
                            <div className="text-gray-600">{product.category.nameHindi}</div>
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="font-semibold text-gray-900">{formatPrice(product.basePrice)}</div>
                          <div className="text-xs text-gray-600">per {product.unit}</div>
                        </td>
                        <td className="py-4">
                          <div className="font-semibold text-gray-900">
                            {product.stockQuantity} {product.unit}
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="text-gray-700">
                            {product.minStockLevel} {product.unit}
                          </div>
                        </td>
                        <td className="py-4">
                          <Badge className={stockStatus.color}>
                            <StockIcon className="h-3 w-3 mr-1" />
                            {stockStatus.label}
                          </Badge>
                          {!product.isActive && (
                            <Badge className="bg-gray-100 text-gray-800 ml-2">Inactive</Badge>
                          )}
                        </td>
                        <td className="py-4">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditProduct(product)}
                              >
                                <Edit className="h-4 w-4 mr-1" />
                                Edit
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit Product Inventory</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4 pt-4">
                                <div>
                                  <Label>Product Name</Label>
                                  <div className="font-semibold text-gray-900 mt-1">
                                    {editingProduct?.name} ({editingProduct?.nameHindi})
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor="stockQuantity">Stock Quantity</Label>
                                    <Input
                                      id="stockQuantity"
                                      type="number"
                                      value={editForm.stockQuantity}
                                      onChange={(e) =>
                                        setEditForm({
                                          ...editForm,
                                          stockQuantity: parseInt(e.target.value) || 0,
                                        })
                                      }
                                      min="0"
                                    />
                                  </div>

                                  <div>
                                    <Label htmlFor="minStockLevel">Min Stock Level</Label>
                                    <Input
                                      id="minStockLevel"
                                      type="number"
                                      value={editForm.minStockLevel}
                                      onChange={(e) =>
                                        setEditForm({
                                          ...editForm,
                                          minStockLevel: parseInt(e.target.value) || 0,
                                        })
                                      }
                                      min="0"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <Label htmlFor="basePrice">Base Price (per {editingProduct?.unit})</Label>
                                  <Input
                                    id="basePrice"
                                    type="number"
                                    value={editForm.basePrice}
                                    onChange={(e) =>
                                      setEditForm({
                                        ...editForm,
                                        basePrice: parseInt(e.target.value) || 0,
                                      })
                                    }
                                    min="0"
                                  />
                                </div>

                                <div className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    id="isActive"
                                    checked={editForm.isActive}
                                    onChange={(e) =>
                                      setEditForm({
                                        ...editForm,
                                        isActive: e.target.checked,
                                      })
                                    }
                                    className="h-4 w-4"
                                  />
                                  <Label htmlFor="isActive" className="cursor-pointer">
                                    Product is active and available for ordering
                                  </Label>
                                </div>

                                <div className="flex gap-3 pt-4">
                                  <Button
                                    onClick={handleUpdateProduct}
                                    disabled={updating}
                                    className="flex-1"
                                  >
                                    {updating ? (
                                      <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Updating...
                                      </>
                                    ) : (
                                      "Update Product"
                                    )}
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredProducts.length === 0 && (
                <div className="text-center py-12">
                  <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No products found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
