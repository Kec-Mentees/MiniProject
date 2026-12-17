import { useEffect, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { FiCrosshair, FiMapPin } from 'react-icons/fi';
import { DEFAULT_INDIA_CENTER } from '../data/constants';
import { isInsideIndia } from '../utils/validators';

// Fix Leaflet default marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function MapClickHandler({ readOnly, onSelect }) {
  useMapEvents({
    click(e) {
      if (readOnly) return;
      onSelect({
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5)),
      });
    },
  });
  return null;
}

function MapCenterUpdater({ value }) {
  const map = useMap();
  useEffect(() => {
    if (value && typeof value.lat === 'number' && typeof value.lng === 'number') {
      map.setView([value.lat, value.lng], Math.max(map.getZoom(), 13));
    }
  }, [value, map]);
  return null;
}

export default function MapPicker({
  value = null,
  onChange,
  onBlur,
  readOnly = false,
  heightClass = 'h-72',
}) {
  const [locating, setLocating] = useState(false);
  const [geoMessage, setGeoMessage] = useState('');

  const center =
    value && typeof value.lat === 'number' && typeof value.lng === 'number'
      ? [value.lat, value.lng]
      : DEFAULT_INDIA_CENTER;

  const zoom = value ? 14 : 5;

  const handleSelect = (coords) => {
    setGeoMessage('');
    onChange?.(coords);
    onBlur?.();
  };

  const handleUseCurrentLocation = () => {
    if (readOnly) return;
    setGeoMessage('');
    if (!navigator.geolocation) {
      setGeoMessage('Geolocation is not supported by your browser. Please click the map to pin manually.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        };
        if (!isInsideIndia(coords)) {
          setGeoMessage('Your detected location appears outside India. Please click inside India on the map.');
        }
        onChange?.(coords);
        onBlur?.();
      },
      () => {
        setLocating(false);
        setGeoMessage(
          'Location permission denied or unavailable. You can still click directly on the map to drop a pin.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-2.5">
      {!readOnly && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-600 flex items-center gap-1.5">
            <FiMapPin className="w-3.5 h-3.5 text-[#2563EB]" />
            Click anywhere inside India on the map to pin the problem location.
          </p>
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={locating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {locating ? (
              <span className="w-3.5 h-3.5 border-2 border-slate-300 border-t-[#2563EB] rounded-full animate-spin" />
            ) : (
              <FiCrosshair className="w-3.5 h-3.5 text-[#2563EB]" />
            )}
            {locating ? 'Detecting...' : 'Use my current location'}
          </button>
        </div>
      )}

      {geoMessage && (
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          {geoMessage}
        </p>
      )}

      <div className={`w-full ${heightClass} rounded-xl overflow-hidden border border-slate-300 bg-slate-100 relative`}>
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom={!readOnly}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler readOnly={readOnly} onSelect={handleSelect} />
          <MapCenterUpdater value={value} />
          {value && typeof value.lat === 'number' && typeof value.lng === 'number' && (
            <Marker position={[value.lat, value.lng]} />
          )}
        </MapContainer>
      </div>

      {value && typeof value.lat === 'number' && typeof value.lng === 'number' && (
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Pinned coordinates:{' '}
            <strong className="font-mono text-slate-800">
              {value.lat}, {value.lng}
            </strong>
          </span>
          {!isInsideIndia(value) && (
            <span className="text-red-600 font-medium">Location must be inside India</span>
          )}
        </div>
      )}
    </div>
  );
}
