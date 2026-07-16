import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

interface Coord {
  lat: number;
  lng: number;
}

interface RoutePreviewMapProps {
  pickup: Coord;
  dropoff: Coord;
  className?: string;
}

export function RoutePreviewMap({ pickup, dropoff, className }: RoutePreviewMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;
    if (map.current) return; // Initialize only once

    // 1. Initialize Map
    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.openfreemap.org/styles/liberty', // Free tiles
      center: [pickup.lng, pickup.lat],
      zoom: 12,
      interactive: false, // Disable interaction for a preview card
      attributionControl: false,
    });

    // 2. Add Route Layer on Load
    map.current.on('load', async () => {
      if (!map.current) return;

      // Add Markers
      new maplibregl.Marker({ color: '#10b981' }) // Emerald-500 (Pickup)
        .setLngLat([pickup.lng, pickup.lat])
        .addTo(map.current);

      new maplibregl.Marker({ color: '#ef4444' }) // Red-500 (Dropoff)
        .setLngLat([dropoff.lng, dropoff.lat])
        .addTo(map.current);

      // 3. Fetch Route from OSRM
      try {
        const query = `${pickup.lng},${pickup.lat};${dropoff.lng},${dropoff.lat}`;
        const url = `https://router.project-osrm.org/route/v1/driving/${query}?overview=full&geometries=geojson`;
        
        const response = await fetch(url);
        const data = await response.json();

        if (data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          const geometry = route.geometry;

          // Add Route Source
          map.current.addSource('route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: geometry,
            },
          });

          // Add Route Line Layer
          map.current.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': '#2563EB', // Blue-600
              'line-width': 4,
              'line-opacity': 0.8,
            },
          });

          // 4. Fit Bounds to show entire route
          const bounds = new maplibregl.LngLatBounds();
          bounds.extend([pickup.lng, pickup.lat]);
          bounds.extend([dropoff.lng, dropoff.lat]);
          
          map.current.fitBounds(bounds, { 
            padding: 40, // Padding around the edges
            duration: 1000 // Smooth animation
          });
        }
      } catch (err) {
        console.error("Failed to fetch route preview", err);
      }
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [pickup.lat, pickup.lng, dropoff.lat, dropoff.lng]);

  return <div ref={mapContainer} className={`w-full h-full ${className}`} />;
}