import "bootstrap/dist/css/bootstrap.css"
import "./styles/pharmEasyStyles.css"
import { Container } from "reactstrap"
import { useSelector } from "react-redux"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import Header from "./components/Header"
import Footer from "./components/Footer"
import Landing from "./components/Landing"
import Login from "./components/Login"
import Register from "./components/Register"
import AboutDevelopers from "./components/AboutDevelopers"
import Home from "./components/Home"
import ProductDetails from "./components/ProductDetails"
import Cart from "./components/Cart"
import Payment from "./components/Payment"
import OrderConfirmation from "./components/OrderConfirmation"
import OrderHistory from "./components/OrderHistory"
import CustomerDashboard from "./components/CustomerDashboard"
import Settings from "./components/Settings"
import AdminDashboard from "./components/AdminDashboard"
import PharmacistDashboard from "./components/PharmacistDashboard"
import DriverDashboard from "./components/DriverDashboard"
import { roleHome } from "./data/pharmEasyData.jsx"


function App() {
  const role = useSelector((state) => state.user.currentUser?.role)

  // Shows the page only to the listed roles. Everyone else goes to their own home page (or to login).
  const only = (roles, page) => {
    if (roles.includes(role)) return page
    return <Navigate to={role ? roleHome[role] : "/login"} replace />
  }

  return (
    <>
      <BrowserRouter>
        <Header />
        <Container fluid className="main-container">
          <Routes>
            {/* Anyone */}
            <Route path="/" element={role ? <Navigate to={roleHome[role]} replace /> : <Landing />} />
            <Route path="/login" element={role ? <Navigate to={roleHome[role]} replace /> : <Login />} />
            <Route path="/register" element={role ? <Navigate to={roleHome[role]} replace /> : <Register />} />
            <Route path="/about" element={<AboutDevelopers />} />

            {/* Customer */}
            <Route path="/home" element={only(["customer"], <Home />)} />
            <Route path="/product/:productId" element={only(["customer"], <ProductDetails />)} />
            <Route path="/cart" element={only(["customer"], <Cart />)} />
            <Route path="/payment" element={only(["customer"], <Payment />)} />
            <Route path="/confirmation" element={only(["customer"], <OrderConfirmation />)} />
            <Route path="/orders" element={only(["customer"], <OrderHistory />)} />
            <Route path="/dashboard" element={only(["customer"], <CustomerDashboard />)} />

            {/* Staff */}
            <Route path="/admin" element={only(["admin"], <AdminDashboard />)} />
            <Route path="/shop" element={only(["admin"], <Home />)} />
            <Route path="/pharmacist" element={only(["pharmacist"], <PharmacistDashboard />)} />
            <Route path="/driver" element={only(["driver"], <DriverDashboard />)} />

            {/* Everyone signed in */}
            <Route path="/settings" element={only(["customer", "pharmacist", "driver", "admin"], <Settings />)} />

            <Route path="*" element={<Navigate to={role ? roleHome[role] : "/"} replace />} />
          </Routes>
        </Container>
        <Footer />
      </BrowserRouter>
    </>
  )
}

export default App
