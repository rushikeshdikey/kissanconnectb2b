"use client";

import { useState, useEffect } from "react";
import { MapPin, Navigation, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";

interface Location {
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  fullAddress?: string;
}

interface LocationSelectorProps {
  onLocationChange?: (location: Location) => void;
  showInHeader?: boolean;
}

const POPULAR_CITIES = [
  { city: "Nagpur", state: "Maharashtra", pincode: "440001" },
  { city: "Mumbai", state: "Maharashtra", pincode: "400001" },
  { city: "Pune", state: "Maharashtra", pincode: "411001" },
  { city: "Nashik", state: "Maharashtra", pincode: "422001" },
  { city: "Amravati", state: "Maharashtra", pincode: "444601" },
  { city: "Aurangabad", state: "Maharashtra", pincode: "431001" },
];

export function LocationSelector({ onLocationChange, showInHeader = false }: LocationSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // Load location from localStorage
    const savedLocation = localStorage.getItem("vendorDeliveryLocation");
    if (savedLocation) {
      try {
        const location = JSON.parse(savedLocation);
        setCurrentLocation(location);
      } catch (e) {
        console.error("Failed to parse saved location:", e);
      }
    } else {
      // Show modal on first visit
      setIsOpen(true);
    }
  }, []);

  const detectLocation = async () => {
    setIsDetecting(true);

    try {
      // Get GPS coordinates
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error("Geolocation is not supported by your browser"));
          return;
        }

        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });

      const { latitude, longitude } = position.coords;

      // Reverse geocode to get address
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
        {
          headers: {
            "User-Agent": "VEEGIE-B2B-App",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to detect location");
      }

      const data = await response.json();
      const address = data.address;

      const location: Location = {
        city: address.city || address.town || address.village || address.suburb || "",
        state: address.state || "",
        pincode: address.postcode || "",
        latitude,
        longitude,
        fullAddress: data.display_name,
      };

      if (!location.city) {
        throw new Error("Could not determine city from your location");
      }

      setCurrentLocation(location);
      localStorage.setItem("vendorDeliveryLocation", JSON.stringify(location));
      onLocationChange?.(location);

      // Dispatch custom event for location change
      window.dispatchEvent(new Event("locationChanged"));

      setIsOpen(false);
      toast.success(`Location set to ${location.city}, ${location.state}`);
    } catch (error: any) {
      console.error("Location detection error:", error);

      if (error.code === 1) {
        toast.error("Location access denied. Please enable location permissions and try again.");
      } else if (error.code === 2) {
        toast.error("Location unavailable. Please try again or select manually.");
      } else if (error.code === 3) {
        toast.error("Location request timed out. Please try again.");
      } else {
        toast.error(error.message || "Failed to detect location. Please select manually.");
      }
    } finally {
      setIsDetecting(false);
    }
  };

  const selectCity = (city: { city: string; state: string; pincode: string }) => {
    const location: Location = {
      city: city.city,
      state: city.state,
      pincode: city.pincode,
    };

    setCurrentLocation(location);
    localStorage.setItem("vendorDeliveryLocation", JSON.stringify(location));
    onLocationChange?.(location);

    // Dispatch custom event for location change
    window.dispatchEvent(new Event("locationChanged"));

    setIsOpen(false);
    toast.success(`Delivery location set to ${city.city}`);
  };

  const filteredCities = POPULAR_CITIES.filter(
    (city) =>
      city.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.state.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (showInHeader) {
    return (
      <>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 text-sm"
        >
          <MapPin className="h-4 w-4 text-green-600" />
          <div className="text-left">
            <div className="text-xs text-gray-500">Deliver to</div>
            <div className="font-medium text-gray-900">
              {currentLocation ? currentLocation.city : "Select Location"}
            </div>
          </div>
        </Button>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Select Delivery Location</DialogTitle>
              <DialogDescription>
                Choose your delivery location to see available products in your area
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Auto-detect button */}
              <Button
                onClick={detectLocation}
                disabled={isDetecting}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                <Navigation className="h-4 w-4 mr-2" />
                {isDetecting ? "Detecting Location..." : "Detect My Location"}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">Or select manually</span>
                </div>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search city..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Popular cities */}
              <div className="max-h-64 overflow-y-auto space-y-1">
                {filteredCities.map((city) => (
                  <button
                    key={city.pincode}
                    onClick={() => selectCity(city)}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors border border-gray-200"
                  >
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-gray-400 mt-1 flex-shrink-0" />
                      <div>
                        <div className="font-medium text-gray-900">{city.city}</div>
                        <div className="text-sm text-gray-500">
                          {city.state} - {city.pincode}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <div className="w-full">
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-yellow-900">
              Accurate Location Required
            </p>
            <p className="text-sm text-yellow-700 mt-1">
              For precise delivery services, we need your exact location. Please use the
              &quot;Detect Location&quot; button to automatically fill your address with GPS
              coordinates.
            </p>
          </div>
        </div>
      </div>

      <Button
        onClick={detectLocation}
        disabled={isDetecting}
        className="w-full bg-green-600 hover:bg-green-700"
      >
        <Navigation className="h-4 w-4 mr-2" />
        {isDetecting ? "Detecting Location..." : "Detect My Location"}
      </Button>

      {currentLocation && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-green-600 mt-1" />
              <div>
                <div className="font-medium text-green-900">{currentLocation.city}</div>
                <div className="text-sm text-green-700">
                  {currentLocation.state} - {currentLocation.pincode}
                </div>
                {currentLocation.fullAddress && (
                  <div className="text-xs text-green-600 mt-1">
                    {currentLocation.fullAddress}
                  </div>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(true)}
              className="text-green-700 hover:text-green-900"
            >
              Change
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
