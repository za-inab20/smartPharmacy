const steps = ["1 · Cart", "2 · Delivery & payment", "3 · Confirmation"]

export default function CheckoutSteps({ current }) {
    return (
        <>
            <div className="steps d-flex flex-wrap gap-2 mb-3">
                {
                    steps.map((step, index) => {
                        return (
                            <span key={step} className={index < current ? "done" : index == current ? "on" : ""}>{step}</span>
                        )
                    })
                }
            </div>
        </>
    )
}
