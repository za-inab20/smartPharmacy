
import { useState } from "react";
import {
    FaSignOutAlt,
    FaShoppingCart,
    FaSearch
} from "react-icons/fa";

import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import Logo from "./Logo";

import { logout } from "../features/userSlice.jsx";
import { setSearch, setCategory } from "../features/productSlice.jsx";

import {
    roleHome,
    roleLabels,
    initials
} from "../data/pharmEasyData.jsx";

// Navigation links for each role
const links = {
    guest: [
        ["/about", "About the Developers"]
    ],

    customer: [
        ["/home", "Home"],
        ["/dashboard", "My dashboard"],
        ["/orders", "Orders"],
        ["/about", "About the Developers"]
    ],

    pharmacist: [
        ["/pharmacist", "Pharmacist dashboard"],
        ["/about", "About the Developers"]
    ],

    driver: [
        ["/driver", "My deliveries"],
        ["/about", "About the Developers"]
    ],

    admin: [
        ["/admin", "Admin dashboard"],
        ["/shop", "Shop"],
        ["/about", "About the Developers"]
    ]
};

export default function Header() {
    const [searchText, setSearchText] = useState("");

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const currentUser = useSelector(
        (state) => state.user.currentUser
    );

    const cartItems = useSelector(
        (state) => state.cart.cartItems
    );

    const role = currentUser?.role;
    const userLinks = links[role] || links.guest;

    const cartCount = cartItems.reduce(
        (count, item) => count + item.qty,
        0
    );

    // Search products for all registered users
    const handleSearch = (e) => {
        e.preventDefault();

        dispatch(setSearch(searchText.trim()));
        dispatch(setCategory("All"));

        if (role === "admin") {
            navigate("/shop");
        } else if (role === "customer") {
            navigate("/home");
        } else {
            navigate("/shop");
        }
    };

    // Logout
    const handleLogout = () => {
        dispatch(logout());
        navigate("/", { replace: true });
    };

    return (
        <div className="header d-flex align-items-center">
            <div className="container-fluid d-flex flex-wrap align-items-center gap-2 px-4 py-2">

                {/* Logo */}
                <Link to={role ? roleHome[role] || "/" : "/"}>
                    <Logo />
                </Link>

                {/* Search for all registered users */}
                {role && (
                    <form
                        className="search-box mx-lg-3"
                        onSubmit={handleSearch}
                    >
                        <input
                            type="search"
                            placeholder="Search"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                        />

                        <button type="submit">
                            <FaSearch />
                        </button>
                    </form>
                )}

                <div className="d-flex flex-wrap align-items-center gap-1 ms-auto">

                    {/* Navigation links */}
                    {userLinks.map(([path, label]) => (
                        <NavLink
                            key={path}
                            to={path}
                            className="nav-link-pe"
                        >
                            {label}
                        </NavLink>
                    ))}

                    {/* Guest buttons */}
                    {!role && (
                        <>
                            <button
                                className="btn ovel-btn btn-pe-outline ms-2"
                                onClick={() => navigate("/login")}
                            >
                                Sign in
                            </button>

                            <button
                                className="btn ovel-btn btn-pe ms-2"
                                onClick={() => navigate("/register")}
                            >
                                Create account
                            </button>
                        </>
                    )}

                    {/* Customer Cart */}
                    {role === "customer" && (
                        <div className="p-1 position-relative">
                            <button
                                className="circle-btn btn-white"
                                title="Cart"
                                onClick={() => navigate("/cart")}
                            >
                                <FaShoppingCart />
                            </button>

                            <span className="cart-badge">
                                {cartCount}
                            </span>
                        </div>
                    )}

                    {/* Role label */}
                    {role && role !== "customer" && (
                        <span className="role-chip ms-2">
                            {roleLabels[role] || role}
                        </span>
                    )}

                    {/* Settings and Logout */}
                    {role && (
                        <>
                            <div className="p-1">
                                <button
                                    className="circle-btn btn-black"
                                    title="Settings"
                                    onClick={() => navigate("/settings")}
                                >
                                    {initials(currentUser?.userName || "")}
                                </button>
                            </div>

                            <div className="p-1">
                                <button
                                    className="circle-btn btn-white"
                                    title="Sign out"
                                    onClick={handleLogout}
                                >
                                    <FaSignOutAlt />
                                </button>
                            </div>
                        </>
                    )}

                </div>
            </div>
        </div>
    );
}
