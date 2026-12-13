import { useEffect, useState } from "react"
import { Container, Row, Col, FormGroup, Label, Button, Alert, Spinner } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, Navigate } from "react-router-dom"
import CheckoutSteps from "./CheckoutSteps"
import MapPlaceholder from "./MapPlaceholder"
import { getPointsThunk, deliveryFeeThunk, addOrderThunk, getOrdersThunk, clearQuote } from "../features/orderSlice.jsx"
import { clearCart } from "../features/cartSlice.jsx"
import { paymentValidationSchema, dateValue } from "../validations/pharmEasyValidations.jsx"
import { wilayats, timeSlots, paymentMethods, omr } from "../data/pharmEasyData.jsx"


export default function Payment() {
    const [orderPlaced, setOrderPlaced] = useState(false)

    const dispatch = useDispatch()
    const navigate = useNavigate()
    const currentUser = useSelector((state) => state.user.currentUser)
    const cartItems = useSelector((state) => state.cart.cartItems)
    const { points, quote, quoteError, isLoading, isError, message } = useSelector((state) => state.order)

    useEffect(() => {
        dispatch(clearQuote())
        dispatch(getPointsThunk())
        // start with the customer's default delivery point
        if (currentUser.defaultPoint) {
            dispatch(deliveryFeeThunk({ pointName: currentUser.defaultPoint }))
        }
    }, [dispatch, currentUser.defaultPoint])

    // An empty cart goes back to the cart page (but not right after the order is placed)
    if (cartItems.length == 0 && !orderPlaced) {
        return <Navigate to="/cart" replace />
    }

    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0)
    const deliveryFee = quote ? quote.deliveryFee : 0
    const total = Math.round((subtotal + deliveryFee) * 1000) / 1000

    const initialValues = {
        pointName: currentUser.defaultPoint || "",
        lat: null,
        lng: null,
        wilayat: "",
        area: "",
        way: "",
        house: "",
        flat: "",
        landmark: "",
        phone: currentUser.phone || "",
        deliveryDate: dateValue(),
        timeSlot: timeSlots[0],
        deliveryNote: "",
        paymentMethod: "cod",
        cardName: "",
        cardNumber: "",
        cardExpiry: "",
        cardCvv: ""
    }

    const handlePlaceOrder = async (values) => {
        // Prices and the delivery fee are worked out again on the server, so only the choices are sent
        const orderData = {
            email: currentUser.email,
            items: cartItems.map((item) => ({
                productId: item.productId,
                qty: item.qty,
                note: item.note,
                rxFile: item.rxFile
            })),
            pointName: values.pointName,
            lat: values.lat,
            lng: values.lng,
            wilayat: values.wilayat,
            area: values.area,
            way: values.way,
            house: values.house,
            flat: values.flat,
            landmark: values.landmark,
            phone: values.phone,
            deliveryDate: values.deliveryDate,
            timeSlot: values.timeSlot,
            deliveryNote: values.deliveryNote,
            paymentMethod: values.paymentMethod
        }
        const result = await dispatch(addOrderThunk(orderData))
        if (addOrderThunk.fulfilled.match(result)) {
            setOrderPlaced(true)
            navigate("/confirmation")
            dispatch(clearCart())
            dispatch(getOrdersThunk(currentUser.email))
        }
    }

    return (
        <>
            <Container className="py-2">
                <CheckoutSteps current={1} />
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h1 className="m-0">Delivery &amp; payment</h1>
                    <button className="btn ovel-btn btn-pe-outline" onClick={() => navigate("/cart")}>Back to cart</button>
                </div>

                <Formik
                    initialValues={initialValues}
                    validationSchema={paymentValidationSchema}
                    onSubmit={handlePlaceOrder}
                >
                    {({ values, setFieldValue }) => {

                        // Choose a named delivery point
                        const choosePoint = (pointName) => {
                            setFieldValue("pointName", pointName)
                            setFieldValue("lat", null)
                            setFieldValue("lng", null)
                            dispatch(deliveryFeeThunk({ pointName }))
                        }

                        // Called by the map later, when a pin is dropped
                        const choosePin = ({ lat, lng }) => {
                            setFieldValue("pointName", "Pinned location")
                            setFieldValue("lat", lat)
                            setFieldValue("lng", lng)
                            dispatch(deliveryFeeThunk({ lat, lng }))
                        }

                        return (
                            <Form>
                                <Row className="g-4">
                                    <Col lg={8}>
                                        <div className="pe-box p-4">
                                            <h5>1. Choose a delivery point</h5>
                                            <p className="muted-text">Pick a delivery point below. You'll be able to drop a pin once the map is added.</p>

                                            <MapPlaceholder onPick={choosePin} />

                                            <div className="d-flex flex-wrap gap-2 mt-3">
                                                {
                                                    points.map((point) => {
                                                        return (
                                                            <button
                                                                key={point._id}
                                                                type="button"
                                                                className={"chip" + (values.pointName == point.pointName ? " active" : "")}
                                                                onClick={() => choosePoint(point.pointName)}
                                                            >
                                                                {point.pointName}
                                                            </button>
                                                        )
                                                    })
                                                }
                                            </div>
                                            <ErrorMessage
                                                name="pointName"
                                                component="div"
                                                className="text-danger small mt-1"
                                            />

                                            {
                                                (quote) &&
                                                <div className="blue-box p-3 mt-3">
                                                    <b className="text-dark">{quote.pointName}</b>
                                                    <small className="d-block">
                                                        {quote.distanceKm} km by road · 0.500 OMR + {quote.distanceKm} km × 0.080 OMR = {omr(quote.deliveryFee)}
                                                    </small>
                                                </div>
                                            }
                                            {
                                                (quoteError) &&
                                                <Alert color="danger" className="mt-3">{quoteError}</Alert>
                                            }

                                            <hr className="my-4" />
                                            <h6 className="fw-bold">Your address</h6>
                                            <p className="small muted-text">Type your address so the driver can find you.</p>

                                            <Row>
                                                <Col md={6}>
                                                    <FormGroup>
                                                        <Label className="p-1">Wilayat</Label>
                                                        <Field as="select" name="wilayat" className="form-select">
                                                            <option value="">Choose wilayat</option>
                                                            {wilayats.map((wilayat) => <option key={wilayat}>{wilayat}</option>)}
                                                        </Field>
                                                        <ErrorMessage name="wilayat" component="div" className="text-danger small" />
                                                    </FormGroup>
                                                </Col>
                                                <Col md={6}>
                                                    <FormGroup>
                                                        <Label className="p-1">Area / neighbourhood</Label>
                                                        <Field type="text" name="area" className="form-control" />
                                                        <ErrorMessage name="area" component="div" className="text-danger small" />
                                                    </FormGroup>
                                                </Col>
                                                <Col md={6}>
                                                    <FormGroup>
                                                        <Label className="p-1">Way / street number</Label>
                                                        <Field type="text" name="way" className="form-control" />
                                                    </FormGroup>
                                                </Col>
                                                <Col md={6}>
                                                    <FormGroup>
                                                        <Label className="p-1">House / building number</Label>
                                                        <Field type="text" name="house" className="form-control" />
                                                        <ErrorMessage name="house" component="div" className="text-danger small" />
                                                    </FormGroup>
                                                </Col>
                                                <Col md={6}>
                                                    <FormGroup>
                                                        <Label className="p-1">Flat / floor (optional)</Label>
                                                        <Field type="text" name="flat" className="form-control" />
                                                    </FormGroup>
                                                </Col>
                                                <Col md={6}>
                                                    <FormGroup>
                                                        <Label className="p-1">Landmark (optional)</Label>
                                                        <Field type="text" name="landmark" className="form-control" />
                                                    </FormGroup>
                                                </Col>
                                                <Col md={6}>
                                                    <FormGroup>
                                                        <Label className="p-1">Mobile for the driver</Label>
                                                        <Field type="tel" name="phone" className="form-control" />
                                                        <ErrorMessage name="phone" component="div" className="text-danger small" />
                                                    </FormGroup>
                                                </Col>
                                            </Row>

                                            <Row>
                                                <Col md={6}>
                                                    <FormGroup>
                                                        <Label className="p-1">Delivery date</Label>
                                                        <Field type="date" name="deliveryDate" min={dateValue()} max={dateValue(7)} className="form-control" />
                                                        <ErrorMessage name="deliveryDate" component="div" className="text-danger small" />
                                                    </FormGroup>
                                                </Col>
                                                <Col md={6}>
                                                    <FormGroup>
                                                        <Label className="p-1">Time slot</Label>
                                                        <Field as="select" name="timeSlot" className="form-select">
                                                            {timeSlots.map((slot) => <option key={slot}>{slot}</option>)}
                                                        </Field>
                                                        <ErrorMessage name="timeSlot" component="div" className="text-danger small" />
                                                    </FormGroup>
                                                </Col>
                                            </Row>

                                            <FormGroup>
                                                <Label className="p-1">Delivery note (private, optional)</Label>
                                                <Field as="textarea" name="deliveryNote" rows="2" className="form-control" />
                                                <ErrorMessage name="deliveryNote" component="div" className="text-danger small" />
                                            </FormGroup>
                                        </div>

                                        <div className="pe-box p-4">
                                            <h5>2. Payment method</h5>
                                            {
                                                paymentMethods.map((method) => {
                                                    return (
                                                        <label key={method.value} className={"pay-option" + (values.paymentMethod == method.value ? " selected" : "")}>
                                                            <Field type="radio" name="paymentMethod" value={method.value} className="form-check-input mt-1" />
                                                            <span>
                                                                <b>{method.label}</b>
                                                                <small className="d-block muted-text fw-normal">{method.hint}</small>
                                                            </span>
                                                        </label>
                                                    )
                                                })
                                            }

                                            {
                                                (values.paymentMethod == "online") &&
                                                <div className="mt-3">
                                                    <Alert color="warning" className="py-2 small">
                                                        Prototype only. Use made-up details; nothing is charged and card details are not sent anywhere.
                                                    </Alert>
                                                    <FormGroup>
                                                        <Label className="p-1">Name on card</Label>
                                                        <Field type="text" name="cardName" className="form-control" />
                                                        <ErrorMessage name="cardName" component="div" className="text-danger small" />
                                                    </FormGroup>
                                                    <FormGroup>
                                                        <Label className="p-1">Card number</Label>
                                                        <Field type="text" name="cardNumber" inputMode="numeric" className="form-control" />
                                                        <ErrorMessage name="cardNumber" component="div" className="text-danger small" />
                                                    </FormGroup>
                                                    <Row>
                                                        <Col sm={6}>
                                                            <FormGroup>
                                                                <Label className="p-1">Expiry (MM/YY)</Label>
                                                                <Field type="text" name="cardExpiry" className="form-control" />
                                                                <ErrorMessage name="cardExpiry" component="div" className="text-danger small" />
                                                            </FormGroup>
                                                        </Col>
                                                        <Col sm={6}>
                                                            <FormGroup>
                                                                <Label className="p-1">CVV</Label>
                                                                <Field type="text" name="cardCvv" inputMode="numeric" className="form-control" />
                                                                <ErrorMessage name="cardCvv" component="div" className="text-danger small" />
                                                            </FormGroup>
                                                        </Col>
                                                    </Row>
                                                </div>
                                            }
                                        </div>
                                    </Col>

                                    <Col lg={4}>
                                        <div className="pe-box p-4 summary-box">
                                            <h5>Order summary</h5>
                                            {
                                                cartItems.map((item) => {
                                                    return (
                                                        <div key={item.productId} className="sum-row">
                                                            <span>{item.qty} × {item.productName}</span>
                                                            <span>{omr(item.price * item.qty)}</span>
                                                        </div>
                                                    )
                                                })
                                            }
                                            <div className="sum-row border-top pt-2 mt-2"><span>Subtotal</span><span>{omr(subtotal)}</span></div>
                                            <div className="sum-row">
                                                <span>
                                                    Delivery fees
                                                    <small className="d-block muted-text">{quote ? `${quote.distanceKm} km to ${quote.pointName}` : "Choose a delivery point"}</small>
                                                </span>
                                                <span>{quote ? omr(deliveryFee) : "-"}</span>
                                            </div>
                                            <div className="sum-row sum-total"><span>Total</span><span>{omr(total)}</span></div>

                                            {
                                                (isError && message) &&
                                                <Alert color="danger" className="mt-3 mb-0">{message}</Alert>
                                            }

                                            <Button className="ovel-btn btn-pe w-100 mt-3" type="submit" disabled={isLoading}>
                                                {
                                                    isLoading ?
                                                        <Spinner size="sm">&nbsp;</Spinner>
                                                        :
                                                        <>Place order · {omr(total)}</>
                                                }
                                            </Button>
                                            <p className="small muted-text mt-2 mb-0">
                                                By placing the order you confirm the delivery details and contact number are correct.
                                            </p>
                                        </div>
                                    </Col>
                                </Row>
                            </Form>
                        )
                    }}
                </Formik>
            </Container>
        </>
    )
}
