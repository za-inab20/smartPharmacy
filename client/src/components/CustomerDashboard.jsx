import { useEffect } from "react"
import { Container, Row, Col } from "reactstrap"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, Link } from "react-router-dom"
import StatusPill from "./StatusPill"
import OrderTracker from "./OrderTracker"
import { getOrdersThunk, getPointsThunk } from "../features/orderSlice.jsx"
import { activeStatuses, omr } from "../data/pharmEasyData.jsx"


export default function CustomerDashboard() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const currentUser = useSelector((state) => state.user.currentUser)
    const { ordersByUser, points } = useSelector((state) => state.order)

    useEffect(() => {
        dispatch(getOrdersThunk(currentUser.email))
        dispatch(getPointsThunk())
    }, [dispatch, currentUser.email])

    const activeOrders = ordersByUser.filter((order) => activeStatuses.includes(order.status))
    const totalSpent = ordersByUser
        .filter((order) => order.status != "Cancelled")
        .reduce((sum, order) => sum + order.total, 0)
    const defaultPoint = points.find((point) => point.pointName == currentUser.defaultPoint)

    return (
        <>
            <Container className="py-2">
                <div className="d-flex justify-content-between align-items-end mb-4">
                    <div>
                        <p className="box-topic mb-1">My dashboard</p>
                        <h1 className="m-0">Hello, {currentUser.userName}</h1>
                    </div>
                    <button className="btn ovel-btn btn-pe" onClick={() => navigate("/home")}>Shop now</button>
                </div>

                <Row className="g-3 mb-4">
                    <Col md={4}>
                        <div className="stat-box"><span className="small muted-text fw-bold">Active orders</span><b>{activeOrders.length}</b></div>
                    </Col>
                    <Col md={4}>
                        <div className="stat-box"><span className="small muted-text fw-bold">Orders placed</span><b>{ordersByUser.length}</b></div>
                    </Col>
                    <Col md={4}>
                        <div className="stat-box"><span className="small muted-text fw-bold">Total spent (OMR)</span><b>{totalSpent.toFixed(3)}</b></div>
                    </Col>
                </Row>

                <Row className="g-4">
                    <Col lg={8}>
                        <div className="pe-box p-4">
                            <div className="d-flex justify-content-between mb-2">
                                <h5 className="m-0">Current deliveries</h5>
                                <Link to="/orders">All orders</Link>
                            </div>
                            {
                                (activeOrders.length == 0) ?
                                    <p className="muted-text m-0">No active deliveries right now.</p>
                                    :
                                    activeOrders.map((order) => {
                                        return (
                                            <div key={order._id} className="border-top pt-3 mt-3">
                                                <div className="d-flex justify-content-between mb-2">
                                                    <div>
                                                        <b>{order.orderNo}</b>
                                                        <small className="d-block muted-text">{order.pointName} · {omr(order.total)}</small>
                                                    </div>
                                                    <div><StatusPill status={order.status} /></div>
                                                </div>
                                                <OrderTracker status={order.status} />
                                            </div>
                                        )
                                    })
                            }
                        </div>
                    </Col>
                    <Col lg={4}>
                        <div className="pe-box p-4">
                            <h5>Default delivery point</h5>
                            {
                                (defaultPoint) ?
                                    <div className="blue-box p-3 mb-3">
                                        <b className="text-dark">{defaultPoint.pointName}</b>
                                        <small className="d-block">{defaultPoint.distanceKm} km · delivery {omr(defaultPoint.deliveryFee)}</small>
                                    </div>
                                    :
                                    <p className="muted-text">Not set yet.</p>
                            }
                            <button className="btn ovel-btn btn-pe-outline btn-sm" onClick={() => navigate("/settings")}>Change in settings</button>
                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}
