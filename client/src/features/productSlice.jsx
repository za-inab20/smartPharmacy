import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"

const serverURL = import.meta.env.VITE_API_URL || "http://localhost:3000"
export const getProductsThunk = createAsyncThunk("productSlice/getProductsThunk", async ({ search = "", category = "All" } = {}, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/allProducts", { params: { search, category } })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const loadProductThunk = createAsyncThunk("productSlice/loadProductThunk", async (productId, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(serverURL + "/loadProduct/" + productId)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const addProductThunk = createAsyncThunk("productSlice/addProductThunk", async (productData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(serverURL + "/addProduct", productData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const editProductThunk = createAsyncThunk("productSlice/editProductThunk", async ({ productId, productData }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(serverURL + "/editProduct/" + productId, productData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const updateStockThunk = createAsyncThunk("productSlice/updateStockThunk", async ({ productId, stock, actorEmail }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(serverURL + "/updateStock/" + productId, { stock, actorEmail })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const deleteProductThunk = createAsyncThunk("productSlice/deleteProductThunk", async ({ productId, actorEmail }, { rejectWithValue }) => {
    try {
        const myResult = await axios.delete(serverURL + "/deleteProduct/" + productId, { data: { actorEmail } })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})


const initialState = {
    products: [], // details from products collection
    product: null, // the product open on the product details page
    search: "", // text typed in the header search box
    category: "All", // category chip selected on the shop page
    message: null, // message or server response message if any
    isLoading: false,
    isError: false,
    isSuccess: false
}

const productSlice = createSlice(
    {
        name: "productSlice",
        initialState,
        reducers: {
            setSearch: (state, action) => {
                state.search = action.payload
            },
            setCategory: (state, action) => {
                state.category = action.payload
            }
        },
        extraReducers:
            (builder) => {
                builder

                    // all products
                    .addCase(getProductsThunk.pending, (state, action) => {
                        state.isLoading = true;
                    })
                    .addCase(getProductsThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.isError = false;
                        state.products = action.payload.allProducts;
                    })
                    .addCase(getProductsThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })


                    // load one product
                    .addCase(loadProductThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.product = null;
                        state.isError = false;
                    })
                    .addCase(loadProductThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.product = action.payload.product;
                    })
                    .addCase(loadProductThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })


                    // add, edit, stock and delete only send back a message
                    .addCase(addProductThunk.fulfilled, (state, action) => {
                        state.message = action.payload.message;
                    })
                    .addCase(editProductThunk.fulfilled, (state, action) => {
                        state.message = action.payload.message;
                    })
                    .addCase(updateStockThunk.fulfilled, (state, action) => {
                        state.message = action.payload.message;
                    })
                    .addCase(deleteProductThunk.fulfilled, (state, action) => {
                        state.message = action.payload.message;
                    })
            }
    }
)

export const { setSearch, setCategory } = productSlice.actions
export default productSlice.reducer
