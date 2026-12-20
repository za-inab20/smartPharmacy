
import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/userSlice.jsx";
import productReducer from "../features/productSlice.jsx";
import cartReducer from "../features/cartSlice.jsx";
import orderReducer from "../features/orderSlice.jsx";
import categoryReducer from "../features/categorySlice.jsx";

const pharmEasyStore = configureStore({
    reducer: {
        user: userReducer,
        product: productReducer,
        cart: cartReducer,
        order: orderReducer,
        category: categoryReducer
    }
});

export default pharmEasyStore;
