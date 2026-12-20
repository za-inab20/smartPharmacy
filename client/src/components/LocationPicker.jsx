import { useEffect, useState } from "react"
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap, useMapEvents } from "react-leaflet"
import { FaCrosshairs } from "react-icons/fa"

// The pharmacy (same as PHARMACY_LAT / PHARMACY_LNG in server/.env)
const PHARMACY = { lat: 23.588, lng: 58.383 }

// Lets the customer click the map to drop a pin
function ClickToPin({ onPick }) {
    useMapEvents({
        click: (e) => onPick({ lat: round5(e.latlng.lat), lng: round5(e.latlng.lng) })
    })
    return null
}

// Moves the map to the pin when it changes (for example after "Use my current location")
function FollowPin({ pin }) {
    const map = useMap()
    useEffect(() => {
        if (pin) map.setView([pin.lat, pin.lng], Math.max(map.getZoom(), 13))
    }, [map, pin])
    return null
}

const round5 = (n) => Math.round(n * 100000) / 100000

// A map of Muscat. With onPick the customer can drop a pin; without it the map only shows the pin.
export default function LocationPicker({ pin, onPick, height = 300, label = "Delivery location" }) {
    const [locating, setLocating] = useState(false)
    const [locateError, setLocateError] = useState(null)

    const useMyLocation = () => {
        if (!navigator.geolocation) {
            setLocateError("Your browser can't share your location. Drop a pin on the map instead.")
            return
        }
        setLocating(true)
        setLocateError(null)
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocating(false)
                onPick({ lat: round5(position.coords.latitude), lng: round5(position.coords.longitude) })
            },
            () => {
                setLocating(false)
                setLocateError("We couldn't get your location. Drop a pin on the map instead.")
            },
            { enableHighAccuracy: true, timeout: 10000 }
        )
    }

    return (
        <div>
            <MapContainer
                center={pin ? [pin.lat, pin.lng] : [PHARMACY.lat, PHARMACY.lng]}
                zoom={pin ? 13 : 11}
                scrollWheelZoom={false}
                style={{ height: height, width: "100%", borderRadius: "14px" }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <CircleMarker center={[PHARMACY.lat, PHARMACY.lng]} radius={8} pathOptions={{ color: "#1d5f8a", fillColor: "#1d5f8a", fillOpacity: 1 }}>
                    <Tooltip>PharmEasy pharmacy</Tooltip>
                </CircleMarker>
                {
                    (pin) &&
                    <CircleMarker center={[pin.lat, pin.lng]} radius={10} pathOptions={{ color: "#c0392b", fillColor: "#e74c3c", fillOpacity: 0.9 }}>
                        <Tooltip permanent direction="top" offset={[0, -10]}>{label}</Tooltip>
                    </CircleMarker>
                }
                {(onPick) && <ClickToPin onPick={onPick} />}
                <FollowPin pin={pin} />
            </MapContainer>
            {
                (onPick) &&
                <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
                    <button type="button" className="btn ovel-btn btn-pe-outline btn-sm" onClick={useMyLocation} disabled={locating}>
                        <FaCrosshairs /> {locating ? "Finding you..." : "Use my current location"}
                    </button>
                    <small className="muted-text">or tap the map to drop a pin.</small>
                </div>
            }
            {(locateError) && <small className="d-block text-danger mt-1">{locateError}</small>}
        </div>
    )
}
