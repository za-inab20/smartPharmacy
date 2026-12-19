
import "bootstrap/dist/css/bootstrap.css";
import "./styles/pharmEasyStyles.css";

import { Container } from "reactstrap";
import { useSelector } from "react-redux";

import {
    BrowserRouter,
    Navigate,
    Route,
    Routes
} from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";

import Landing from "./components/Landing";
import Login from "./components/Login";
import Register from "./components/Register";
import AboutDevelopers from "./components/AboutDevelopers";

import Home from "./components/Home";
import ProductDetails from "./components/ProductDetails";
import Cart from "./components/Cart";
import Payment from "./components/Payment";
import OrderConfirmation from "./components/OrderConfirmation";
import OrderHistory from "./components/OrderHistory";

import CustomerDashboard from "./components/CustomerDashboard";
import Settings from "./components/Settings";
import AdminDashboard from "./components/AdminDashboard";
import PharmacistDashboard from "./components/PharmacistDashboard";
import DriverDashboard from "./components/DriverDashboard";

import { roleHome } from "./data/pharmEasyData.jsx";


function App() {

    const currentUser = useSelector(
        (state) => state.user.currentUser
    );

    const role = currentUser?.role;

    // Protect pages according to user role
    const only = (allowedRoles, page) => {

        // User is not logged in
        if (!role) {
            return <Navigate to="/login" replace />;
        }

        // User has permission
        if (allowedRoles.includes(role)) {
            return page;
        }

        // Redirect user to their own dashboard
        return (
            <Navigate
                to={roleHome[role] || "/login"}
                replace
            />
        );
    };

    // All registered roles can browse products
    const allRoles = [
        "customer",
        "pharmacist",
        "driver",
        "admin"
    ];

    return (
        <BrowserRouter>

            <Header />

            <Container fluid className="main-container">

                <Routes>

                    {/* Public pages */}

                    <Route
                        path="/"
                        element={
                            role
                                ? <Navigate to={roleHome[role] || "/login"} replace />
                                : <Landing />
                        }
                    />

                    <Route
                        path="/login"
                        element={
                            role
                                ? <Navigate to={roleHome[role] || "/"} replace />
                                : <Login />
                        }
                    />

                    <Route
                        path="/register"
                        element={
                            role
                                ? <Navigate to={roleHome[role] || "/"} replace />
                                : <Register />
                        }
                    />

                    <Route
                        path="/about"
                        element={<AboutDevelopers />}
                    />


                    {/* Product browsing for all roles */}

                    <Route
                        path="/shop"
                        element={only(allRoles, <Home />)}
                    />

                    <Route
                        path="/home"
                        element={only(allRoles, <Home />)}
                    />

                    <Route
                        path="/product/:productId"
                        element={only(allRoles, <ProductDetails />)}
                    />


                    {/* Customer pages */}

                    <Route
                        path="/cart"
                        element={only(["customer"], <Cart />)}
                    />

                    <Route
                        path="/payment"
                        element={only(["customer"], <Payment />)}
                    />

                    <Route
                        path="/confirmation"
                        element={only(["customer"], <OrderConfirmation />)}
                    />

                    <Route
                        path="/orders"
                        element={only(["customer"], <OrderHistory />)}
                    />

                    <Route
                        path="/dashboard"
                        element={only(["customer"], <CustomerDashboard />)}
                    />


                    {/* Admin pages */}

                    <Route
                        path="/admin"
                        element={only(["admin"], <AdminDashboard />)}
                    />


                    {/* Pharmacist pages */}

                    <Route
                        path="/pharmacist"
                        element={only(["pharmacist"], <PharmacistDashboard />)}
                    />


                    {/* Driver pages */}

                    <Route
                        path="/driver"
                        element={only(["driver"], <DriverDashboard />)}
                    />


                    {/* Settings for all registered roles */}

                    <Route
                        path="/settings"
                        element={only(allRoles, <Settings />)}
                    />


                    {/* Unknown routes */}

                    <Route
                        path="*"
                        element={
                            <Navigate
                                to={role ? roleHome[role] || "/login" : "/"}
                                replace
                            />
                        }
                    />

                </Routes>

            </Container>

            <Footer />

        </BrowserRouter>
    );
}

export default App;
