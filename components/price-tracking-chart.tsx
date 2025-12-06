"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, ArrowUp, ArrowDown } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface PriceHistory {
  id: string;
  price: number;
  priceChange: number | null;
  changePercent: number | null;
  reason: string | null;
  createdAt: string;
}

interface PriceStats {
  currentPrice: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  priceChange: number;
  priceChangePercent: number;
}

interface PriceTrackingChartProps {
  productName: string;
  productNameHindi: string;
  unit: string;
  history: PriceHistory[];
  stats: PriceStats;
}

export function PriceTrackingChart({
  productName,
  productNameHindi,
  unit,
  history,
  stats,
}: PriceTrackingChartProps) {
  const getTrendIcon = () => {
    if (stats.priceChange > 0) {
      return <TrendingUp className="h-5 w-5 text-red-600" />;
    } else if (stats.priceChange < 0) {
      return <TrendingDown className="h-5 w-5 text-green-600" />;
    }
    return <Minus className="h-5 w-5 text-gray-600" />;
  };

  const getTrendColor = () => {
    if (stats.priceChange > 0) return "text-red-600";
    if (stats.priceChange < 0) return "text-green-600";
    return "text-gray-600";
  };

  const getChangeBadge = (change: number | null, changePercent: number | null) => {
    if (!change || !changePercent) {
      return <Badge variant="outline">No change</Badge>;
    }

    const isIncrease = change > 0;
    const color = isIncrease ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800";
    const Icon = isIncrease ? ArrowUp : ArrowDown;

    return (
      <Badge className={color}>
        <Icon className="h-3 w-3 mr-1" />
        {Math.abs(changePercent).toFixed(1)}%
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Price Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Current Price
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPrice(stats.currentPrice)}
            </div>
            <p className="text-xs text-gray-500">per {unit}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Lowest Price
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatPrice(stats.minPrice)}
            </div>
            <p className="text-xs text-gray-500">in period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Highest Price
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatPrice(stats.maxPrice)}
            </div>
            <p className="text-xs text-gray-500">in period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Average Price
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatPrice(stats.avgPrice)}
            </div>
            <p className="text-xs text-gray-500">in period</p>
          </CardContent>
        </Card>
      </div>

      {/* Price Trend Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {getTrendIcon()}
              <CardTitle>
                {productName} ({productNameHindi})
              </CardTitle>
            </div>
            <div className={`flex items-center gap-2 ${getTrendColor()}`}>
              <span className="text-2xl font-bold">
                {formatPrice(Math.abs(stats.priceChange))}
              </span>
              <span className="text-sm">
                ({stats.priceChangePercent > 0 ? "+" : ""}
                {stats.priceChangePercent.toFixed(1)}%)
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600">
            {stats.priceChange > 0 && (
              <>
                Price has <span className="font-semibold text-red-600">increased</span> by{" "}
                {formatPrice(stats.priceChange)} compared to the start of the period.
              </>
            )}
            {stats.priceChange < 0 && (
              <>
                Price has <span className="font-semibold text-green-600">decreased</span> by{" "}
                {formatPrice(Math.abs(stats.priceChange))} compared to the start of the period.
              </>
            )}
            {stats.priceChange === 0 && (
              <>Price has remained stable during this period.</>
            )}
          </p>
        </CardContent>
      </Card>

      {/* Price History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Price History</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No price history available for this period</p>
            </div>
          ) : (
            <div className="space-y-2">
              {history.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div className="text-lg font-semibold">
                        {formatPrice(entry.price)}
                      </div>
                      {getChangeBadge(entry.priceChange, entry.changePercent)}
                    </div>
                    {entry.reason && (
                      <p className="text-sm text-gray-600 mt-1">{entry.reason}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">
                      {new Date(entry.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(entry.createdAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Simple Line Chart Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Price Trend Chart</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative h-64">
            {history.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                No data to display
              </div>
            ) : (
              <div className="h-full flex items-end gap-2">
                {history.slice().reverse().map((entry, index) => {
                  const maxPrice = Math.max(...history.map((h) => h.price));
                  const heightPercent = (entry.price / maxPrice) * 100;

                  return (
                    <div
                      key={entry.id}
                      className="flex-1 flex flex-col items-center group relative"
                    >
                      <div
                        className="w-full bg-green-500 rounded-t hover:bg-green-600 transition-colors"
                        style={{ height: `${heightPercent}%` }}
                      >
                        {/* Tooltip */}
                        <div className="hidden group-hover:block absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                          {formatPrice(entry.price)}
                          <br />
                          {new Date(entry.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </div>
                      </div>
                      {index % Math.ceil(history.length / 5) === 0 && (
                        <div className="text-xs text-gray-500 mt-1 transform -rotate-45 origin-top-left">
                          {new Date(entry.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
