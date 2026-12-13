import { useEffect, useState } from "react"
import { Container, Input, Label, Spinner } from "reactstrap"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import StatusPill from "./StatusPill"
import OrderTracker from "./OrderTracker"
import OrderItems from "./OrderItems"
import { getOrdersThunk, cancelOrderThunk } from "../features/orderSlice.jsx"
import { getProductsThunk } from "../features/productSlice.jsx"
import { addToCart } from "../features/cartSlice.jsx"
import { activeStatuses, paymentLabels, omr, showDate } from "../data/pharmEasyData.jsx"
import { dateValue } from "../validations/pharmEasyValidations.jsx"

const filters = ["All", "Active", "Delivered", "Cancelled"]


export default function OrderHistory() {
    const [filter, setFilter] = useState("All")
    const [placedSince, setPlacedSince] = useState("")
    const [openOrderId, setOpenOrderId] = useState(null)
    const [cancelOrderId, setCancelOrderId] = useState(null)
    const [message, setMessage] = useState(null)

    const dispatch = useDispatch()
    const navigate = useNavigate()
    const currentUser = useSelector((state) => state.user.currentUser)
    const { ordersByUser, isLoading } = useSelector((state) => state.order)

    useEffect(() => {
        dispatch(getOrdersThunk(currentUser.email))
    }, [dispatch, currentUser.email])

    const shownOrders = ordersByUser.filter((order) => {
        if (placedSince && order.createdAt.slice(0, 10) < placedSince) return false
        if (filter == "All") return true
        if (filter == "Active") return activeStatuses.includes(order.status)
        return order.status == filter
    })

    const handleCancel = async (orderId) => {
        const result = await dispatch(cancelOrderThunk({ orderId, email: currentUser.email }))
        setMessage(result.payload?.message || result.payload)
        setCancelOrderId(null)
        dispatch(getOrdersThunk(currentUser.email))
    }

    // Puts the items back in the cart. Prices and stock are checked again from the shop.
    const handleReorder = async (order) => {
        const result = await dispatch(getProductsThunk({}))
        if (!getProductsThunk.fulfilled.match(result)) return
        const products = result.payload.allProducts
        let skipped = 0
        order.items.forEach((item) => {
            const product = products.find((p) => p._id == item.productId)
            if (!product || product.stock == 0 || product.rxRequired) {
                skipped++
            } else {
                dispatch(addToCart({ product, qty: item.qty, note: item.note }))
            }
        })
        if (skipped == order.items.length) {
            setMessage("These items can't be reordered. Prescription items need a new prescription.")
        } else {
            navigate("/cart")
        }
    }

    return (
        <>
            <Container className="py-2">
                <h1>Order history</h1>
                <p className="muted-text">Track current deliveries and look back at past orders.</p>

                <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
                    <div className="d-flex flex-wrap gap-2">
                        {
                            filters.map((item) => {
                                return (
                                    <button key={item} className={"chip" + (item == filter ? " active" : "")} onClick={() => setFilter(item)}>{item}</button>
                                )
                            })
                        }
                    </div>
                    <div className="d-flex align-items-center gap-2">
                        <Label for="placedSince" className="m-0 small">Placed since</Label>
                        <Input id="placedSince" type="date" bsSize="sm" max={dateValue()} value={placedSince} onChange={(e) => setPlacedSince(e.target.value)} style={{ width: "auto" }} />
                        {placedSince && <a href="#" className="small" onClick={(e) => { e.preventDefault(); setPlacedSince("") }}>Clear</a>}
                    </div>
                </div>

                {
                    (message) &&
                    <div className="blue-box p-3 mb-3 fw-bold">{message}</div>
                }

                {
                    (isLoading && ordersByUser.length == 0) ?
                        <div className="text-center p-5"><Spinner /></div>
                        :
                        (shownOrders.length == 0) ?
                            <div className="empty-box">
                                <h4>{ordersByUser.length ? "No orders match this filter" : "No orders yet"}</h4>
                                <p className="muted-text">{ordersByUser.length ? "Try another filter." : "Your orders will appear here after checkout."}</p>
                                <button className="btn ovel-btn btn-pe" onClick={() => navigate("/home")}>Browse products</button>
                            </div>
                            :
                            shownOrders.map((order) => {
                                const itemCount = order.items.reduce((count, item) => count + item.qty, 0)
                                return (
                                    <div key={order._id} className="pe-box p-4">
                                        <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
                                            <div>
                                                <h5 className="m-0">{order.orderNo}</h5>
                                                <small className="muted-text">{showDate(order.createdAt)} · {itemCount} items · {order.pointName}</small>
                                            </div>
                                            <div className="d-flex align-items-center gap-3">
                                                <StatusPill status={order.status} />
                                                <span className="price">{omr(order.total)}</span>
                                            </div>
                                        </div>

                                        <OrderTracker status={order.status} />

                                        {
                                            (openOrderId == order._id) &&
                                            <div className="mt-3">
                                                <OrderItems order={order} totalLabel={"Total · " + paymentLabels[order.paymentMethod]} />
                                            </div>
                                        }

                                        {
                                            (cancelOrderId == order._id) ?
                                                <div className="d-flex flex-wrap align-items-center gap-2 mt-3 p-3 rounded-3" style={{ background: "#f9e0dd" }}>
                                                    <span className="me-auto fw-bold text-danger">Cancel order {order.orderNo}?</span>
                                                    <button className="btn btn-danger btn-sm" onClick={() => handleCancel(order._id)}>Yes, cancel</button>
                                                    <button className="btn btn-light btn-sm" onClick={() => setCancelOrderId(null)}>Back</button>
                                                </div>
                                                :
                                                <div className="d-flex flex-wrap gap-2 mt-3">
                                                    <button className="btn ovel-btn btn-pe-outline btn-sm" onClick={() => setOpenOrderId(openOrderId == order._id ? null : order._id)}>
                                                        {openOrderId == order._id ? "Hide details" : "View details"}
                                                    </button>
                                                    <button className="btn ovel-btn btn-pe-outline btn-sm" onClick={() => handleReorder(order)}>Reorder</button>
                                                    {
                                                        (order.status == "Pending") &&
                                                        <button className="btn ovel-btn btn-outline-danger btn-sm" onClick={() => setCancelOrderId(order._id)}>Cancel order</button>
                                                    }
                                                </div>
                                        }
                                    </div>
                                )
                            })
                }
            </Container>
        </>
    )
}
