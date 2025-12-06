"use client";

import { useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  Loader2,
  ArrowRight,
  Info,
} from "lucide-react";
import toast from "react-hot-toast";
import Papa from "papaparse";

interface CSVRow {
  "Product ID": string;
  "Product Name": string;
  Quantity: string;
  Unit: string;
  Price: string;
}

interface ParsedOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  pricePerUnit: number;
  valid: boolean;
  errors: string[];
}

export default function BulkOrderPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [parsedItems, setParsedItems] = useState<ParsedOrderItem[]>([]);
  const [validItems, setValidItems] = useState<ParsedOrderItem[]>([]);
  const [invalidItems, setInvalidItems] = useState<ParsedOrderItem[]>([]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== "text/csv" && !selectedFile.name.endsWith(".csv")) {
        toast.error("Please select a CSV file");
        return;
      }
      setFile(selectedFile);
      setParsedItems([]);
      setValidItems([]);
      setInvalidItems([]);
    }
  };

  const handleParseCSV = () => {
    if (!file) {
      toast.error("Please select a file first");
      return;
    }

    setParsing(true);

    Papa.parse<CSVRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const items: ParsedOrderItem[] = results.data.map((row, index) => {
          const errors: string[] = [];

          // Validate Product ID
          if (!row["Product ID"] || !row["Product ID"].trim()) {
            errors.push("Product ID is required");
          }

          // Validate Product Name
          if (!row["Product Name"] || !row["Product Name"].trim()) {
            errors.push("Product Name is required");
          }

          // Validate Quantity
          const quantity = parseFloat(row.Quantity);
          if (!row.Quantity || isNaN(quantity) || quantity <= 0) {
            errors.push("Valid quantity is required");
          }

          // Validate Price
          const price = parseFloat(row.Price);
          if (!row.Price || isNaN(price) || price <= 0) {
            errors.push("Valid price is required");
          }

          return {
            productId: row["Product ID"]?.trim() || "",
            productName: row["Product Name"]?.trim() || "",
            quantity: quantity || 0,
            pricePerUnit: price || 0,
            valid: errors.length === 0,
            errors,
          };
        });

        const valid = items.filter(item => item.valid);
        const invalid = items.filter(item => !item.valid);

        setParsedItems(items);
        setValidItems(valid);
        setInvalidItems(invalid);
        setParsing(false);

        if (valid.length > 0) {
          toast.success(`Successfully parsed ${valid.length} valid items`);
        }
        if (invalid.length > 0) {
          toast.error(`Found ${invalid.length} invalid items`);
        }
      },
      error: (error) => {
        console.error("CSV parse error:", error);
        toast.error("Failed to parse CSV file");
        setParsing(false);
      },
    });
  };

  const handleSubmitOrder = async () => {
    if (validItems.length === 0) {
      toast.error("No valid items to submit");
      return;
    }

    try {
      setSubmitting(true);

      // For now, we'll use a simple default delivery address
      // In production, you'd want to collect this from the user
      const orderData = {
        items: validItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          pricePerUnit: item.pricePerUnit,
        })),
        deliveryAddress: "Bulk order - Address to be confirmed",
        contactPhone: session?.user?.email || "Contact to be confirmed",
        deliveryNotes: `Bulk order with ${validItems.length} items uploaded via CSV`,
        paymentMethod: "CREDIT",
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create order");
      }

      toast.success("Bulk order created successfully!");
      router.push(`/orders/${data.order.id}`);
    } catch (error: any) {
      console.error("Submit order error:", error);
      toast.error(error.message || "Failed to submit order");
    } finally {
      setSubmitting(false);
    }
  };

  const downloadTemplate = () => {
    const csvContent = `Product ID,Product Name,Quantity,Unit,Price
example-id-1,Tomato,100,kg,50
example-id-2,Onion,200,kg,40
example-id-3,Potato,150,kg,30`;

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bulk-order-template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Template downloaded");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FileSpreadsheet className="h-8 w-8 text-green-600" />
            Bulk Order Upload
          </h1>
          <p className="text-gray-600 mt-2">Upload orders in bulk using a CSV file</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Instructions */}
        <Card className="mb-8 border-blue-200 bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">How to use bulk upload:</h3>
                <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                  <li>Download the CSV template below</li>
                  <li>Fill in your order details (Product ID, Name, Quantity, Unit, Price)</li>
                  <li>Upload the completed CSV file</li>
                  <li>Review parsed items and fix any errors</li>
                  <li>Submit to create your bulk order</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Template Download */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Step 1: Download Template</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Download our CSV template to ensure your data is formatted correctly.
            </p>
            <Button onClick={downloadTemplate} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Download CSV Template
            </Button>
          </CardContent>
        </Card>

        {/* File Upload */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Step 2: Upload Your CSV File</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-500 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-700 font-medium mb-2">
                  {file ? file.name : "Click to upload CSV file"}
                </p>
                <p className="text-sm text-gray-500">or drag and drop your file here</p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
              />

              {file && (
                <div className="flex gap-3">
                  <Button onClick={handleParseCSV} disabled={parsing} className="flex-1">
                    {parsing ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Parsing...
                      </>
                    ) : (
                      <>
                        <FileSpreadsheet className="h-4 w-4 mr-2" />
                        Parse CSV
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setFile(null);
                      setParsedItems([]);
                      setValidItems([]);
                      setInvalidItems([]);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                  >
                    Clear
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Parsed Results */}
        {parsedItems.length > 0 && (
          <>
            {/* Summary */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Valid Items</p>
                      <p className="text-3xl font-bold text-green-600">{validItems.length}</p>
                    </div>
                    <CheckCircle className="h-10 w-10 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Invalid Items</p>
                      <p className="text-3xl font-bold text-red-600">{invalidItems.length}</p>
                    </div>
                    <AlertCircle className="h-10 w-10 text-red-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Valid Items */}
            {validItems.length > 0 && (
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    Valid Items ({validItems.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b">
                        <tr className="text-left text-sm text-gray-600">
                          <th className="pb-3 font-semibold">Product ID</th>
                          <th className="pb-3 font-semibold">Product Name</th>
                          <th className="pb-3 font-semibold">Quantity</th>
                          <th className="pb-3 font-semibold">Price</th>
                          <th className="pb-3 font-semibold">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {validItems.map((item, index) => (
                          <tr key={index} className="border-b last:border-0">
                            <td className="py-3 text-sm font-mono">{item.productId}</td>
                            <td className="py-3">{item.productName}</td>
                            <td className="py-3">{item.quantity}</td>
                            <td className="py-3">₹{item.pricePerUnit}</td>
                            <td className="py-3 font-semibold">
                              ₹{(item.quantity * item.pricePerUnit).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="border-t font-bold">
                        <tr>
                          <td colSpan={4} className="py-3 text-right">Total:</td>
                          <td className="py-3 text-green-700">
                            ₹
                            {validItems
                              .reduce((sum, item) => sum + item.quantity * item.pricePerUnit, 0)
                              .toFixed(2)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  <div className="mt-6">
                    <Button
                      onClick={handleSubmitOrder}
                      disabled={submitting}
                      size="lg"
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                          Submitting Order...
                        </>
                      ) : (
                        <>
                          Submit Bulk Order ({validItems.length} items)
                          <ArrowRight className="h-5 w-5 ml-2" />
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Invalid Items */}
            {invalidItems.length > 0 && (
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-700">
                    <AlertCircle className="h-5 w-5" />
                    Invalid Items ({invalidItems.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {invalidItems.map((item, index) => (
                      <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-semibold text-red-900">
                              {item.productName || "Unknown Product"}
                            </p>
                            <p className="text-sm text-red-700 font-mono">{item.productId}</p>
                          </div>
                          <Badge className="bg-red-100 text-red-800">Invalid</Badge>
                        </div>
                        <div className="mt-2">
                          <p className="text-sm font-semibold text-red-900 mb-1">Errors:</p>
                          <ul className="text-sm text-red-700 list-disc list-inside">
                            {item.errors.map((error, i) => (
                              <li key={i}>{error}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}
