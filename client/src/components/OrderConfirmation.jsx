import { Container, Row, Col, Alert } from "reactstrap"
import { FaCheck } from "react-icons/fa"
import { useSelector } from "react-redux"
import { useNavigate, Navigate } from "react-router-dom"
import CheckoutSteps from "./CheckoutSteps"
import OrderTracker from "./OrderTracker"
import OrderItems from "./OrderItems"
import { paymentLabels, omr, showDate, fullAddress } from "../data/pharmEasyData.jsx"


export default function OrderConfirmation() {
    const navigate = useNavigate()
    const currentUser = useSelector((state) => state.user.currentUser)
    const order = useSelector((state) => state.order.lastOrder)

    if (!order) {
        return <Navigate to="/orders" replace />
    }

    // A rough arrival time: 30 minutes to prepare + 2 minutes for each km
    const arrival = order.timeSlot == "Within 2 hours" ? `About ${Math.round(30 + order.distanceKm * 2)} min` : order.timeSlot

    return (
        <>
            <Container className="py-2">
                <CheckoutSteps current={2} />
                <div className="pe-box p-4 mx-auto" style={{ maxWidth: "760px" }}>
                    <div className="tick mb-3"><FaCheck /></div>
                    <h2>Thank you, your order is placed</h2>
                    <p className="muted-text">
                        Order <b>{order.orderNo}</b> · {showDate(order.createdAt)}. We sent a confirmation to {currentUser.email}.
                    </p>
                    {
                        (order.rxRequired) &&
                        <Alert color="info">A pharmacist will review your prescription before preparing the order.</Alert>
                    }
                    <OrderTracker status={order.status} />

                    <Row className="g-3 my-3">
                        <Col md={4}>
                            <span className="small-topic">Delivery location</span>
                            <b className="d-block">{order.pointName}</b>
                            <small className="muted-text">{fullAddress(order)}</small>
                        </Col>
                        <Col md={4}>
                            <span className="small-topic">Delivery time</span>
                            <b className="d-block">{arrival}</b>
                            <small className="muted-text">{showDate(order.deliveryDate)} · {order.distanceKm} km</small>
                        </Col>
                        <Col md={4}>
                            <span className="small-topic">Payment</span>
                            <b className="d-block">{paymentLabels[order.paymentMethod]}</b>
                            <small className="muted-text">{order.isPaid ? "Paid" : `Pay ${omr(order.total)} to the driver`}</small>
                        </Col>
                    </Row>

                    <OrderItems order={order} />

                    <div className="d-flex flex-wrap gap-2 mt-3">
                        <button className="btn ovel-btn btn-pe" onClick={() => navigate("/orders")}>Track this order</button>
                        <button className="btn ovel-btn btn-pe-outline" onClick={() => navigate("/home")}>Continue shopping</button>
                    </div>
                </div>
            </Container>
        </>
    )
}
