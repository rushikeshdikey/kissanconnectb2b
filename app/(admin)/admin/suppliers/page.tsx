"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  UserCog,
  Search,
  Loader2,
  CheckCircle,
  Eye,
  Mail,
  Phone,
  MapPin,
  Package,
  TruckIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { formatPrice } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Supplier {
  id: string;
  businessName: string;
  type: string;
  gstNumber: string | null;
  fssaiNumber: string | null;
  address: any;
  deliveryRadius: number;
  minOrderValue: number;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  _count: {
    products: number;
    orders: number;
  };
}

export default function AdminSuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  useEffect(() => {
    filterSuppliers();
  }, [suppliers, searchQuery, statusFilter]);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/suppliers");

      if (response.ok) {
        const data = await response.json();
        setSuppliers(data.suppliers || []);
      } else {
        toast.error("Failed to fetch suppliers");
      }
    } catch (error) {
      console.error("Failed to fetch suppliers:", error);
      toast.error("Failed to load suppliers");
    } finally {
      setLoading(false);
    }
  };

  const filterSuppliers = () => {
    let filtered = suppliers;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (supplier) =>
          supplier.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          supplier.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          supplier.user.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== "ALL") {
      if (statusFilter === "VERIFIED") {
        filtered = filtered.filter((s) => s.isVerified);
      } else if (statusFilter === "PENDING") {
        filtered = filtered.filter((s) => !s.isVerified);
      } else if (statusFilter === "ACTIVE") {
        filtered = filtered.filter((s) => s.isActive);
      } else if (statusFilter === "INACTIVE") {
        filtered = filtered.filter((s) => !s.isActive);
      }
    }

    setFilteredSuppliers(filtered);
  };

  const handleApprove = async (supplierId: string) => {
    try {
      setActionLoading(true);
      const response = await fetch(`/api/admin/suppliers/${supplierId}/approve`, {
        method: "POST",
      });

      if (response.ok) {
        toast.success("Supplier approved successfully");
        fetchSuppliers();
        setShowDetailsDialog(false);
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to approve supplier");
      }
    } catch (error) {
      console.error("Failed to approve supplier:", error);
      toast.error("Failed to approve supplier");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleActive = async (supplierId: string, currentStatus: boolean) => {
    try {
      setActionLoading(true);
      const response = await fetch(`/api/admin/suppliers/${supplierId}/toggle-active`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      if (response.ok) {
        toast.success(`Supplier ${!currentStatus ? "activated" : "deactivated"} successfully`);
        fetchSuppliers();
        setShowDetailsDialog(false);
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to update supplier status");
      }
    } catch (error) {
      console.error("Failed to update supplier status:", error);
      toast.error("Failed to update supplier status");
    } finally {
      setActionLoading(false);
    }
  };

  const formatAddress = (address: any) => {
    if (typeof address === "string") return address;
    return `${address.street}, ${address.area}, ${address.city}, ${address.state} - ${address.pincode}`;
  };

  const formatSupplierType = (type: string) => {
    const types: Record<string, string> = {
      FARMER: "Farmer (किसान)",
      MANDI_TRADER: "Mandi Trader (मंडी व्यापारी)",
      WHOLESALER: "Wholesaler (थोक विक्रेता)",
    };
    return types[type] || type;
  };

  const stats = {
    total: suppliers.length,
    verified: suppliers.filter((s) => s.isVerified).length,
    pending: suppliers.filter((s) => !s.isVerified).length,
    active: suppliers.filter((s) => s.isActive).length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Supplier Management</h1>
        <p className="text-gray-600 mt-1">Manage and approve supplier accounts</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Suppliers</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{stats.verified}</div>
            <div className="text-sm text-gray-600">Verified</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
            <div className="text-sm text-gray-600">Pending</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{stats.active}</div>
            <div className="text-sm text-gray-600">Active</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, email, or business..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="VERIFIED">Verified</SelectItem>
                  <SelectItem value="PENDING">Pending Approval</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Suppliers List */}
      {filteredSuppliers.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <UserCog className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No suppliers found
            </h3>
            <p className="text-gray-600">
              {searchQuery || statusFilter !== "ALL"
                ? "Try adjusting your filters"
                : "No suppliers have registered yet"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredSuppliers.map((supplier) => (
            <Card key={supplier.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {supplier.businessName}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge variant="outline">
                            {formatSupplierType(supplier.type)}
                          </Badge>
                          <Badge
                            className={
                              supplier.isVerified
                                ? "bg-green-100 text-green-800"
                                : "bg-orange-100 text-orange-800"
                            }
                          >
                            {supplier.isVerified ? "Verified" : "Pending"}
                          </Badge>
                          <Badge
                            className={
                              supplier.isActive
                                ? "bg-blue-100 text-blue-800"
                                : "bg-gray-100 text-gray-800"
                            }
                          >
                            {supplier.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <UserCog className="h-4 w-4" />
                        <span>{supplier.user.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="h-4 w-4" />
                        <span>{supplier.user.email}</span>
                      </div>
                      {supplier.user.phone && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone className="h-4 w-4" />
                          <span>{supplier.user.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-gray-600">
                        <Package className="h-4 w-4" />
                        <span>{supplier._count.products} products</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <TruckIcon className="h-4 w-4" />
                        <span>{supplier.deliveryRadius} km radius</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedSupplier(supplier);
                        setShowDetailsDialog(true);
                      }}
                      className="flex-1 md:flex-none"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                    {!supplier.isVerified && (
                      <Button
                        size="sm"
                        onClick={() => handleApprove(supplier.id)}
                        disabled={actionLoading}
                        className="flex-1 md:flex-none bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Supplier Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Supplier Details</DialogTitle>
            <DialogDescription>
              View and manage supplier information
            </DialogDescription>
          </DialogHeader>
          {selectedSupplier && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Business Name</p>
                  <p className="font-semibold">{selectedSupplier.businessName}</p>
                </div>
                <div>
                  <p className="text-gray-600">Supplier Type</p>
                  <p className="font-semibold">
                    {formatSupplierType(selectedSupplier.type)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Owner Name</p>
                  <p className="font-semibold">{selectedSupplier.user.name}</p>
                </div>
                <div>
                  <p className="text-gray-600">Email</p>
                  <p className="font-semibold">{selectedSupplier.user.email}</p>
                </div>
                <div>
                  <p className="text-gray-600">Phone</p>
                  <p className="font-semibold">
                    {selectedSupplier.user.phone || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">GST Number</p>
                  <p className="font-semibold">
                    {selectedSupplier.gstNumber || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">FSSAI Number</p>
                  <p className="font-semibold">
                    {selectedSupplier.fssaiNumber || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Delivery Radius</p>
                  <p className="font-semibold">{selectedSupplier.deliveryRadius} km</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600">Minimum Order Value</p>
                  <p className="font-semibold">{formatPrice(selectedSupplier.minOrderValue)}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600">Address</p>
                  <p className="font-semibold">{formatAddress(selectedSupplier.address)}</p>
                </div>
                <div>
                  <p className="text-gray-600">Status</p>
                  <div className="flex gap-2 mt-1">
                    <Badge
                      className={
                        selectedSupplier.isVerified
                          ? "bg-green-100 text-green-800"
                          : "bg-orange-100 text-orange-800"
                      }
                    >
                      {selectedSupplier.isVerified ? "Verified" : "Pending"}
                    </Badge>
                    <Badge
                      className={
                        selectedSupplier.isActive
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }
                    >
                      {selectedSupplier.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
                <div>
                  <p className="text-gray-600">Total Products</p>
                  <p className="font-semibold">{selectedSupplier._count.products}</p>
                </div>
                <div>
                  <p className="text-gray-600">Total Orders Received</p>
                  <p className="font-semibold">{selectedSupplier._count.orders}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600">Registered On</p>
                  <p className="font-semibold">
                    {new Date(selectedSupplier.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            {selectedSupplier && !selectedSupplier.isVerified && (
              <Button
                onClick={() => handleApprove(selectedSupplier.id)}
                disabled={actionLoading}
                className="bg-green-600 hover:bg-green-700"
              >
                {actionLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                Approve Supplier
              </Button>
            )}
            {selectedSupplier && (
              <Button
                variant="outline"
                onClick={() =>
                  handleToggleActive(selectedSupplier.id, selectedSupplier.isActive)
                }
                disabled={actionLoading}
              >
                {selectedSupplier.isActive ? "Deactivate" : "Activate"}
              </Button>
            )}
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
