import { useEffect } from 'react';
import L from 'leaflet';
import { TileLayer, useMap } from 'react-leaflet';
import type { LatLng, Severity } from '@/types/domain';
import { SEVERITY_COLOR } from '@/lib/thresholds';

/** Terminal pin ('O' origin / 'D' destination) built with L.divIcon so Vite needs no PNG asset hacks. */
export function makeEndpointIcon(tag: 'O' | 'D'): L.DivIcon {
  const bg = tag === 'O' ? '#202124' : '#5F6368';
  return L.divIcon({
    className: '',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    html: `<div style="width:24px;height:24px;border-radius:9999px;background:${bg};color:#fff;font:700 11px/24px Inter,system-ui,sans-serif;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.35);border:2px solid #fff;">${tag}</div>`,
  });
}

/** Live playback cursor synced to Recharts 1 Hz hover index. */
export function makePlaybackIcon(severity: Severity | 'neutral', bearingDeg = 0): L.DivIcon {
  const fill = severity === 'neutral' ? '#202124' : SEVERITY_COLOR[severity];
  return L.divIcon({
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `
      <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
        <div style="position:absolute;inset:2px;border-radius:9999px;background:${fill};opacity:0.22;"></div>
        <div style="width:16px;height:16px;border-radius:9999px;background:${fill};border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.38);transform:rotate(${bearingDeg}deg);display:flex;align-items:flex-start;justify-content:center;">
          <div style="width:0;height:0;border-left:3px solid transparent;border-right:3px solid transparent;border-bottom:5px solid #fff;margin-top:1px;"></div>
        </div>
      </div>`,
  });
}

/**
 * Shared basemap tile layer.
 * Uses CARTO Positron (`light_all`) when `VITE_CARTO_API_KEY` is configured,
 * and falls back to keyless OpenStreetMap tiles otherwise.
 */
export function BasemapTileLayer() {
  const cartoKey = import.meta.env.VITE_CARTO_API_KEY?.trim();

  if (cartoKey) {
    return (
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CARTO'
        url={`https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoKey)}`}
      />
    );
  }

  return (
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
  );
}

/**
 * Fits the Leaflet viewport to a polyline and calls invalidateSize() so slide-over
 * drawers never render clipped tiles.
 */
export function MapFitBounds({ points }: { points: LatLng[] }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    const fit = () => {
      map.invalidateSize();
      const bounds = L.latLngBounds(points);
      if (bounds.isValid()) map.fitBounds(bounds, { padding: [32, 32], maxZoom: 15 });
    };
    fit();
    const id = window.setTimeout(fit, 140);
    return () => window.clearTimeout(id);
  }, [map, points]);
  return null;
}
