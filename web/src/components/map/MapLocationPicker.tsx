import React, { useEffect, useRef, useState } from 'react';
import type { Map as LeafletMap, Marker as LeafletMarker, LeafletMouseEvent } from 'leaflet';
import { Button } from '@/components/ui/Button';
import { mapsUrlFromCoords, NEPAL_CENTER, getCurrentPosition } from '@/lib/geo';
import L from '@/lib/leaflet-setup';
import { MapPin, Navigation } from 'lucide-react';

export interface MapSelection {
  latitude: number;
  longitude: number;
  location_url: string;
}

interface MapLocationPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selection: MapSelection) => void;
  initialLat?: number;
  initialLng?: number;
}

export function MapLocationPicker({
  isOpen,
  onClose,
  onConfirm,
  initialLat,
  initialLng,
}: MapLocationPickerProps) {
  const hasInitial =
    typeof initialLat === 'number' &&
    typeof initialLng === 'number' &&
    (initialLat !== 0 || initialLng !== 0);
  const [pending, setPending] = useState<{ lat: number; lng: number } | null>(
    hasInitial ? { lat: initialLat, lng: initialLng } : null,
  );
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (hasInitial) {
      setPending({ lat: initialLat!, lng: initialLng! });
    }
    setError('');
  }, [isOpen, hasInitial, initialLat, initialLng]);

  useEffect(() => {
    if (!isOpen || !mapEl.current) return;

    const start: [number, number] = hasInitial ? [initialLat!, initialLng!] : NEPAL_CENTER;
    const map = L.map(mapEl.current).setView(start, hasInitial ? 16 : 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    mapRef.current = map;

    const placeMarker = (lat: number, lng: number) => {
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng]).addTo(map);
      }
      setPending({ lat, lng });
      setError('');
    };

    if (hasInitial) {
      placeMarker(initialLat!, initialLng!);
    }

    map.on('click', (e: LeafletMouseEvent) => {
      placeMarker(e.latlng.lat, e.latlng.lng);
    });

    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [isOpen, hasInitial, initialLat, initialLng]);

  if (!isOpen) return null;

  const handleMyLocation = async () => {
    setLocating(true);
    setError('');
    try {
      const pos = await getCurrentPosition();
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const map = mapRef.current;
      if (map) {
        map.setView([lat, lng], 16);
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          markerRef.current = L.marker([lat, lng]).addTo(map);
        }
      }
      setPending({ lat, lng });
    } catch {
      setError('Could not read your location. Pick a point on the map instead.');
    } finally {
      setLocating(false);
    }
  };

  const handleDone = () => {
    if (!pending) {
      setError('Tap the map to drop a pin for your shop.');
      return;
    }
    onConfirm({
      latitude: pending.lat,
      longitude: pending.lng,
      location_url: mapsUrlFromCoords(pending.lat, pending.lng),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-glass overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Select business location</h3>
          <p className="text-sm text-slate-500 mt-1">Tap the map to place a pin, then press Done.</p>
        </div>

        <div className="relative h-[420px] w-full">
          <div ref={mapEl} className="h-full w-full" />
        </div>

        <div className="px-6 py-4 border-t border-slate-200 space-y-3">
          {pending && (
            <p className="text-sm text-slate-600 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary-500" />
              {pending.lat.toFixed(6)}, {pending.lng.toFixed(6)}
            </p>
          )}
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={handleMyLocation}
              loading={locating}
              leftIcon={<Navigation className="w-4 h-4" />}
            >
              Use my location
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" onClick={handleDone}>
              Done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
