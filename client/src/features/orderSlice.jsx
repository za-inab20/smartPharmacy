
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const serverURL = "https://smartpharmacy-11.onrender.com";

// Get delivery points
export const getPointsThunk = createAsyncThunk(
    "orderSlice/getPointsThunk",
    async (_, { rejectWithValue }) => {
        try {
            const myResult = await axios.get(serverURL + "/deliveryPoints");
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Calculate delivery fee
export const deliveryFeeThunk = createAsyncThunk(
    "orderSlice/deliveryFeeThunk",
    async (locationData, { rejectWithValue }) => {
        try {
            const myResult = await axios.post(
                serverURL + "/deliveryFee",
                locationData
            );
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Add new order
export const addOrderThunk = createAsyncThunk(
    "orderSlice/addOrderThunk",
    async (orderData, { rejectWithValue }) => {
        try {
            const myResult = await axios.post(
                serverURL + "/addOrder",
                orderData
            );
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Get customer's orders
export const getOrdersThunk = createAsyncThunk(
    "orderSlice/getOrdersThunk",
    async (email, { rejectWithValue }) => {
        try {
            const myResult = await axios.get(
                serverURL + "/getOrders/" + email
            );
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Get all orders for staff
export const allOrdersThunk = createAsyncThunk(
    "orderSlice/allOrdersThunk",
    async (email, { rejectWithValue }) => {
        try {
            const myResult = await axios.get(
                serverURL + "/allOrders/" + email
            );
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Cancel order
export const cancelOrderThunk = createAsyncThunk(
    "orderSlice/cancelOrderThunk",
    async ({ orderId, email }, { rejectWithValue }) => {
        try {
            const myResult = await axios.put(
                serverURL + "/cancelOrder/" + orderId,
                { email }
            );
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Update order status
export const updateStatusThunk = createAsyncThunk(
    "orderSlice/updateStatusThunk",
    async ({ orderId, status, actorEmail }, { rejectWithValue }) => {
        try {
            const myResult = await axios.put(
                serverURL + "/updateOrderStatus/" + orderId,
                { status, actorEmail }
            );
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Get admin statistics
export const adminStatsThunk = createAsyncThunk(
    "orderSlice/adminStatsThunk",
    async (email, { rejectWithValue }) => {
        try {
            const myResult = await axios.get(
                serverURL + "/adminStats/" + email
            );
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Get all customers
export const allCustomersThunk = createAsyncThunk(
    "orderSlice/allCustomersThunk",
    async (email, { rejectWithValue }) => {
        try {
            const myResult = await axios.get(
                serverURL + "/allCustomers/" + email
            );
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Initial State
const initialState = {
    points: [],
    quote: null,
    quoteError: null,

    ordersByUser: [],
    allOrders: [],
    lastOrder: null,

    stats: null,
    customers: [],

    message: null,
    isLoading: false,
    isError: false,
    isSuccess: false
};

const orderSlice = createSlice({
    name: "orderSlice",
    initialState,

    reducers: {
        clearQuote: (state) => {
            state.quote = null;
            state.quoteError = null;
        }
    },

    extraReducers: (builder) => {
        builder

            // Delivery points
            .addCase(getPointsThunk.fulfilled, (state, action) => {
                state.points = action.payload.allPoints;
            })

            // Delivery fee
            .addCase(deliveryFeeThunk.pending, (state) => {
                state.quoteError = null;
            })
            .addCase(deliveryFeeThunk.fulfilled, (state, action) => {
                state.quote = action.payload;
            })
            .addCase(deliveryFeeThunk.rejected, (state, action) => {
                state.quote = null;
                state.quoteError = action.payload;
            })

            // Add order
            .addCase(addOrderThunk.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.isSuccess = false;
                state.message = null;
            })
            .addCase(addOrderThunk.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.lastOrder = action.payload.newOrder;
                state.message = action.payload.message;
            })
            .addCase(addOrderThunk.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Customer orders
            .addCase(getOrdersThunk.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
            })
            .addCase(getOrdersThunk.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.ordersByUser = action.payload.userOrders;
            })
            .addCase(getOrdersThunk.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Staff orders
            .addCase(allOrdersThunk.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
            })
            .addCase(allOrdersThunk.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.allOrders = action.payload.allOrders;
            })
            .addCase(allOrdersThunk.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Admin statistics
            .addCase(adminStatsThunk.fulfilled, (state, action) => {
                state.stats = action.payload.stats;
            })

            // Admin customers
            .addCase(allCustomersThunk.fulfilled, (state, action) => {
                state.customers = action.payload.allCustomers;
            });
    }
});

export const { clearQuote } = orderSlice.actions;

export default orderSlice.reducer;
