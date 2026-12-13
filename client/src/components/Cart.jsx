import { Container, Row, Col, Input, Label } from "reactstrap"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import CheckoutSteps from "./CheckoutSteps"
import QuantityStepper from "./QuantityStepper"
import { updateQty, updateNote, removeFromCart } from "../features/cartSlice.jsx"
import { categoryIcons, omr } from "../data/pharmEasyData.jsx"


export default function Cart() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const cartItems = useSelector((state) => state.cart.cartItems)

    const itemCount = cartItems.reduce((count, item) => count + item.qty, 0)
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0)

    if (cartItems.length == 0) {
        return (
            <Container className="py-2">
                <h1>Your cart</h1>
                <div className="empty-box">
                    <h4>Your cart is empty</h4>
                    <p className="muted-text">Browse the shop and choose products to add.</p>
                    <button className="btn ovel-btn btn-pe" onClick={() => navigate("/home")}>Start shopping</button>
                </div>
            </Container>
        )
    }

    return (
        <>
            <Container className="py-2">
                <CheckoutSteps current={0} />
                <div className="d-flex justify-content-between align-items-end mb-3">
                    <h1 className="m-0">Your cart</h1>
                    <span className="muted-text">{itemCount} item{itemCount == 1 ? "" : "s"}</span>
                </div>

                <Row className="g-4">
                    <Col lg={8}>
                        {
                            cartItems.map((item) => {
                                return (
                                    <div key={item.productId} className="pe-box p-3 d-flex flex-wrap gap-3">
                                        <div className="thumb">{categoryIcons[item.category]}</div>
                                        <div className="flex-grow-1" style={{ minWidth: "200px" }}>
                                            <h5 className="m-0">{item.productName}</h5>
                                            <small className="muted-text">
                                                {item.packSize} · {omr(item.price)} each
                                                {item.rxRequired && ` · Prescription: ${item.rxFile}`}
                                            </small>
                                            <Label for={"note" + item.productId} className="d-block small muted-text mt-2 mb-1">Note for the pharmacist (private)</Label>
                                            <Input
                                                id={"note" + item.productId}
                                                type="textarea"
                                                rows="2"
                                                maxLength={200}
                                                value={item.note}
                                                onChange={(e) => dispatch(updateNote({ productId: item.productId, note: e.target.value }))}
                                            />
                                        </div>
                                        <div className="d-flex flex-column align-items-end gap-2">
                                            <span className="price">{omr(item.price * item.qty)}</span>
                                            <QuantityStepper
                                                value={item.qty}
                                                max={item.maxQty}
                                                onChange={(qty) => dispatch(updateQty({ productId: item.productId, qty: qty }))}
                                            />
                                            <a href="#" onClick={(e) => { e.preventDefault(); dispatch(removeFromCart(item.productId)) }}>Remove</a>
                                        </div>
                                    </div>
                                )
                            })
                        }
                    </Col>
                    <Col lg={4}>
                        <div className="pe-box p-4 summary-box">
                            <h5>Order summary</h5>
                            <div className="sum-row"><span>Subtotal</span><span>{omr(subtotal)}</span></div>
                            <div className="sum-row">
                                <span>Delivery fee<small className="d-block muted-text">Calculated at the next step</small></span>
                                <span>-</span>
                            </div>
                            <div className="sum-row sum-total"><span>Total so far</span><span>{omr(subtotal)}</span></div>
                            <button className="btn ovel-btn btn-pe w-100 mt-3" onClick={() => navigate("/payment")}>Continue to delivery &amp; payment</button>
                            <button className="btn ovel-btn btn-pe-outline w-100 mt-2" onClick={() => navigate("/home")}>Keep shopping</button>
                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}
