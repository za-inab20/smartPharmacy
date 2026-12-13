const steps = ["Placed", "Preparing", "Out for delivery", "Delivered"]
const stepOfStatus = { "Pending": 0, "Preparing": 1, "Ready for pickup": 1, "Out for delivery": 2, "Delivered": 3 }

export default function OrderTracker({ status }) {
    const cancelled = status == "Cancelled"
    const current = stepOfStatus[status] ?? -1

    return (
        <>
            <div className={"tracker" + (cancelled ? " cancelled" : "")}>
                {
                    steps.map((step, index) => {
                        return (
                            <div key={step} className={(!cancelled && index <= current) ? "done" : ""}>
                                <i></i>
                                {step}
                            </div>
                        )
                    })
                }
            </div>
        </>
    )
}
