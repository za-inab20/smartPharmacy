// "Ready for pickup" -> class "st-Ready", "Out for delivery" -> "st-Out"
export default function StatusPill({ status }) {
    return (
        <>
            <span className={"status-pill st-" + status.split(" ")[0]}>{status}</span>
        </>
    )
}
