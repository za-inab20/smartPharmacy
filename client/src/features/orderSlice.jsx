import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"
const serverURL = import.meta.env.VITE_API_URL || "http://localhost:3000"

export const getPointsThunk = createAsyncThunk("orderSlice/getPointsThunk", async (_, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/deliveryPoints")
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

// { pointName } or { lat, lng }
export const deliveryFeeThunk = createAsyncThunk("orderSlice/deliveryFeeThunk", async (locationData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(serverURL + "/deliveryFee", locationData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const addOrderThunk = createAsyncThunk("orderSlice/addOrderThunk", async (orderData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(serverURL + "/addOrder", orderData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const getOrdersThunk = createAsyncThunk("orderSlice/getOrdersThunk", async (email, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/getOrders/" + email)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const allOrdersThunk = createAsyncThunk("orderSlice/allOrdersThunk", async (email, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/allOrders/" + email)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const cancelOrderThunk = createAsyncThunk("orderSlice/cancelOrderThunk", async ({ orderId, email }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(serverURL + "/cancelOrder/" + orderId, { email })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const updateStatusThunk = createAsyncThunk("orderSlice/updateStatusThunk", async ({ orderId, status, actorEmail }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(serverURL + "/updateOrderStatus/" + orderId, { status, actorEmail })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const adminStatsThunk = createAsyncThunk("orderSlice/adminStatsThunk", async (email, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/adminStats/" + email)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const allCustomersThunk = createAsyncThunk("orderSlice/allCustomersThunk", async (email, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/allCustomers/" + email)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})


const initialState = {
    points: [], // delivery points with distance and fee
    quote: null, // { pointName, lat, lng, distanceKm, deliveryFee } for the chosen point
    quoteError: null,

    ordersByUser: [], // the customer's own orders
    allOrders: [], // orders for the pharmacist, driver or admin (with userData)
    lastOrder: null, // the order just placed, for the confirmation page

    stats: null, // admin dashboard numbers
    customers: [], // admin customers tab

    message: null, // message or server response message if any
    isLoading: false,
    isError: false,
    isSuccess: false
}

const orderSlice = createSlice(
    {
        name: "orderSlice",
        initialState,
        reducers: {
            clearQuote: (state) => {
                state.quote = null
                state.quoteError = null
            }
        },
        extraReducers:
            (builder) => {
                builder

                    // delivery points
                    .addCase(getPointsThunk.fulfilled, (state, action) => {
                        state.points = action.payload.allPoints
                    })


                    // delivery fee
                    .addCase(deliveryFeeThunk.pending, (state, action) => {
                        state.quoteError = null
                    })
                    .addCase(deliveryFeeThunk.fulfilled, (state, action) => {
                        state.quote = action.payload
                    })
                    .addCase(deliveryFeeThunk.rejected, (state, action) => {
                        state.quote = null
                        state.quoteError = action.payload
                    })


                    // place order
                    .addCase(addOrderThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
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


                    // orders by user
                    .addCase(getOrdersThunk.pending, (state, action) => {
                        state.isLoading = true;
                    })
                    .addCase(getOrdersThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.ordersByUser = action.payload.userOrders;
                    })
                    .addCase(getOrdersThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                    })


                    // orders for staff
                    .addCase(allOrdersThunk.pending, (state, action) => {
                        state.isLoading = true;
                    })
                    .addCase(allOrdersThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.allOrders = action.payload.allOrders;
                    })
                    .addCase(allOrdersThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                    })


                    // admin
                    .addCase(adminStatsThunk.fulfilled, (state, action) => {
                        state.stats = action.payload.stats;
                    })
                    .addCase(allCustomersThunk.fulfilled, (state, action) => {
                        state.customers = action.payload.allCustomers;
                    })
            }
    }
)

export const { clearQuote } = orderSlice.actions
export default orderSlice.reducer
