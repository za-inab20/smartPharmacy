
import { createSlice } from "@reduxjs/toolkit";
import { logout } from "./userSlice.jsx";

const initialState = {
    cartItems: []
    // { productId, productName, category, packSize, price, maxQty, qty, note, rxRequired, rxFile }
};

const cartSlice = createSlice({
    name: "cartSlice",
    initialState,
    reducers: {
        addToCart: (state, action) => {
            const { product, qty, note, rxFile } = action.payload;
            const maxQty = Math.min(product.stock, 10);

            const item = state.cartItems.find(
                (item) => item.productId === product._id
            );

            if (item) {
                item.qty = Math.min(maxQty, item.qty + qty);

                if (note) {
                    item.note = item.note
                        ? item.note + "; " + note
                        : note;
                }

                if (rxFile) {
                    item.rxFile = rxFile;
                }
            } else {
                state.cartItems.push({
                    productId: product._id,
                    productName: product.productName,
                    category: product.category,
                    packSize: product.packSize,
                    price: product.price,
                    maxQty: maxQty,
                    qty: Math.min(maxQty, qty),
                    note: note || "",
                    rxRequired: product.rxRequired,
                    rxFile: rxFile || ""
                });
            }
        },

        updateQty: (state, action) => {
            const item = state.cartItems.find(
                (item) => item.productId === action.payload.productId
            );

            if (item) {
                item.qty = Math.max(
                    1,
                    Math.min(item.maxQty, action.payload.qty)
                );
            }
        },

        updateNote: (state, action) => {
            const item = state.cartItems.find(
                (item) => item.productId === action.payload.productId
            );

            if (item) {
                item.note = action.payload.note;
            }
        },

        removeFromCart: (state, action) => {
            state.cartItems = state.cartItems.filter(
                (item) => item.productId !== action.payload
            );
        },

        clearCart: (state) => {
            state.cartItems = [];
        }
    },

    extraReducers: (builder) => {
        builder.addCase(logout, (state) => {
            state.cartItems = [];
        });
    }
});

export const {
    addToCart,
    updateQty,
    updateNote,
    removeFromCart,
    clearCart
} = cartSlice.actions;

export default cartSlice.reducer;
