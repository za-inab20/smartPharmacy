import { FaMapMarkerAlt } from "react-icons/fa"

// The map goes here later (we will learn it in the course).
// When the customer drops a pin or uses their current location, call onPick({ lat, lng }).
// The Payment page and the server already accept lat / lng and work out the delivery fee from them.
export default function MapPlaceholder({ height = 240, label, onPick }) {
    return (
        <>
            <div className="map-placeholder p-3" style={{ minHeight: height }}>
                <div>
                    <h2 className="text-secondary"><FaMapMarkerAlt /></h2>
                    <p className="fw-bold m-0">{label || "Map coming soon"}</p>
                    <p className="muted-text small m-0">The delivery map will appear here.</p>
                    {
                        (onPick) &&
                        <button type="button" className="btn ovel-btn btn-pe-outline mt-3" disabled>
                            Use my current location
                        </button>
                    }
                </div>
            </div>
        </>
    )
}
