import { useEffect } from "react"
import { Container, Row, Col, Spinner } from "reactstrap"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useLocation } from "react-router-dom"
import ProductCard from "./ProductCard"
import { getProductsThunk, setSearch, setCategory } from "../features/productSlice.jsx"
import { categories } from "../data/pharmEasyData.jsx"


// The shop. The admin sees it at /shop as a read-only view.
export default function Home() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation()
    const { products, search, category, isLoading, isError, message } = useSelector((state) => state.product)
    const isAdminView = location.pathname == "/shop"

    useEffect(() => {
        dispatch(getProductsThunk({ search, category }))
    }, [dispatch, search, category])

    const clearSearch = () => {
        dispatch(setSearch(""))
        dispatch(setCategory("All"))
    }

    return (
        <>
            <Container className="py-2">
                {
                    (isAdminView) &&
                    <div className="blue-box p-3 mb-3 d-flex flex-wrap align-items-center gap-2">
                        <span className="me-auto fw-bold">You're viewing the shop as Admin. Edit products and stock from the admin dashboard.</span>
                        <button className="btn ovel-btn btn-pe btn-sm" onClick={() => navigate("/admin")}>Back to admin dashboard</button>
                    </div>
                }

                <h1>Shop medicines &amp; health essentials</h1>
                <p className="muted-text">Delivered across Muscat. Delivery fee is based on distance and shown at checkout.</p>

                <div className="d-flex flex-wrap gap-2 mb-3">
                    {
                        ["All", ...categories].map((item) => {
                            return (
                                <button key={item} className={"chip" + (item == category ? " active" : "")} onClick={() => dispatch(setCategory(item))}>
                                    {item}
                                </button>
                            )
                        })
                    }
                </div>

                {
                    (search) &&
                    <p>
                        {products.length} result{products.length == 1 ? "" : "s"} for "{search}" · <a href="#" onClick={(e) => { e.preventDefault(); clearSearch() }}>Clear search</a>
                    </p>
                }

                {
                    (isError && message) &&
                    <p className="text-danger">{message}</p>
                }

                {
                    (isLoading && products.length == 0) ?
                        <div className="text-center p-5"><Spinner /></div>
                        :
                        (products.length == 0) ?
                            <div className="empty-box">
                                <h4>No products found</h4>
                                <p className="muted-text">Try another name, or browse all categories.</p>
                                <button className="btn ovel-btn btn-pe" onClick={clearSearch}>Show all products</button>
                            </div>
                            :
                            <Row className="g-4">
                                {
                                    products.map((product) => {
                                        return (
                                            <Col key={product._id} xs={12} sm={6} md={4} lg={3}>
                                                <ProductCard
                                                    product={product}
                                                    onChoose={isAdminView ? null : () => navigate("/product/" + product._id)}
                                                />
                                            </Col>
                                        )
                                    })
                                }
                            </Row>
                }
            </Container>
        </>
    )
}
