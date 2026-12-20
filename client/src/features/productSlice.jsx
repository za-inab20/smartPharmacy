
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const serverURL = "https://smartpharmacy-11.onrender.com";

// Get all products
export const getProductsThunk = createAsyncThunk(
    "productSlice/getProductsThunk",
    async ({ search = "", category = "All", includeExpired = false } = {}, { rejectWithValue }) => {
        try {
            const myResult = await axios.get(serverURL + "/allProducts", {
                params: { search, category, includeExpired }
            });

            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Load one product
export const loadProductThunk = createAsyncThunk(
    "productSlice/loadProductThunk",
    async (productId, { rejectWithValue }) => {
        try {
            const myResult = await axios.get(
                serverURL + "/loadProduct/" + productId
            );

            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Add product
export const addProductThunk = createAsyncThunk(
    "productSlice/addProductThunk",
    async (productData, { rejectWithValue }) => {
        try {
            const myResult = await axios.post(
                serverURL + "/addProduct",
                productData
            );

            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Edit product
export const editProductThunk = createAsyncThunk(
    "productSlice/editProductThunk",
    async ({ productId, productData }, { rejectWithValue }) => {
        try {
            const myResult = await axios.put(
                serverURL + "/editProduct/" + productId,
                productData
            );

            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Update stock
export const updateStockThunk = createAsyncThunk(
    "productSlice/updateStockThunk",
    async ({ productId, stock, actorEmail }, { rejectWithValue }) => {
        try {
            const myResult = await axios.put(
                serverURL + "/updateStock/" + productId,
                { stock, actorEmail }
            );

            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Delete product
export const deleteProductThunk = createAsyncThunk(
    "productSlice/deleteProductThunk",
    async ({ productId, actorEmail }, { rejectWithValue }) => {
        try {
            const myResult = await axios.delete(
                serverURL + "/deleteProduct/" + productId,
                { data: { actorEmail } }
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
    products: [],
    product: null,

    search: "",
    category: "All",

    message: null,

    isLoading: false,
    isError: false,
    isSuccess: false
};

const productSlice = createSlice({
    name: "productSlice",
    initialState,

    reducers: {
        setSearch: (state, action) => {
            state.search = action.payload;
        },

        setCategory: (state, action) => {
            state.category = action.payload;
        }
    },

    extraReducers: (builder) => {
        builder

            // Get all products
            .addCase(getProductsThunk.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.message = null;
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

            // Load one product
            .addCase(loadProductThunk.pending, (state) => {
                state.isLoading = true;
                state.product = null;
                state.isError = false;
                state.message = null;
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

            // Add product
            .addCase(addProductThunk.fulfilled, (state, action) => {
                state.message = action.payload.message;
            })

            // Edit product
            .addCase(editProductThunk.fulfilled, (state, action) => {
                state.message = action.payload.message;
            })

            // Update stock
            .addCase(updateStockThunk.fulfilled, (state, action) => {
                state.message = action.payload.message;
            })

            // Delete product
            .addCase(deleteProductThunk.fulfilled, (state, action) => {
                state.message = action.payload.message;
            });
    }
});

export const { setSearch, setCategory } = productSlice.actions;

export default productSlice.reducer;
