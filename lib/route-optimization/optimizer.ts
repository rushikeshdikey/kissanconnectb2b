/**
 * Route Optimization using Nearest Neighbor Algorithm
 * This is a simple but effective heuristic for the Traveling Salesman Problem (TSP)
 * For production use with Google Maps API, consider using the Distance Matrix API
 */

export interface Location {
  id: string;
  latitude: number;
  longitude: number;
  address: string;
  priority?: number; // 1-5, higher is more urgent
  estimatedServiceTime?: number; // in minutes
}

export interface OptimizedRoute {
  totalDistance: number; // in kilometers
  totalTime: number; // in minutes
  stops: Location[];
  segments: RouteSegment[];
}

export interface RouteSegment {
  from: Location;
  to: Location;
  distance: number; // in kilometers
  duration: number; // in minutes
}

/**
 * Calculate distance between two points using Haversine formula
 * Returns distance in kilometers
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Estimate travel time based on distance
 * Assumes average speed of 30 km/h in city traffic
 */
function estimateTravelTime(distanceKm: number): number {
  const averageSpeedKmh = 30;
  return (distanceKm / averageSpeedKmh) * 60; // Convert to minutes
}

/**
 * Optimize route using Nearest Neighbor Algorithm with priority consideration
 *
 * @param start Starting location (warehouse/depot)
 * @param deliveries Array of delivery locations
 * @param returnToStart Whether to return to starting point
 * @returns Optimized route
 */
export function optimizeRoute(
  start: Location,
  deliveries: Location[],
  returnToStart: boolean = false
): OptimizedRoute {
  if (deliveries.length === 0) {
    return {
      totalDistance: 0,
      totalTime: 0,
      stops: [start],
      segments: [],
    };
  }

  const unvisited = [...deliveries];
  const route: Location[] = [start];
  const segments: RouteSegment[] = [];
  let totalDistance = 0;
  let totalTime = 0;

  let current = start;

  // Nearest Neighbor Algorithm with Priority Weighting
  while (unvisited.length > 0) {
    let nearestIndex = 0;
    let minScore = Infinity;

    for (let i = 0; i < unvisited.length; i++) {
      const distance = calculateDistance(
        current.latitude,
        current.longitude,
        unvisited[i].latitude,
        unvisited[i].longitude
      );

      // Score combines distance with priority
      // Higher priority locations get preference even if slightly farther
      const priorityWeight = (6 - (unvisited[i].priority || 3)) * 2; // Lower score for higher priority
      const score = distance * priorityWeight;

      if (score < minScore) {
        minScore = score;
        nearestIndex = i;
      }
    }

    const next = unvisited[nearestIndex];
    const distance = calculateDistance(
      current.latitude,
      current.longitude,
      next.latitude,
      next.longitude
    );
    const travelTime = estimateTravelTime(distance);
    const serviceTime = next.estimatedServiceTime || 5; // Default 5 minutes

    segments.push({
      from: current,
      to: next,
      distance,
      duration: travelTime,
    });

    totalDistance += distance;
    totalTime += travelTime + serviceTime;

    route.push(next);
    current = next;
    unvisited.splice(nearestIndex, 1);
  }

  // Return to start if required
  if (returnToStart && deliveries.length > 0) {
    const distance = calculateDistance(
      current.latitude,
      current.longitude,
      start.latitude,
      start.longitude
    );
    const travelTime = estimateTravelTime(distance);

    segments.push({
      from: current,
      to: start,
      distance,
      duration: travelTime,
    });

    totalDistance += distance;
    totalTime += travelTime;
    route.push(start);
  }

  return {
    totalDistance: Math.round(totalDistance * 100) / 100,
    totalTime: Math.round(totalTime),
    stops: route,
    segments,
  };
}

/**
 * Group deliveries by geographic clusters
 * Useful for assigning deliveries to multiple delivery personnel
 */
export function clusterDeliveries(
  deliveries: Location[],
  maxClusters: number = 3
): Location[][] {
  if (deliveries.length <= maxClusters) {
    return deliveries.map((d) => [d]);
  }

  // Simple K-means clustering
  // For production, consider using a proper clustering library

  // Initialize centroids randomly
  const centroids: { lat: number; lon: number }[] = [];
  const shuffled = [...deliveries].sort(() => Math.random() - 0.5);
  for (let i = 0; i < maxClusters; i++) {
    centroids.push({
      lat: shuffled[i].latitude,
      lon: shuffled[i].longitude,
    });
  }

  // Assign deliveries to nearest centroid
  const clusters: Location[][] = Array.from({ length: maxClusters }, () => []);

  deliveries.forEach((delivery) => {
    let nearestCluster = 0;
    let minDistance = Infinity;

    centroids.forEach((centroid, i) => {
      const distance = calculateDistance(
        delivery.latitude,
        delivery.longitude,
        centroid.lat,
        centroid.lon
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearestCluster = i;
      }
    });

    clusters[nearestCluster].push(delivery);
  });

  return clusters.filter((cluster) => cluster.length > 0);
}

/**
 * Calculate total distance for a given route
 */
export function calculateRouteDistance(stops: Location[]): number {
  let totalDistance = 0;

  for (let i = 0; i < stops.length - 1; i++) {
    const distance = calculateDistance(
      stops[i].latitude,
      stops[i].longitude,
      stops[i + 1].latitude,
      stops[i + 1].longitude
    );
    totalDistance += distance;
  }

  return Math.round(totalDistance * 100) / 100;
}

/**
 * Get estimated arrival time for each stop
 */
export function getEstimatedArrivalTimes(
  route: OptimizedRoute,
  startTime: Date = new Date()
): { location: Location; estimatedArrival: Date }[] {
  const arrivals: { location: Location; estimatedArrival: Date }[] = [];
  let currentTime = new Date(startTime);

  route.stops.forEach((stop, index) => {
    if (index > 0) {
      const segment = route.segments[index - 1];
      currentTime = new Date(
        currentTime.getTime() + segment.duration * 60 * 1000
      );
    }

    arrivals.push({
      location: stop,
      estimatedArrival: new Date(currentTime),
    });

    // Add service time for next calculation
    if (index < route.stops.length - 1) {
      const serviceTime = stop.estimatedServiceTime || 5;
      currentTime = new Date(currentTime.getTime() + serviceTime * 60 * 1000);
    }
  });

  return arrivals;
}
