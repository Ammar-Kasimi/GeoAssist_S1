import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';

const DEFAULT_CENTER = [33.5731, -7.5898];

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center[0], center[1]]);
  return null;
}

function LocationPickerMap({ selectedPosition, onSelect, markers = [] }) {
  const center = selectedPosition
    ? [selectedPosition.lat, selectedPosition.lng]
    : DEFAULT_CENTER;

  return (
    <div className="h-80 w-full rounded-lg overflow-hidden border border-slate-200">
      <MapContainer center={center} zoom={12} scrollWheelZoom>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap center={center} />
        {onSelect && <MapClickHandler onSelect={onSelect} />}

        {selectedPosition && (
          <Marker position={[selectedPosition.lat, selectedPosition.lng]}>
            <Popup>
              Position sélectionnée ({selectedPosition.lat.toFixed(4)},{' '}
              {selectedPosition.lng.toFixed(4)})
            </Popup>
          </Marker>
        )}

        {markers.map((item) => (
          <Marker key={item.id} position={[item.lat, item.lng]}>
            <Popup>
              <p className="font-semibold">{item.title}</p>
              {item.subtitle && <p className="text-xs text-slate-600">{item.subtitle}</p>}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default LocationPickerMap;
