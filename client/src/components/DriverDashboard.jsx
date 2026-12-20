import { useEffect, useState } from "react"
import { Container, Row, Col, Table } from "reactstrap"
import { useDispatch, useSelector } from "react-redux"
import StatusPill from "./StatusPill"
import LocationPicker from "./LocationPicker"
import { allOrdersThunk, updateStatusThunk } from "../features/orderSlice.jsx"
import { omr, showDate, fullAddress } from "../data/pharmEasyData.jsx"


// What the driver needs to collect from the customer
const paymentText = (order) => {
    if (order.paymentMethod == "online") return "Paid online. Nothing to collect."
    if (order.paymentMethod == "card") return `Take a card payment of ${omr(order.total)}`
    return `Collect ${omr(order.total)} in cash`
}

// One delivery card with the route map and the delivery details
function DeliveryCard({ order, children }) {
    const customer = order.userData[0]

    return (
        <div className="pe-box p-4">
            <div className="d-flex justify-content-between mb-3">
                <div>
                    <h5 className="m-0">{order.orderNo}</h5>
                    <small className="muted-text">{showDate(order.createdAt)} · {customer?.userName}</small>
                </div>
                <div><StatusPill status={order.status} /></div>
            </div>
            <Row className="g-3">
                <Col md={6}>
                    {
                        (order.lat != null) ?
                            <LocationPicker pin={{ lat: order.lat, lng: order.lng }} height={200} label={order.pointName} />
                            :
                            <p className="muted-text">No map pin for this order.</p>
                    }
                </Col>
                <Col md={6}>
                    <dl className="info-list mb-3" style={{ borderTop: 0, paddingTop: 0 }}>
                        <dt>Deliver to</dt>
                        <dd>{order.pointName} · {order.distanceKm} km<small className="d-block">{fullAddress(order)}</small></dd>
                        <dt>Customer</dt>
                        <dd>{customer?.userName} · +968 {order.phone}</dd>
                        <dt>Time</dt>
                        <dd>{order.timeSlot}, {showDate(order.deliveryDate)}</dd>
                        {
                            (order.deliveryNote) &&
                            <>
                                <dt>Note</dt>
                                <dd>{order.deliveryNote}</dd>
                            </>
                        }
                        <dt>Payment</dt>
                        <dd>{paymentText(order)}</dd>
                    </dl>
                    {children}
                </Col>
            </Row>
        </div>
    )
}


export default function DriverDashboard() {
    const [confirmId, setConfirmId] = useState(null)
    const [message, setMessage] = useState(null)

    const dispatch = useDispatch()
    const currentUser = useSelector((state) => state.user.currentUser)
    const allOrders = useSelector((state) => state.order.allOrders)

    useEffect(() => {
        dispatch(allOrdersThunk(currentUser.email))
    }, [dispatch, currentUser.email])

    const handleStatus = async (order, status) => {
        const result = await dispatch(updateStatusThunk({ orderId: order._id, status, actorEmail: currentUser.email }))
        setMessage(result.payload?.message || result.payload)
        setConfirmId(null)
        dispatch(allOrdersThunk(currentUser.email))
    }

    const readyForPickup = allOrders.filter((order) => order.status == "Ready for pickup")
    const onTheRoad = allOrders.filter((order) => order.status == "Out for delivery")
    const delivered = allOrders.filter((order) => order.status == "Delivered")

    return (
        <>
            <Container className="py-2">
                <p className="box-topic mb-1">Driver dashboard</p>
                <h1 className="mb-4">Hello, {currentUser.userName}</h1>

                {
                    (message) &&
                    <div className="blue-box p-3 mb-3 fw-bold">{message}</div>
                }

                <h5>Ready for pickup <span className="muted-text">({readyForPickup.length})</span></h5>
                {
                    (readyForPickup.length == 0) ?
                        <p className="muted-text">No orders waiting at the pharmacy.</p>
                        :
                        readyForPickup.map((order) => {
                            return (
                                <DeliveryCard key={order._id} order={order}>
                                    <button className="btn ovel-btn btn-pe" onClick={() => handleStatus(order, "Out for delivery")}>Picked up · start delivery</button>
                                </DeliveryCard>
                            )
                        })
                }

                <h5 className="mt-4">On the road <span className="muted-text">({onTheRoad.length})</span></h5>
                {
                    (onTheRoad.length == 0) ?
                        <p className="muted-text">No active deliveries.</p>
                        :
                        onTheRoad.map((order) => {
                            return (
                                <DeliveryCard key={order._id} order={order}>
                                    {
                                        (confirmId == order._id) ?
                                            <div className="d-flex flex-wrap align-items-center gap-2 p-2 rounded-3" style={{ background: "#e2f2e8" }}>
                                                <span className="me-auto small fw-bold text-success">Handed to the customer?</span>
                                                <button className="btn btn-success btn-sm" onClick={() => handleStatus(order, "Delivered")}>Yes, delivered</button>
                                                <button className="btn btn-light btn-sm" onClick={() => setConfirmId(null)}>Back</button>
                                            </div>
                                            :
                                            <button className="btn ovel-btn btn-pe" onClick={() => setConfirmId(order._id)}>Mark delivered</button>
                                    }
                                </DeliveryCard>
                            )
                        })
                }

                <h5 className="mt-4">Delivered <span className="muted-text">({delivered.length})</span></h5>
                {
                    (delivered.length == 0) ?
                        <p className="muted-text">None yet.</p>
                        :
                        <Table responsive className="pe-table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Delivered to</th>
                                    <th>Date</th>
                                    <th className="text-end">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    delivered.map((order) => {
                                        return (
                                            <tr key={order._id}>
                                                <td className="fw-bold">{order.orderNo}</td>
                                                <td>{order.pointName}</td>
                                                <td>{showDate(order.deliveryDate)}</td>
                                                <td className="text-end">{omr(order.total)}</td>
                                            </tr>
                                        )
                                    })
                                }
                            </tbody>
                        </Table>
                }
            </Container>
        </>
    )
}
