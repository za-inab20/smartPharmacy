
import { useEffect, useState } from "react"
import { Container, Row, Col, Table, Input } from "reactstrap"
import { useDispatch, useSelector } from "react-redux"
import StatusPill from "./StatusPill"
import ProductForm from "./ProductForm"
import { allOrdersThunk, updateStatusThunk } from "../features/orderSlice.jsx"
import { getProductsThunk, updateStockThunk } from "../features/productSlice.jsx"
import ExpiryWarning from "./ExpiryWarning"
import { omr, showDate, stockLabel, expiryLabel } from "../data/pharmEasyData.jsx"


// One order card. The buttons for the card are passed in as children.
function OrderCard({ order, children }) {
    return (
        <div className="pe-box p-3 h-100 m-0">
            <div className="d-flex justify-content-between mb-2">
                <div>
                    <h5 className="m-0">{order.orderNo}</h5>
                    <small className="muted-text">{showDate(order.createdAt)} · {order.userData[0]?.userName}</small>
                </div>
                <div><StatusPill status={order.status} /></div>
            </div>
            {
                order.items.map((item) => {
                    return (
                        <div key={item.productId} className="d-flex justify-content-between">
                            <span>
                                {item.productName}{item.rxRequired && <span className="rx-small">Rx</span>}
                                {item.note && <small className="d-block muted-text">Note: {item.note}</small>}
                            </span>
                            <span className="muted-text">× {item.qty}</span>
                        </div>
                    )
                })
            }
            {
                (order.rxRequired) &&
                <div className="rx-box p-2 mt-2">
                    <b className="d-block small">Uploaded prescription</b>
                    <small>{order.items.filter((item) => item.rxFile).map((item) => item.rxFile).join(", ")}</small>
                </div>
            }
            <div className="mt-3">{children}</div>
        </div>
    )
}

// A titled group of order cards
function OrderSection({ title, orders, empty, buttons }) {
    return (
        <div className="mb-4">
            <h5>{title} <span className="muted-text">({orders.length})</span></h5>
            {
                (orders.length == 0) ?
                    <p className="muted-text">{empty}</p>
                    :
                    <Row className="g-3">
                        {
                            orders.map((order) => {
                                return (
                                    <Col md={6} key={order._id}>
                                        <OrderCard order={order}>{buttons(order)}</OrderCard>
                                    </Col>
                                )
                            })
                        }
                    </Row>
            }
        </div>
    )
}

// One row of the stock table with its own input box
function StockRow({ product, onEdit, onUpdate }) {
    const [stockValue, setStockValue] = useState(product.stock)
    const stock = stockLabel(product.stock)
    const expiry = expiryLabel(product.expiryDate)

    return (
        <tr className={expiry.status == "expired" ? "table-danger" : ""}>
            <td><b>{product.productName}</b><small className="d-block muted-text">{product.packSize}{product.rxRequired ? " · Rx" : ""}</small></td>
            <td>{product.category}</td>
            <td className="text-end">{omr(product.price)}</td>
            <td>{showDate(product.expiryDate)}{expiry.text && <small className={"d-block fw-bold " + expiry.className}>{expiry.text}</small>}</td>
            <td>{product.stock}<small className={"d-block fw-bold " + stock.className}>{stock.text}</small></td>
            <td>
                <div className="d-flex gap-2">
                    <Input type="number" bsSize="sm" min="0" step="1" value={stockValue} onChange={(e) => setStockValue(e.target.value)} style={{ width: "90px" }} />
                    <button className="btn ovel-btn btn-pe btn-sm" onClick={() => onUpdate(product, stockValue)}>Update</button>
                    <button className="btn ovel-btn btn-pe-outline btn-sm" onClick={() => onEdit(product)}>Edit</button>
                </div>
            </td>
        </tr>
    )
}


export default function PharmacistDashboard() {
    const [tab, setTab] = useState("Orders")
    const [rejectId, setRejectId] = useState(null)
    const [productFormModal, setProductFormModal] = useState(false)
    const [productToEdit, setProductToEdit] = useState(null)
    const [message, setMessage] = useState(null)

    const dispatch = useDispatch()
    const currentUser = useSelector((state) => state.user.currentUser)
    const allOrders = useSelector((state) => state.order.allOrders)
    const products = useSelector((state) => state.product.products)

    useEffect(() => {
        dispatch(allOrdersThunk(currentUser.email))
        dispatch(getProductsThunk({ includeExpired: true }))
    }, [dispatch, currentUser.email])

    const handleStatus = async (order, status) => {
        const result = await dispatch(updateStatusThunk({ orderId: order._id, status, actorEmail: currentUser.email }))
        setMessage(result.payload?.message || result.payload)
        setRejectId(null)
        dispatch(allOrdersThunk(currentUser.email))
        dispatch(getProductsThunk({ includeExpired: true })) // stock comes back when an order is rejected
    }

    const handleStock = async (product, stock) => {
        const result = await dispatch(updateStockThunk({ productId: product._id, stock, actorEmail: currentUser.email }))
        setMessage(result.payload?.message || result.payload)
        dispatch(getProductsThunk({ includeExpired: true }))
    }

    const openProductForm = (product) => {
        setProductToEdit(product)
        setProductFormModal(true)
    }

    const rxToReview = allOrders.filter((order) => order.status == "Pending" && order.rxRequired)
    const toPrepare = allOrders.filter((order) => order.status == "Pending" && !order.rxRequired)
    const preparing = allOrders.filter((order) => order.status == "Preparing")
    const waitingForDriver = allOrders.filter((order) => order.status == "Ready for pickup")
    const sortedProducts = [...products].sort((a, b) => a.stock - b.stock)

    return (
        <>
            <Container className="py-2">
                <div className="d-flex justify-content-between align-items-end mb-3">
                    <div>
                        <p className="box-topic mb-1">Pharmacist dashboard</p>
                        <h1 className="m-0">Hello, {currentUser.userName}</h1>
                    </div>
                    {
                        (tab == "Stock & products") &&
                        <button className="btn ovel-btn btn-pe" onClick={() => openProductForm(null)}>Add product</button>
                    }
                </div>

                <ExpiryWarning products={products} />

                <div className="d-flex gap-1 border-bottom mb-4">
                    {
                        ["Orders", "Stock & products"].map((item) => {
                            return (
                                <button key={item} className={"tab-btn" + (item == tab ? " active" : "")} onClick={() => setTab(item)}>{item}</button>
                            )
                        })
                    }
                </div>

                {
                    (message) &&
                    <div className="blue-box p-3 mb-3 fw-bold">{message}</div>
                }

                {
                    (tab == "Orders") &&
                    <>
                        <OrderSection
                            title="Prescriptions to review"
                            orders={rxToReview}
                            empty="No prescriptions waiting."
                            buttons={(order) => (
                                (rejectId == order._id) ?
                                    <div className="d-flex flex-wrap align-items-center gap-2 p-2 rounded-3" style={{ background: "#f9e0dd" }}>
                                        <span className="me-auto small fw-bold text-danger">Reject and cancel {order.orderNo}?</span>
                                        <button className="btn btn-danger btn-sm" onClick={() => handleStatus(order, "Cancelled")}>Reject &amp; cancel</button>
                                        <button className="btn btn-light btn-sm" onClick={() => setRejectId(null)}>Back</button>
                                    </div>
                                    :
                                    <div className="d-flex gap-2">
                                        <button className="btn ovel-btn btn-pe btn-sm" onClick={() => handleStatus(order, "Preparing")}>Approve &amp; start preparing</button>
                                        <button className="btn ovel-btn btn-outline-danger btn-sm" onClick={() => setRejectId(order._id)}>Reject</button>
                                    </div>
                            )}
                        />
                        <OrderSection
                            title="New orders to prepare"
                            orders={toPrepare}
                            empty="No new orders."
                            buttons={(order) => <button className="btn ovel-btn btn-pe btn-sm" onClick={() => handleStatus(order, "Preparing")}>Start preparing</button>}
                        />
                        <OrderSection
                            title="Being prepared"
                            orders={preparing}
                            empty="Nothing being prepared."
                            buttons={(order) => <button className="btn ovel-btn btn-pe btn-sm" onClick={() => handleStatus(order, "Ready for pickup")}>Mark ready for driver</button>}
                        />
                        <OrderSection
                            title="Waiting for the driver"
                            orders={waitingForDriver}
                            empty="No orders waiting for pickup."
                            buttons={() => <small className="muted-text">Ready. Waiting for the driver to pick up.</small>}
                        />
                    </>
                }

                {
                    (tab == "Stock & products") &&
                    <>
                        <p className="muted-text">
                            {products.length} products · {products.filter((product) => product.stock < 10).length} low or out of stock. Type the new quantity and press Update.
                        </p>
                        <Table responsive hover className="pe-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th className="text-end">Price</th>
                                    <th>Expiry</th>
                                    <th>Stock</th>
                                    <th>Update stock</th>
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    sortedProducts.map((product) => {
                                        return (
                                            <StockRow
                                                key={product._id + "-" + product.stock}
                                                product={product}
                                                onEdit={openProductForm}
                                                onUpdate={handleStock}
                                            />
                                        )
                                    })
                                }
                            </tbody>
                        </Table>
                    </>
                }

                <ProductForm
                    isOpen={productFormModal}
                    toggle={() => setProductFormModal(false)}
                    productToEdit={productToEdit}
                />
            </Container>
        </>
    )
}
