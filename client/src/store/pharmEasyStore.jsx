import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/userSlice.jsx"
import productReducer from "../features/productSlice.jsx"
import cartReducer from "../features/cartSlice.jsx"
import orderReducer from "../features/orderSlice.jsx"

const pharmEasyStore = configureStore(
    {
        reducer : {
            user : userReducer,
            product : productReducer,
            cart : cartReducer,
            order : orderReducer
        }
    }
)

// Save the cart in localStorage whenever it changes
pharmEasyStore.subscribe(() => {
    localStorage.setItem("cartItems", JSON.stringify(pharmEasyStore.getState().cart.cartItems))
})

export default pharmEasyStore
