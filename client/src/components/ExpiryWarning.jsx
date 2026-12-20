import { Alert } from "reactstrap"
import { expiryLabel, showDate, EXPIRING_SOON_DAYS } from "../data/pharmEasyData.jsx"

// Shows the expired and expiring-soon products at the top of the staff dashboards
export default function ExpiryWarning({ products }) {
    const expired = products.filter((product) => expiryLabel(product.expiryDate).status == "expired")
    const expiringSoon = products.filter((product) => expiryLabel(product.expiryDate).status == "soon")

    const list = (items) => items.map((product) => `${product.productName} (${showDate(product.expiryDate)})`).join(", ")

    return (
        <>
            {
                (expired.length > 0) &&
                <Alert color="danger">
                    <b>{expired.length} expired product{expired.length == 1 ? "" : "s"}</b> hidden from the shop: {list(expired)}.
                    <small className="d-block">Remove them from the shelf. To sell new stock, edit the product and set the new expiry date.</small>
                </Alert>
            }
            {
                (expiringSoon.length > 0) &&
                <Alert color="warning">
                    <b>{expiringSoon.length} product{expiringSoon.length == 1 ? "" : "s"} expiring in the next {EXPIRING_SOON_DAYS} days:</b> {list(expiringSoon)}.
                </Alert>
            }
        </>
    )
}
