import { useEffect } from "react";
import { Container, Row, Col, Spinner } from "reactstrap";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";

import ProductCard from "./ProductCard";

import {
  getProductsThunk,
  setSearch,
  setCategory,
} from "../features/productSlice.jsx";

import { getCategoriesThunk } from "../features/categorySlice.jsx";

export default function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { products, search, category, isLoading, isError, message } =
    useSelector((state) => state.product);

  const categories = useSelector((state) => state.category.categories);

  const currentUser = useSelector((state) => state.user.currentUser);

  const role = currentUser?.role;
  const isAdminView = role === "admin";
  const isCustomer = role === "customer";

  // Load the shop's categories from MongoDB
  useEffect(() => {
    dispatch(getCategoriesThunk());
  }, [dispatch]);

  // Load products from MongoDB
  useEffect(() => {
    dispatch(
      getProductsThunk({
        search,
        category,
      }),
    );
  }, [dispatch, search, category]);

  // Clear search and category
  const clearSearch = () => {
    dispatch(setSearch(""));
    dispatch(setCategory("All"));
  };

  // Open product details
  const openProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  return (
    <Container className="py-2">
      {/* Admin information */}
      {isAdminView && (
        <div className="blue-box p-3 mb-3 d-flex flex-wrap align-items-center gap-2">
          <span className="me-auto fw-bold">
            You're viewing the shop as Admin. Manage products and stock from
            your dashboard.
          </span>

          <button
            className="btn ovel-btn btn-pe btn-sm"
            onClick={() => navigate("/admin")}
          >
            Back to admin dashboard
          </button>
        </div>
      )}

      {/* Pharmacist information */}
      {role === "pharmacist" && (
        <div className="blue-box p-3 mb-3">
          <span className="fw-bold">Browse medicines and health products.</span>

          <button
            className="btn ovel-btn btn-pe btn-sm ms-3"
            onClick={() => navigate("/pharmacist")}
          >
            Pharmacist dashboard
          </button>
        </div>
      )}

      {/* Driver information */}
      {role === "driver" && (
        <div className="blue-box p-3 mb-3">
          <span className="fw-bold">
            Browse available medicines and health products.
          </span>

          <button
            className="btn ovel-btn btn-pe btn-sm ms-3"
            onClick={() => navigate("/driver")}
          >
            My deliveries
          </button>
        </div>
      )}

      {/* Page heading */}
      <h1>Shop medicines &amp; health essentials</h1>

      <p className="muted-text">
        Delivered across Muscat. Delivery fee is based on distance and shown at
        checkout.
      </p>

      {/* Categories */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        {["All", ...categories.map((item) => item.categoryName)].map((item) => (
          <button
            key={item}
            className={"chip" + (item === category ? " active" : "")}
            onClick={() => dispatch(setCategory(item))}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Search results */}
      {search && (
        <p>
          {products.length} result
          {products.length === 1 ? "" : "s"} for "{search}"{" · "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              clearSearch();
            }}
          >
            Clear search
          </a>
        </p>
      )}

      {/* Error message */}
      {isError && message && <p className="text-danger">{message}</p>}

      {/* Loading */}
      {isLoading && products.length === 0 ? (
        <div className="text-center p-5">
          <Spinner />
        </div>
      ) : products.length === 0 ? (
        /* Empty products */
        <div className="empty-box">
          <h4>No products found</h4>

          <p className="muted-text">
            Try another name, or browse all categories.
          </p>

          <button className="btn ovel-btn btn-pe" onClick={clearSearch}>
            Show all products
          </button>
        </div>
      ) : (
        /* Product list */
        <Row className="g-4">
          {products.map((product) => (
            <Col key={product._id} xs={12} sm={6} md={4} lg={3}>
              <ProductCard
                product={product}
                onChoose={
                  role === "customer" ? () => openProduct(product._id) : null
                }
              />
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}
