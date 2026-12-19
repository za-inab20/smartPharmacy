
import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/userSlice.jsx";
import productReducer from "../features/productSlice.jsx";
import cartReducer from "../features/cartSlice.jsx";
import orderReducer from "../features/orderSlice.jsx";

const pharmEasyStore = configureStore({
    reducer: {
        user: userReducer,
        product: productReducer,
        cart: cartReducer,
        order: orderReducer
    }
});

export default pharmEasyStore;
