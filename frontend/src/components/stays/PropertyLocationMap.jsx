import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ExternalLink, MapPin } from 'lucide-react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { Card } from '@/components/ui';

const wanderlustPinIcon = L.divIcon({
  className: 'wanderlust-map-pin',
  html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9999px;background:#C85A32;color:#ffffff;border:3px solid #ffffff;box-shadow:0 6px 16px rgba(28,25,23,0.28);font-weight:700;font-size:14px;">W</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -34],
});

export function PropertyLocationMap({ location, coordinates }) {
  const lat = Number(coordinates?.lat) || 15.5916;
  const lng = Number(coordinates?.lng) || 73.7715;
  const osmUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=13/${lat}/${lng}`;

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="relative z-0 h-72 w-full">
        <MapContainer
          key={`${lat}-${lng}`}
          center={[lat, lng]}
          zoom={12}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[lat, lng]} icon={wanderlustPinIcon}>
            <Popup>
              <div className="text-xs">
                <p className="font-semibold text-pine-900">{location}</p>
                <p className="text-sand-600">Exact address shared after booking</p>
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sand-200 bg-white px-4 py-3 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-pine-900">
          <MapPin className="h-3.5 w-3.5 text-brand-500" />
          {location}
        </span>
        <a
          href={osmUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-pine-700 hover:text-brand-600"
        >
          Open in OpenStreetMap
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </Card>
  );
}
