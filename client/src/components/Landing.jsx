import { Container, Row, Col } from "reactstrap"
import { FaCheck } from "react-icons/fa"
import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import LoginForm from "./LoginForm"
import { getCategoriesThunk } from "../features/categorySlice.jsx"
import { categoryIcon } from "../data/pharmEasyData.jsx"

const steps = [
    ["Choose your products", "Browse medicines, vitamins and everyday care. Pick a quantity and add a private note for the pharmacist."],
    ["Pin your delivery location", "Drop a pin on the map or use your current location, then type your address. The delivery fee updates with the distance."],
    ["Pay and track", "Pay cash or card on delivery, or online. Follow your order from preparing to delivered."]
]

export default function Landing() {
    const dispatch = useDispatch()
    const categories = useSelector((state) => state.category.categories)

    useEffect(() => {
        dispatch(getCategoriesThunk())
    }, [dispatch])

    const navigate = useNavigate()

    return (
        <>
            <Container>

                {/* Hero with the sign in card */}
                <Row className="align-items-center g-5 py-4">
                    <Col lg={7}>
                        <p className="box-topic">Licensed pharmacy · Muscat</p>
                        <h1 className="hero-title mb-3">Your pharmacy, delivered to you</h1>
                        <p className="lead muted-text">
                            Order medicines and health essentials online. Choose where to deliver anywhere in Muscat
                            and pay a delivery fee based on distance, in Omani rial.
                        </p>
                        <div className="d-flex flex-wrap gap-2 mb-3">
                            <button className="btn ovel-btn btn-pe btn-lg" onClick={() => navigate("/login")}>Shop now</button>
                            <button className="btn ovel-btn btn-pe-outline btn-lg" onClick={() => navigate("/register")}>Create account</button>
                        </div>
                        <div className="d-flex flex-wrap gap-3 small fw-bold">
                            <span><FaCheck className="text-primary" /> Same-day delivery</span>
                            <span><FaCheck className="text-primary" /> Prescription upload</span>
                            <span><FaCheck className="text-primary" /> Cash, card or online</span>
                        </div>
                    </Col>
                    <Col lg={5}>
                        <div className="login-box p-4">
                            <h3>Sign in</h3>
                            <p className="muted-text">Welcome back. Sign in to order and track your deliveries.</p>
                            <LoginForm />
                        </div>
                    </Col>
                </Row>

                {/* How it works */}
                <div className="pe-box p-4 my-4">
                    <p className="box-topic">How it works</p>
                    <h2 className="section-title mb-4">Three steps from your phone to your door</h2>
                    <Row className="g-3">
                        {
                            steps.map(([title, text], index) => {
                                return (
                                    <Col md={4} key={title}>
                                        <div className="cream-box p-4 h-100">
                                            <span className="step-number">{index + 1}</span>
                                            <h5 className="mt-3">{title}</h5>
                                            <p className="muted-text m-0">{text}</p>
                                        </div>
                                    </Col>
                                )
                            })
                        }
                    </Row>
                </div>

                {/* Categories */}
                <div className="my-5">
                    <p className="box-topic">Shop by category</p>
                    <h2 className="section-title mb-4">Everything your medicine cabinet needs</h2>
                    <Row className="g-3">
                        {
                            categories.map((category) => {
                                return (
                                    <Col xs={6} md={3} key={category._id}>
                                        <div className="pe-box p-3 h-100 m-0" role="button" onClick={() => navigate("/login")}>
                                            <span className="category-icon mb-2">{categoryIcon(category.categoryName)}</span>
                                            <h6 className="m-0">{category.categoryName}</h6>
                                            <small className="muted-text">{category.description}</small>
                                        </div>
                                    </Col>
                                )
                            })
                        }
                    </Row>
                </div>

                {/* Delivery pricing */}
                <div className="blue-band p-4 p-md-5 my-5">
                    <Row className="align-items-center g-4">
                        <Col lg={6}>
                            <p className="box-topic">Delivery pricing</p>
                            <h2 className="section-title text-dark">Pay only for the distance</h2>
                            <p className="muted-text m-0">
                                Your delivery fee is worked out from the road distance between the pharmacy and your
                                delivery point. You see the exact amount before you pay.
                            </p>
                        </Col>
                        <Col lg={6}>
                            <div className="bg-white rounded-3 p-3 d-flex flex-wrap gap-2 align-items-baseline">
                                <span className="price">0.500 OMR</span>
                                <span className="muted-text">base fee +</span>
                                <span className="price">0.080 OMR</span>
                                <span className="muted-text">per km</span>
                            </div>
                        </Col>
                    </Row>
                </div>

                {/* Prescriptions */}
                <div className="pe-box p-4 p-md-5 my-5">
                    <Row className="align-items-center g-4">
                        <Col lg={6}>
                            <p className="box-topic">Prescription medicines</p>
                            <h2 className="section-title">Prescription items, checked by a pharmacist</h2>
                            <p className="muted-text m-0">
                                Add a prescription item to your cart and upload your prescription on the product page.
                                A licensed pharmacist reviews it before your order is prepared.
                            </p>
                        </Col>
                        <Col lg={6}>
                            <p className="fw-bold"><FaCheck className="text-primary" /> &nbsp; Upload a photo or PDF in seconds</p>
                            <p className="fw-bold"><FaCheck className="text-primary" /> &nbsp; Reviewed before anything is dispensed</p>
                            <p className="fw-bold m-0"><FaCheck className="text-primary" /> &nbsp; We message you if something is missing</p>
                        </Col>
                    </Row>
                </div>

                {/* Call to action */}
                <div className="black-band p-5 my-5 text-center">
                    <h2 className="section-title text-white">Your pharmacy, a few taps away</h2>
                    <p style={{ color: "var(--blue)" }}>Create a free account and get your first order delivered today.</p>
                    <button className="btn ovel-btn btn-light btn-lg" onClick={() => navigate("/register")}>Create account</button>
                </div>

            </Container>
        </>
    )
}
