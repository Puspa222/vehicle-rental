import React, { useEffect, useRef } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import type { BusinessDetail } from '@/lib/types';
import { formatDistanceKm } from '@/lib/geo';
import L from '@/lib/leaflet-setup';

interface NearbyRentalsMapProps {
  userLat: number;
  userLng: number;
  businesses: BusinessDetail[];
  onSelectBusiness: (id: string) => void;
}

export function NearbyRentalsMap({
  userLat,
  userLng,
  businesses,
  onSelectBusiness,
}: NearbyRentalsMapProps) {
  const mapEl = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelectBusiness);
  onSelectRef.current = onSelectBusiness;

  useEffect(() => {
    if (!mapEl.current) return;

    const map: LeafletMap = L.map(mapEl.current).setView([userLat, userLng], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    L.circleMarker([userLat, userLng], {
      radius: 10,
      color: '#1C4A30',
      fillColor: '#E8A020',
      fillOpacity: 1,
      weight: 3,
    })
      .addTo(map)
      .bindPopup('You are here');

    const points: [number, number][] = [[userLat, userLng]];

    for (const business of businesses) {
      const lat = business.address?.latitude;
      const lng = business.address?.longitude;
      if (!lat || !lng || !business.id) continue;
      points.push([lat, lng]);

      const content = document.createElement('div');
      content.style.minWidth = '160px';

      const title = document.createElement('p');
      title.style.margin = '0';
      title.style.fontWeight = '600';
      title.textContent = business.business_name;
      content.appendChild(title);

      if (typeof business.address?.distance_km === 'number') {
        const dist = document.createElement('p');
        dist.style.margin = '4px 0 0';
        dist.style.fontSize = '12px';
        dist.style.color = '#475569';
        dist.textContent = `${formatDistanceKm(business.address.distance_km)} away`;
        content.appendChild(dist);
      }

      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'View shop';
      button.style.marginTop = '8px';
      button.style.color = '#1C4A30';
      button.style.fontWeight = '600';
      button.style.background = 'none';
      button.style.border = 'none';
      button.style.cursor = 'pointer';
      button.style.padding = '0';
      const id = business.id;
      button.addEventListener('click', () => onSelectRef.current(id));
      content.appendChild(button);

      L.marker([lat, lng]).addTo(map).bindPopup(content);
    }

    if (points.length > 1) {
      map.fitBounds(points, { padding: [40, 40], maxZoom: 15 });
    }

    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 150);
    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
    };
  }, [userLat, userLng, businesses]);

  return <div ref={mapEl} className="h-full w-full rounded-2xl" />;
}
