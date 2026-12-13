import { useEffect, useState } from "react"
import { Container, Row, Col, FormGroup, Label, Input, Button, Spinner, Alert } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { FaShoppingCart } from "react-icons/fa"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useParams, Link } from "react-router-dom"
import QuantityStepper from "./QuantityStepper"
import { loadProductThunk } from "../features/productSlice.jsx"
import { addToCart } from "../features/cartSlice.jsx"
import { addToCartValidationSchema } from "../validations/pharmEasyValidations.jsx"
import { categoryIcons, omr, showDate, stockLabel } from "../data/pharmEasyData.jsx"


export default function ProductDetails() {
    const [added, setAdded] = useState(false)

    const { productId } = useParams()
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const { product, isError, message } = useSelector((state) => state.product)

    useEffect(() => {
        setAdded(false)
        dispatch(loadProductThunk(productId))
    }, [dispatch, productId])

    if (isError && !product) {
        return (
            <Container className="text-center py-5">
                <Alert color="danger">{message}</Alert>
                <button className="btn ovel-btn btn-pe" onClick={() => navigate("/home")}>Back to shop</button>
            </Container>
        )
    }

    if (!product || product._id != productId) {
        return <div className="text-center p-5"><Spinner /></div>
    }

    const maxQty = Math.min(product.stock, 10)
    const stock = stockLabel(product.stock)

    const initialValues = {
        qty: 1,
        note: "",
        rxFile: ""
    }

    const handleAddToCart = (values, { resetForm }) => {
        dispatch(addToCart({ product, qty: values.qty, note: values.note.trim(), rxFile: values.rxFile }))
        setAdded(true)
        resetForm()
    }

    return (
        <>
            <Container className="py-2">
                <p className="small muted-text">
                    <Link to="/home">Home</Link> / {product.category} / {product.productName}
                </p>
                <Row className="g-4">
                    <Col lg={6}>
                        <div className="product-hero">
                            {categoryIcons[product.category]}
                            {product.rxRequired && <span className="rx-tag">Rx required</span>}
                        </div>
                    </Col>
                    <Col lg={6}>
                        <div className="pe-box p-4">
                            <span className="small-topic">{product.category} · {product.packSize}</span>
                            <h1>{product.productName}</h1>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="big-price">{omr(product.price)}</span>
                                <span className={"fw-bold small " + stock.className}>{stock.text}</span>
                            </div>
                            <p>{product.description}</p>

                            {
                                (product.stock == 0) ?
                                    <Alert color="danger">This item is out of stock. Check back soon.</Alert>
                                    :
                                    <Formik
                                        initialValues={initialValues}
                                        validationSchema={addToCartValidationSchema(product.rxRequired)}
                                        onSubmit={handleAddToCart}
                                    >
                                        {({ values, setFieldValue, setFieldTouched }) => (
                                            <Form>
                                                <FormGroup>
                                                    <Label className="p-1">Quantity</Label>
                                                    <div className="d-flex align-items-center gap-3">
                                                        <QuantityStepper value={values.qty} max={maxQty} onChange={(qty) => setFieldValue("qty", qty)} />
                                                        <small className="muted-text">Line total {omr(product.price * values.qty)} · max {maxQty} per order</small>
                                                    </div>
                                                </FormGroup>

                                                <FormGroup>
                                                    <Label className="p-1">Note for the pharmacist (private, optional)</Label>
                                                    <Field
                                                        as="textarea"
                                                        name="note"
                                                        rows="3"
                                                        className="form-control"
                                                    />
                                                    <small className="muted-text">Only you and our pharmacists can see this note.</small>
                                                    <ErrorMessage
                                                        name="note"
                                                        component="div"
                                                        className="text-danger small"
                                                    />
                                                </FormGroup>

                                                {
                                                    (product.rxRequired) &&
                                                    <FormGroup className="rx-box p-3">
                                                        <Label for="rxFile">Prescription required</Label>
                                                        <p className="small muted-text mb-2">
                                                            Upload a photo or PDF of a valid prescription. A pharmacist reviews it before your order is prepared.
                                                        </p>
                                                        {/* Only the file name is saved for now */}
                                                        <Input
                                                            id="rxFile"
                                                            type="file"
                                                            accept="image/*,.pdf"
                                                            onChange={(e) => {
                                                                setFieldValue("rxFile", e.target.files[0]?.name || "")
                                                                setFieldTouched("rxFile", true, false)
                                                            }}
                                                        />
                                                        <ErrorMessage
                                                            name="rxFile"
                                                            component="div"
                                                            className="text-danger small"
                                                        />
                                                    </FormGroup>
                                                }

                                                <Button className="ovel-btn btn-pe w-100" type="submit">
                                                    <FaShoppingCart /> &nbsp; Add to cart · {omr(product.price * values.qty)}
                                                </Button>
                                            </Form>
                                        )}
                                    </Formik>
                            }

                            {
                                (added) &&
                                <div className="d-flex flex-wrap align-items-center gap-2 mt-3 p-3 rounded-3" style={{ background: "#e2f2e8" }}>
                                    <span className="me-auto fw-bold text-success">Added to your cart.</span>
                                    <button className="btn ovel-btn btn-pe-outline btn-sm" onClick={() => navigate("/home")}>Keep shopping</button>
                                    <button className="btn ovel-btn btn-pe btn-sm" onClick={() => navigate("/cart")}>View cart</button>
                                </div>
                            }

                            <dl className="info-list mt-4 mb-0">
                                <dt>How to use</dt>
                                <dd>{product.howToUse || "Follow the instructions on the pack."}</dd>
                                <dt>Expiry date</dt>
                                <dd>{showDate(product.expiryDate)}</dd>
                                <dt>Availability</dt>
                                <dd>{product.stock} in stock</dd>
                                <dt>Delivery</dt>
                                <dd>Same day across Muscat. Fee shown at checkout.</dd>
                            </dl>
                        </div>
                    </Col>
                </Row>
            </Container>
        </>
    )
}
