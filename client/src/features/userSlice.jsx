
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const serverURL = "https://smartpharmacy-11.onrender.com";

// Login
export const loginThunk = createAsyncThunk(
    "userSlice/loginThunk",
    async (userData, { rejectWithValue }) => {
        try {
            const result = await axios.post(
                serverURL + "/userLogin",
                userData
            );
            return result.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Invalid Credentials"
            );
        }
    }
);

// Register
export const registerThunk = createAsyncThunk(
    "userSlice/registerThunk",
    async (userData, { rejectWithValue }) => {
        try {
            const result = await axios.post(
                serverURL + "/addUser",
                userData
            );
            return result.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Registration Error"
            );
        }
    }
);

// Admin: add a pharmacist, driver or admin (does not sign the admin out)
export const addEmployeeThunk = createAsyncThunk(
    "userSlice/addEmployeeThunk",
    async (employeeData, { rejectWithValue }) => {
        try {
            const result = await axios.post(
                serverURL + "/addEmployee",
                employeeData
            );
            return result.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error adding employee"
            );
        }
    }
);

// Update Profile
export const updateUserThunk = createAsyncThunk(
    "userSlice/updateUserThunk",
    async ({ email, userData }, { rejectWithValue }) => {
        try {
            const result = await axios.put(
                serverURL + "/updateUser/" + encodeURIComponent(email),
                userData
            );
            return result.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error updating profile"
            );
        }
    }
);

// Change Password
export const changePasswordThunk = createAsyncThunk(
    "userSlice/changePasswordThunk",
    async ({ email, passwordData }, { rejectWithValue }) => {
        try {
            const result = await axios.put(
                serverURL + "/changePassword/" + encodeURIComponent(email),
                passwordData
            );
            return result.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error changing password"
            );
        }
    }
);

// Saved delivery location (a map pin). Send lat / lng as null to remove it.
export const defaultLocationThunk = createAsyncThunk(
    "userSlice/defaultLocationThunk",
    async ({ email, lat, lng }, { rejectWithValue }) => {
        try {
            const result = await axios.put(
                serverURL + "/defaultLocation/" + encodeURIComponent(email),
                { lat, lng }
            );
            return result.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error saving delivery location"
            );
        }
    }
);

// Delete Account
export const deleteUserThunk = createAsyncThunk(
    "userSlice/deleteUserThunk",
    async (email, { rejectWithValue }) => {
        try {
            const result = await axios.delete(
                serverURL + "/deleteUser/" + encodeURIComponent(email)
            );
            return result.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Error deleting account"
            );
        }
    }
);

// Initial State
const initialState = {
    currentUser: {},
    message: null,
    isLoading: false,
    isError: false,
    isSuccess: false
};

// User Slice
const userSlice = createSlice({
    name: "userSlice",
    initialState,

    reducers: {
        logout: (state) => {
            state.currentUser = {};
            state.message = null;
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
        },

        resetStatus: (state) => {
            state.message = null;
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
        }
    },

    extraReducers: (builder) => {
        builder

            // Login
            .addCase(loginThunk.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.isSuccess = false;
                state.message = null;
            })
            .addCase(loginThunk.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.currentUser = action.payload.currentUser;
                state.message = action.payload.message;
            })
            .addCase(loginThunk.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload;
            })

            // Register
            .addCase(registerThunk.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.isSuccess = false;
                state.message = null;
            })
            .addCase(registerThunk.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.message = action.payload.message;
            })
            .addCase(registerThunk.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isSuccess = false;
                state.message = action.payload;
            })

            // Update Profile
            .addCase(updateUserThunk.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.message = null;
            })
            .addCase(updateUserThunk.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.currentUser = action.payload.currentUser;
                state.message = action.payload.message;
            })
            .addCase(updateUserThunk.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Change Password
            .addCase(changePasswordThunk.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.message = null;
            })
            .addCase(changePasswordThunk.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.message = action.payload.message;
            })
            .addCase(changePasswordThunk.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Saved delivery location
            .addCase(defaultLocationThunk.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.message = null;
            })
            .addCase(defaultLocationThunk.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.currentUser = action.payload.currentUser;
                state.message = action.payload.message;
            })
            .addCase(defaultLocationThunk.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Delete Account
            .addCase(deleteUserThunk.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.message = null;
            })
            .addCase(deleteUserThunk.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.currentUser = {};
                state.message = action.payload.message;
            })
            .addCase(deleteUserThunk.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    }
});

export const { logout, resetStatus } = userSlice.actions;

export default userSlice.reducer;
