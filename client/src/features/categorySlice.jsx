import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const serverURL = "https://smartpharmacy-11.onrender.com";

// Get categories. Staff pass includeHidden: true to also get hidden ones.
export const getCategoriesThunk = createAsyncThunk(
    "categorySlice/getCategoriesThunk",
    async ({ includeHidden = false } = {}, { rejectWithValue }) => {
        try {
            const myResult = await axios.get(serverURL + "/allCategories", {
                params: { includeHidden }
            });
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error !"
            );
        }
    }
);

// Admin: add a category
export const addCategoryThunk = createAsyncThunk(
    "categorySlice/addCategoryThunk",
    async (categoryData, { rejectWithValue }) => {
        try {
            const myResult = await axios.post(
                serverURL + "/addCategory",
                categoryData
            );
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error adding category"
            );
        }
    }
);

// Admin: edit a category
export const editCategoryThunk = createAsyncThunk(
    "categorySlice/editCategoryThunk",
    async ({ categoryId, categoryData }, { rejectWithValue }) => {
        try {
            const myResult = await axios.put(
                serverURL + "/editCategory/" + categoryId,
                categoryData
            );
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error updating category"
            );
        }
    }
);

// Admin: delete a category (only works when it has no products)
export const deleteCategoryThunk = createAsyncThunk(
    "categorySlice/deleteCategoryThunk",
    async ({ categoryId, actorEmail }, { rejectWithValue }) => {
        try {
            const myResult = await axios.delete(
                serverURL + "/deleteCategory/" + categoryId,
                { data: { actorEmail } }
            );
            return myResult.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error deleting category"
            );
        }
    }
);

// Initial State
const initialState = {
    categories: [],
    message: null,
    isLoading: false,
    isError: false
};

const categorySlice = createSlice({
    name: "categorySlice",
    initialState,
    reducers: {},

    extraReducers: (builder) => {
        builder

            // Get categories
            .addCase(getCategoriesThunk.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
            })
            .addCase(getCategoriesThunk.fulfilled, (state, action) => {
                state.isLoading = false;
                state.categories = action.payload.allCategories;
            })
            .addCase(getCategoriesThunk.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Add, edit, delete
            .addCase(addCategoryThunk.fulfilled, (state, action) => {
                state.message = action.payload.message;
            })
            .addCase(editCategoryThunk.fulfilled, (state, action) => {
                state.message = action.payload.message;
            })
            .addCase(deleteCategoryThunk.fulfilled, (state, action) => {
                state.message = action.payload.message;
            });
    }
});

export default categorySlice.reducer;
