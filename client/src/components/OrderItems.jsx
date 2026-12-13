import { Table } from "reactstrap"
import { omr } from "../data/pharmEasyData.jsx"

// Items, subtotal, delivery fee and total of one order
export default function OrderItems({ order, totalLabel = "Total" }) {
    return (
        <>
            <Table responsive size="sm" className="mb-0">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th className="text-end">Qty</th>
                        <th className="text-end">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        order.items.map((item) => {
                            return (
                                <tr key={item.productId}>
                                    <td>
                                        {item.productName}
                                        {item.note && <small className="d-block muted-text">Note: {item.note}</small>}
                                        {item.rxFile && <small className="d-block muted-text">Prescription: {item.rxFile}</small>}
                                    </td>
                                    <td className="text-end">× {item.qty}</td>
                                    <td className="text-end">{omr(item.price * item.qty)}</td>
                                </tr>
                            )
                        })
                    }
                    <tr>
                        <td colSpan={2}>Subtotal</td>
                        <td className="text-end">{omr(order.subtotal)}</td>
                    </tr>
                    <tr>
                        <td colSpan={2}>Delivery fees ({order.distanceKm} km)</td>
                        <td className="text-end">{omr(order.deliveryFee)}</td>
                    </tr>
                    <tr className="fw-bold">
                        <td colSpan={2}>{totalLabel}</td>
                        <td className="text-end">{omr(order.total)}</td>
                    </tr>
                </tbody>
            </Table>
        </>
    )
}
