export default function QuantityStepper({ value, max = 10, onChange }) {
    return (
        <>
            <div className="stepper">
                <button type="button" disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
                <span>{value}</span>
                <button type="button" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
            </div>
        </>
    )
}
