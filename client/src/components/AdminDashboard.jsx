import { useEffect, useState } from "react"
import { Container, Row, Col, Table, Input } from "reactstrap"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import moment from "moment"
import StatusPill from "./StatusPill"
import ProductForm from "./ProductForm"
import EmployeeForm from "./EmployeeForm"
import CategoryForm from "./CategoryForm"
import { allOrdersThunk, updateStatusThunk, adminStatsThunk, allCustomersThunk } from "../features/orderSlice.jsx"
import { getProductsThunk, deleteProductThunk } from "../features/productSlice.jsx"
import { getCategoriesThunk, editCategoryThunk, deleteCategoryThunk } from "../features/categorySlice.jsx"
import ExpiryWarning from "./ExpiryWarning"
import { orderStatuses, paymentLabels, omr, showDate, stockLabel, expiryLabel } from "../data/pharmEasyData.jsx"

const tabs = ["Orders", "Products", "Categories", "Customers", "Employees"]


export default function AdminDashboard() {
    const [tab, setTab] = useState("Orders")
    const [productFormModal, setProductFormModal] = useState(false)
    const [productToEdit, setProductToEdit] = useState(null)
    const [deleteId, setDeleteId] = useState(null)
    const [categoryFormModal, setCategoryFormModal] = useState(false)
    const [categoryToEdit, setCategoryToEdit] = useState(null)
    const [deleteCategoryId, setDeleteCategoryId] = useState(null)
    const [message, setMessage] = useState(null)

    const dispatch = useDispatch()
    const navigate = useNavigate()
    const currentUser = useSelector((state) => state.user.currentUser)
    const { allOrders, stats, customers } = useSelector((state) => state.order)
    const products = useSelector((state) => state.product.products)
    const categories = useSelector((state) => state.category.categories)

    const loadAll = () => {
        //load all data
        dispatch(adminStatsThunk(currentUser.email))
        dispatch(allOrdersThunk(currentUser.email))
        dispatch(getProductsThunk({ includeExpired: true }))
        dispatch(getCategoriesThunk({ includeHidden: true }))
        dispatch(allCustomersThunk(currentUser.email))
    }

    useEffect(() => {
        dispatch(adminStatsThunk(currentUser.email))
        dispatch(allOrdersThunk(currentUser.email))
        dispatch(getProductsThunk({ includeExpired: true }))
        dispatch(getCategoriesThunk({ includeHidden: true }))
        dispatch(allCustomersThunk(currentUser.email))
    }, [dispatch, currentUser.email])

    const handleStatus = async (order, status) => {
        const result = await dispatch(updateStatusThunk({ orderId: order._id, status, actorEmail: currentUser.email }))
        setMessage(result.payload?.message || result.payload)
        loadAll()
    }

    const handleDelete = async (productId) => {
        const result = await dispatch(deleteProductThunk({ productId, actorEmail: currentUser.email }))
        setMessage(result.payload?.message || result.payload)
        setDeleteId(null)
        loadAll()
    }

    const openCategoryForm = (category) => {
        setCategoryToEdit(category)
        setCategoryFormModal(true)
    }

    // Show or hide a category in the shop
    const toggleCategory = async (category) => {
        const categoryData = { ...category, isActive: !category.isActive, actorEmail: currentUser.email }
        const result = await dispatch(editCategoryThunk({ categoryId: category._id, categoryData }))
        setMessage(result.payload?.message || result.payload)
        loadAll()
    }

    const handleDeleteCategory = async (categoryId) => {
        const result = await dispatch(deleteCategoryThunk({ categoryId, actorEmail: currentUser.email }))
        setMessage(result.payload?.message || result.payload)
        setDeleteCategoryId(null)
        loadAll()
    }

    const openProductForm = (product) => {
        setProductToEdit(product)
        setProductFormModal(true)
    }

    const statBoxes = stats ? [
        ["Orders today", stats.ordersToday, `${stats.totalOrders} orders in total`, false],
        ["Revenue (OMR)", stats.revenue.toFixed(3), "excluding cancelled", false],
        ["Prescriptions to review", stats.rxToReview, "pending Rx orders", stats.rxToReview > 0],
        ["Low or out of stock", stats.lowStock, "products under 10 units", stats.lowStock > 0]
    ] : []

    return (
        <>
            <Container className="py-2">
                <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
                    <div>
                        <p className="box-topic mb-1">Admin dashboard</p>
                        <h1 className="m-0">Pharmacy overview</h1>
                        <small className="muted-text">Today is {moment().format("D MMM YYYY")}.</small>
                    </div>
                    <button className="btn ovel-btn btn-pe-outline" onClick={() => navigate("/shop")}>View shop</button>
                </div>

                <Row className="g-3 mb-4">
                    {
                        statBoxes.map(([label, value, hint, alert]) => {
                            return (
                                <Col sm={6} lg={3} key={label}>
                                    <div className={"stat-box" + (alert ? " alert-box" : "")}>
                                        <span className="small muted-text fw-bold">{label}</span>
                                        <b>{value}</b>
                                        <small className="muted-text">{hint}</small>
                                    </div>
                                </Col>
                            )
                        })
                    }
                </Row>

                <ExpiryWarning products={products} />

                <div className="d-flex gap-1 border-bottom mb-3">
                    {
                        tabs.map((item) => {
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

                {/* Orders */}
                {
                    (tab == "Orders") &&
                    <Table responsive hover className="pe-table">
                        <thead>
                            <tr>
                                <th>Order</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Delivery location</th>
                                <th>Payment</th>
                                <th className="text-end">Fee</th>
                                <th className="text-end">Total</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                allOrders.map((order) => {
                                    return (
                                        <tr key={order._id}>
                                            <td className="fw-bold">{order.orderNo}{order.rxRequired && <span className="rx-small">Rx</span>}</td>
                                            <td>{order.userData[0]?.userName || "Deleted account"}</td>
                                            <td>{showDate(order.createdAt)}</td>
                                            <td>{order.pointName}<small className="d-block muted-text">{order.distanceKm} km</small></td>
                                            <td>{paymentLabels[order.paymentMethod]}</td>
                                            <td className="text-end">{omr(order.deliveryFee)}</td>
                                            <td className="text-end">{omr(order.total)}</td>
                                            <td style={{ minWidth: "170px" }}>
                                                {
                                                    (order.status == "Cancelled") ?
                                                        <StatusPill status={order.status} />
                                                        :
                                                        <Input type="select" bsSize="sm" value={order.status} onChange={(e) => handleStatus(order, e.target.value)}>
                                                            {orderStatuses.map((status) => <option key={status}>{status}</option>)}
                                                        </Input>
                                                }
                                            </td>
                                        </tr>
                                    )
                                })
                            }
                        </tbody>
                    </Table>
                }

                {/* Products */}
                {
                    (tab == "Products") &&
                    <>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <span className="muted-text">{products.length} products</span>
                            <button className="btn ovel-btn btn-pe" onClick={() => openProductForm(null)}>Add product</button>
                        </div>
                        <Table responsive hover className="pe-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th className="text-end">Price</th>
                                    <th className="text-end">Stock</th>
                                    <th>Expiry</th>
                                    <th>Rx</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    products.map((product) => {
                                        const stock = stockLabel(product.stock)
                                        const expiry = expiryLabel(product.expiryDate)
                                        return (
                                            <tr key={product._id} className={expiry.status == "expired" ? "table-danger" : ""}>
                                                <td><b>{product.productName}</b><small className="d-block muted-text">{product.packSize}</small></td>
                                                <td>{product.category}</td>
                                                <td className="text-end">{omr(product.price)}</td>
                                                <td className="text-end">{product.stock}<small className={"d-block fw-bold " + stock.className}>{stock.text}</small></td>
                                                <td>{showDate(product.expiryDate)}{expiry.text && <small className={"d-block fw-bold " + expiry.className}>{expiry.text}</small>}</td>
                                                <td>{product.rxRequired ? "Yes" : "No"}</td>
                                                <td style={{ minWidth: "200px" }}>
                                                    {
                                                        (deleteId == product._id) ?
                                                            <div className="d-flex gap-2 align-items-center">
                                                                <span className="text-danger fw-bold small">Delete?</span>
                                                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(product._id)}>Delete</button>
                                                                <button className="btn btn-light btn-sm" onClick={() => setDeleteId(null)}>Back</button>
                                                            </div>
                                                            :
                                                            <div className="d-flex gap-2">
                                                                <button className="btn ovel-btn btn-pe-outline btn-sm" onClick={() => openProductForm(product)}>Edit</button>
                                                                <button className="btn ovel-btn btn-outline-danger btn-sm" onClick={() => setDeleteId(product._id)}>Delete</button>
                                                            </div>
                                                    }
                                                </td>
                                            </tr>
                                        )
                                    })
                                }
                            </tbody>
                        </Table>
                    </>
                }

                {/* Categories */}
                {
                    (tab == "Categories") &&
                    <>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <span className="muted-text">{categories.length} categories · {categories.filter((category) => !category.isActive).length} hidden from the shop</span>
                            <button className="btn ovel-btn btn-pe" onClick={() => openCategoryForm(null)}>Add category</button>
                        </div>
                        <Table responsive hover className="pe-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Category</th>
                                    <th className="text-end">Products</th>
                                    <th>Rx only</th>
                                    <th>In shop</th>
                                    <th>Added</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    categories.map((category) => {
                                        return (
                                            <tr key={category._id} className={category.isActive ? "" : "table-secondary"}>
                                                <td>{category.sortOrder}</td>
                                                <td><b>{category.categoryName}</b><small className="d-block muted-text">{category.description}</small></td>
                                                <td className="text-end">{category.productCount}</td>
                                                <td>{category.rxRequired ? "Yes" : "No"}</td>
                                                <td>{category.isActive ? <span className="text-success fw-bold small">Shown</span> : <span className="muted-text fw-bold small">Hidden</span>}</td>
                                                <td>{showDate(category.createdAt)}</td>
                                                <td style={{ minWidth: "260px" }}>
                                                    {
                                                        (deleteCategoryId == category._id) ?
                                                            <div className="d-flex gap-2 align-items-center">
                                                                <span className="text-danger fw-bold small">Delete?</span>
                                                                <button className="btn btn-danger btn-sm" onClick={() => handleDeleteCategory(category._id)}>Delete</button>
                                                                <button className="btn btn-light btn-sm" onClick={() => setDeleteCategoryId(null)}>Back</button>
                                                            </div>
                                                            :
                                                            <div className="d-flex gap-2">
                                                                <button className="btn ovel-btn btn-pe-outline btn-sm" onClick={() => openCategoryForm(category)}>Edit</button>
                                                                <button className="btn ovel-btn btn-pe-outline btn-sm" onClick={() => toggleCategory(category)}>{category.isActive ? "Hide" : "Show"}</button>
                                                                <button className="btn ovel-btn btn-outline-danger btn-sm" onClick={() => setDeleteCategoryId(category._id)}>Delete</button>
                                                            </div>
                                                    }
                                                </td>
                                            </tr>
                                        )
                                    })
                                }
                            </tbody>
                        </Table>
                    </>
                }

                {/* Customers */}
                {
                    (tab == "Customers") &&
                    <Table responsive hover className="pe-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Mobile</th>
                                <th>Joined</th>
                                <th className="text-end">Orders</th>
                                <th className="text-end">Spent</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                customers.map((customer) => {
                                    return (
                                        <tr key={customer.email}>
                                            <td className="fw-bold">{customer.userName}</td>
                                            <td>{customer.email}</td>
                                            <td>{customer.phone ? "+968 " + customer.phone : "-"}</td>
                                            <td>{showDate(customer.createdAt)}</td>
                                            <td className="text-end">{customer.orders}</td>
                                            <td className="text-end">{omr(customer.spent)}</td>
                                        </tr>
                                    )
                                })
                            }
                        </tbody>
                    </Table>
                }

                {/* Employees */}
                {
                    (tab == "Employees") &&
                    <EmployeeForm />
                }

                <CategoryForm
                    isOpen={categoryFormModal}
                    toggle={() => setCategoryFormModal(false)}
                    categoryToEdit={categoryToEdit}
                    nextPosition={categories.length + 1}
                />

                <ProductForm
                    isOpen={productFormModal}
                    toggle={() => { setProductFormModal(false); loadAll() }}
                    productToEdit={productToEdit}
                />
            </Container>
        </>
    )
}
