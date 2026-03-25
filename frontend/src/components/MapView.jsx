import { useMemo } from "react";
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer } from "react-leaflet";

const STATUS_COLOR = {
  SAFE: "#22c55e",
  WARNING: "#f59e0b",
  CRITICAL: "#ef4444"
};

function MapView({ shipments, selectedShipmentId, onSelectShipment }) {
  const center = useMemo(() => {
    if (!shipments.length) {
      return [22.9734, 78.6569];
    }
    return [22.9734, 78.6569];
  }, [shipments]);

  return (
    <section className="h-[60vh] rounded-2xl border border-white/10 bg-command-panel/80 p-2 shadow-panel backdrop-blur md:h-[78vh]">
      <div className="mb-2 flex items-center justify-between px-2">
        <h2 className="text-xs font-semibold uppercase tracking-[0.28em] text-command-accent">India Live Movement Grid</h2>
        <p className="text-[11px] text-slate-400">Auto-updates every 5s</p>
      </div>

      <MapContainer center={center} zoom={5} scrollWheelZoom className="h-[calc(100%-24px)] w-full rounded-xl">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {shipments.map((shipment) => (
          <Polyline
            key={`${shipment.id}-route`}
            positions={shipment.route}
            color={STATUS_COLOR[shipment.status]}
            weight={selectedShipmentId === shipment.id ? 6 : 4}
            opacity={selectedShipmentId === shipment.id ? 1 : 0.7}
          />
        ))}

        {shipments.map((shipment) => (
          <CircleMarker
            key={`${shipment.id}-marker`}
            center={shipment.position}
            radius={selectedShipmentId === shipment.id ? 11 : 8}
            pathOptions={{
              color: "#0B0F14",
              weight: 1,
              fillColor: STATUS_COLOR[shipment.status],
              fillOpacity: 1
            }}
            eventHandlers={{ click: () => onSelectShipment(shipment.id) }}
          >
            <Popup>
              <div className="space-y-1">
                <p><strong>{shipment.id}</strong></p>
                <p>{shipment.origin} to {shipment.destination}</p>
                <p>Status: {shipment.status}</p>
                <p>Risk: {shipment.riskScore}</p>
                <p>ETA: {shipment.etaMinutes} min</p>
                <p>Route: {shipment.currentRouteName}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </section>
  );
}

export default MapView;
