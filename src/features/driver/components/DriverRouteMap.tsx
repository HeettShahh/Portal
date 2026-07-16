/**
 * PURPOSE & SUMMARY:
 * This file handles the visual mapping UI for driver routes. It exports a React component 
 * (`DriverRouteMap`) that takes a pickup and dropoff coordinate, calculates the actual 
 * driving path, and renders it on a clean map interface.
 * * * WHAT IT ACTUALLY DOES:
 * - Map Rendering: Initializes a MapLibre map instance using free, open-source map tiles 
 * from OpenFreeMap (saving you from expensive Google Maps API bills).
 * - Route Calculation: Hits the OSRM (Open Source Routing Machine) API to fetch the exact 
 * driving geometry, distance, and estimated travel time.
 * - Data Pass-back: Automatically converts the raw data (meters/seconds) into readable 
 * stats (miles/minutes) and fires an `onRouteCalculated` callback so the parent component 
 * can display the pricing/time info.
 * - Visuals: Draws the blue route line, drops a green marker for pickup and a red marker 
 * for dropoff, and automatically adjusts the camera zoom so the whole trip fits in frame.
 * * * LINKS & DEPENDENCIES:
 * - Map Engine: `maplibre-gl` (and its CSS).
 * - External APIs: OpenFreeMap (tiles) and Project OSRM (routing).
 * - Icons: `Loader2` from `lucide-react` for the loading state.
 */

import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

type Coordinates = {
  lat: number;
  lng: number;
};

type RouteDetails = {
  distanceMiles: number;
  durationMins: number;
};

type DriverRouteMapProps = {
  pickup: Coordinates;
  dropoff: Coordinates;
  onRouteCalculated?: (details: RouteDetails) => void;
  className?: string;
};

export function DriverRouteMap({
  pickup,
  dropoff,
  onRouteCalculated,
  className,
}: DriverRouteMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [loading, setLoading] = useState(true);

  // ---------- VALIDATION ----------
  const hasValidCoords =
    Number.isFinite(pickup.lat) &&
    Number.isFinite(pickup.lng) &&
    Number.isFinite(dropoff.lat) &&
    Number.isFinite(dropoff.lng);

  // ---------- MAP INIT ----------
  useEffect(() => {
    if (!mapContainer.current || !hasValidCoords) {
      setLoading(false);
      return;
    }

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [pickup.lng, pickup.lat],
      zoom: 12,
      interactive: false,
    });

    mapRef.current = map;

    // Silence missing sprite warnings
    map.on('styleimagemissing', (e) => {
      const emptyImage = new ImageData(1, 1);
      if (!map.hasImage(e.id)) {
        map.addImage(e.id, emptyImage);
      }
    });

    map.on('load', () => {
      fetchRoute(map);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- ROUTE FETCH ----------
  const fetchRoute = async (map: maplibregl.Map) => {
    try {
      if (!hasValidCoords) {
        setLoading(false);
        return;
      }

      const url = `https://router.project-osrm.org/route/v1/driving/${pickup.lng},${pickup.lat};${dropoff.lng},${dropoff.lat}?overview=full&geometries=geojson`;

      const response = await fetch(url);
      const data = await response.json();

      if (!data?.routes?.length) {
        setLoading(false);
        return;
      }

      const route = data.routes[0];

      // ---------- STATS ----------
      const distanceMeters = route.distance;
      const durationSeconds = route.duration;

      const details: RouteDetails = {
        distanceMiles: Number((distanceMeters * 0.000621371).toFixed(1)),
        durationMins: Math.round(durationSeconds / 60),
      };

      onRouteCalculated?.(details);

      // ---------- ROUTE SOURCE ----------
      if (!map.getSource('route')) {
        map.addSource('route', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: route.geometry,
          },
        });

        map.addLayer({
          id: 'route',
          type: 'line',
          source: 'route',
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': '#3b82f6',
            'line-width': 5,
            'line-opacity': 0.8,
          },
        });
      }

      // ---------- MARKERS ----------
      new maplibregl.Marker({ color: '#22c55e' })
        .setLngLat([pickup.lng, pickup.lat])
        .addTo(map);

      new maplibregl.Marker({ color: '#ef4444' })
        .setLngLat([dropoff.lng, dropoff.lat])
        .addTo(map);

      // ---------- FIT BOUNDS ----------
      const bounds = new maplibregl.LngLatBounds();
      bounds.extend([pickup.lng, pickup.lat]);
      bounds.extend([dropoff.lng, dropoff.lat]);

      map.fitBounds(bounds, {
        padding: 40,
        duration: 800,
      });

      setLoading(false);
    } catch (error) {
      console.error('Error fetching route:', error);
      setLoading(false);
    }
  };

  // ---------- RENDER ----------
  return (
    <div
      className={`relative w-full h-full rounded-lg overflow-hidden bg-slate-100 ${className ?? ''}`}
    >
      <div ref={mapContainer} className="w-full h-full" />

      {loading && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-xs font-medium text-slate-500">
              Calculating route...
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
