import { useEffect, useRef } from 'react';

interface CenterMapData {
  id: string;
  name: string;
  village: string;
  gramPanchayat: string;
  latitude: number;
  longitude: number;
  totalBeneficiaries: number;
  children: number;
  pregnantWomen: number;
  highRiskCount: number;
  centerPerformanceScore: number;
}

interface MapComponentProps {
  centers: CenterMapData[];
}

export default function MapComponent({ centers }: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    if (!mapInstanceRef.current) {
      // Default view centered around West Bengal / Sundargram
      const map = L.map(mapRef.current).setView([22.7196, 88.4847], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear existing markers if any
    map.eachLayer((layer: any) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    centers.forEach(c => {
      const isHighRisk = c.highRiskCount > 0;
      const markerColor = isHighRisk ? '#dc2626' : '#14b8a6';

      const customIcon = L.divIcon({
        className: 'custom-map-icon',
        html: `<div style="background-color: ${markerColor}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3); display: grid; place-items: center; color: white; font-weight: bold; font-size: 11px;">${c.highRiskCount || '✓'}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker([c.latitude, c.longitude], { icon: customIcon }).addTo(map);

      const popupContent = `
        <div style="font-family: 'DM Sans', sans-serif; padding: 4px; color: #142e2b;">
          <h4 style="margin: 0 0 4px; font-weight: 700; color: #0f3834;">${c.name}</h4>
          <p style="margin: 0 0 8px; font-size: 12px; color: #5e7370;">${c.village}, ${c.gramPanchayat}</p>
          <div style="font-size: 11px; display: grid; gap: 3px;">
            <div><b>Total Beneficiaries:</b> ${c.totalBeneficiaries}</div>
            <div><b>Children (0-6y):</b> ${c.children}</div>
            <div><b>Pregnant Women:</b> ${c.pregnantWomen}</div>
            <div><b>High Risk Cases:</b> <span style="color: ${c.highRiskCount ? '#dc2626' : '#16a34a'}; font-weight: bold;">${c.highRiskCount}</span></div>
            <div><b>Center Health Score:</b> ${c.centerPerformanceScore}/100</div>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
    });
  }, [centers]);

  return <div ref={mapRef} className="map-container" />;
}
