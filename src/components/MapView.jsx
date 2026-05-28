import { useMemo } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { GROUPS } from '../data'

export default function MapView({ restaurants, groups = GROUPS }) {
  const pins = restaurants.filter((restaurant) => Number.isFinite(restaurant.lat) && Number.isFinite(restaurant.lng))

  const center = useMemo(() => {
    if (!pins.length) return [51.48, 0.3]

    const total = pins.reduce(
      (acc, restaurant) => {
        acc.lat += restaurant.lat
        acc.lng += restaurant.lng
        return acc
      },
      { lat: 0, lng: 0 }
    )

    return [total.lat / pins.length, total.lng / pins.length]
  }, [pins])

  return (
    <div className="rounded-2xl overflow-hidden border border-[#F0E0D0]">
      <div className="h-[290px]">
        <MapContainer center={center} zoom={13} scrollWheelZoom={false} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {pins.map((restaurant) => {
            const color = groups.find((group) => group.id === restaurant.group)?.color || '#FF6B2C'

            return (
              <CircleMarker
                key={restaurant.id}
                center={[restaurant.lat, restaurant.lng]}
                radius={11}
                pathOptions={{ color, fillColor: color, fillOpacity: 0.85, weight: 2 }}
              >
                <Popup>
                  <div className="max-w-[180px]">
                    <p className="font-bold text-brown">{restaurant.name}</p>
                    <p className="text-xs text-brown-light mt-0.5">{restaurant.address}</p>
                    <p className="text-xs text-brown-mid mt-1">
                      {restaurant.cuisine} · {restaurant.rating}★
                    </p>
                  </div>
                </Popup>
              </CircleMarker>
            )
          })}
        </MapContainer>
      </div>

      <div className="flex gap-4 px-3.5 py-2.5 bg-white border-t border-[#F0E0D0]">
        {groups.map((g) => (
          <div key={g.id} className="flex items-center gap-1.5 text-xs text-brown-mid">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: g.color }} />
            {g.name}
          </div>
        ))}
      </div>
    </div>
  )
}
