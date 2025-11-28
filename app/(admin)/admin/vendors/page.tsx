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
  Users,
  Search,
  Loader2,
  CheckCircle,
  XCircle,
  Eye,
  Mail,
  Phone,
  MapPin,
  Building,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Vendor {
  id: string;
  businessName: string;
  businessType: string;
  gstNumber: string | null;
  address: any;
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
    orders: number;
  };
}

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [filteredVendors, setFilteredVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchVendors();
  }, []);

  useEffect(() => {
    filterVendors();
  }, [vendors, searchQuery, statusFilter]);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/vendors");

      if (response.ok) {
        const data = await response.json();
        setVendors(data.vendors || []);
      } else {
        toast.error("Failed to fetch vendors");
      }
    } catch (error) {
      console.error("Failed to fetch vendors:", error);
      toast.error("Failed to load vendors");
    } finally {
      setLoading(false);
    }
  };

  const filterVendors = () => {
    let filtered = vendors;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (vendor) =>
          vendor.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          vendor.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          vendor.user.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== "ALL") {
      if (statusFilter === "VERIFIED") {
        filtered = filtered.filter((v) => v.isVerified);
      } else if (statusFilter === "PENDING") {
        filtered = filtered.filter((v) => !v.isVerified);
      } else if (statusFilter === "ACTIVE") {
        filtered = filtered.filter((v) => v.isActive);
      } else if (statusFilter === "INACTIVE") {
        filtered = filtered.filter((v) => !v.isActive);
      }
    }

    setFilteredVendors(filtered);
  };

  const handleApprove = async (vendorId: string) => {
    try {
      setActionLoading(true);
      const response = await fetch(`/api/admin/vendors/${vendorId}/approve`, {
        method: "POST",
      });

      if (response.ok) {
        toast.success("Vendor approved successfully");
        fetchVendors();
        setShowDetailsDialog(false);
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to approve vendor");
      }
    } catch (error) {
      console.error("Failed to approve vendor:", error);
      toast.error("Failed to approve vendor");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleActive = async (vendorId: string, currentStatus: boolean) => {
    try {
      setActionLoading(true);
      const response = await fetch(`/api/admin/vendors/${vendorId}/toggle-active`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      if (response.ok) {
        toast.success(`Vendor ${!currentStatus ? "activated" : "deactivated"} successfully`);
        fetchVendors();
        setShowDetailsDialog(false);
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to update vendor status");
      }
    } catch (error) {
      console.error("Failed to update vendor status:", error);
      toast.error("Failed to update vendor status");
    } finally {
      setActionLoading(false);
    }
  };

  const formatAddress = (address: any) => {
    if (typeof address === "string") return address;
    return `${address.street}, ${address.area}, ${address.city}, ${address.state} - ${address.pincode}`;
  };

  const stats = {
    total: vendors.length,
    verified: vendors.filter((v) => v.isVerified).length,
    pending: vendors.filter((v) => !v.isVerified).length,
    active: vendors.filter((v) => v.isActive).length,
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
        <h1 className="text-3xl font-bold text-gray-900">Vendor Management</h1>
        <p className="text-gray-600 mt-1">Manage and approve vendor accounts</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Vendors</div>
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

      {/* Vendors List */}
      {filteredVendors.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No vendors found
            </h3>
            <p className="text-gray-600">
              {searchQuery || statusFilter !== "ALL"
                ? "Try adjusting your filters"
                : "No vendors have registered yet"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredVendors.map((vendor) => (
            <Card key={vendor.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {vendor.businessName}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">
                            {vendor.businessType.replace(/_/g, " ")}
                          </Badge>
                          <Badge
                            className={
                              vendor.isVerified
                                ? "bg-green-100 text-green-800"
                                : "bg-orange-100 text-orange-800"
                            }
                          >
                            {vendor.isVerified ? "Verified" : "Pending"}
                          </Badge>
                          <Badge
                            className={
                              vendor.isActive
                                ? "bg-blue-100 text-blue-800"
                                : "bg-gray-100 text-gray-800"
                            }
                          >
                            {vendor.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Users className="h-4 w-4" />
                        <span>{vendor.user.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="h-4 w-4" />
                        <span>{vendor.user.email}</span>
                      </div>
                      {vendor.user.phone && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone className="h-4 w-4" />
                          <span>{vendor.user.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-gray-600">
                        <Building className="h-4 w-4" />
                        <span>{vendor._count.orders} orders</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedVendor(vendor);
                        setShowDetailsDialog(true);
                      }}
                      className="flex-1 md:flex-none"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                    {!vendor.isVerified && (
                      <Button
                        size="sm"
                        onClick={() => handleApprove(vendor.id)}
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

      {/* Vendor Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Vendor Details</DialogTitle>
            <DialogDescription>
              View and manage vendor information
            </DialogDescription>
          </DialogHeader>
          {selectedVendor && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Business Name</p>
                  <p className="font-semibold">{selectedVendor.businessName}</p>
                </div>
                <div>
                  <p className="text-gray-600">Business Type</p>
                  <p className="font-semibold">
                    {selectedVendor.businessType.replace(/_/g, " ")}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Owner Name</p>
                  <p className="font-semibold">{selectedVendor.user.name}</p>
                </div>
                <div>
                  <p className="text-gray-600">Email</p>
                  <p className="font-semibold">{selectedVendor.user.email}</p>
                </div>
                <div>
                  <p className="text-gray-600">Phone</p>
                  <p className="font-semibold">
                    {selectedVendor.user.phone || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">GST Number</p>
                  <p className="font-semibold">
                    {selectedVendor.gstNumber || "Not provided"}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600">Address</p>
                  <p className="font-semibold">{formatAddress(selectedVendor.address)}</p>
                </div>
                <div>
                  <p className="text-gray-600">Status</p>
                  <div className="flex gap-2 mt-1">
                    <Badge
                      className={
                        selectedVendor.isVerified
                          ? "bg-green-100 text-green-800"
                          : "bg-orange-100 text-orange-800"
                      }
                    >
                      {selectedVendor.isVerified ? "Verified" : "Pending"}
                    </Badge>
                    <Badge
                      className={
                        selectedVendor.isActive
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }
                    >
                      {selectedVendor.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
                <div>
                  <p className="text-gray-600">Total Orders</p>
                  <p className="font-semibold">{selectedVendor._count.orders}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600">Registered On</p>
                  <p className="font-semibold">
                    {new Date(selectedVendor.createdAt).toLocaleDateString("en-IN", {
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
            {selectedVendor && !selectedVendor.isVerified && (
              <Button
                onClick={() => handleApprove(selectedVendor.id)}
                disabled={actionLoading}
                className="bg-green-600 hover:bg-green-700"
              >
                {actionLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                Approve Vendor
              </Button>
            )}
            {selectedVendor && (
              <Button
                variant="outline"
                onClick={() =>
                  handleToggleActive(selectedVendor.id, selectedVendor.isActive)
                }
                disabled={actionLoading}
              >
                {selectedVendor.isActive ? "Deactivate" : "Activate"}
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
