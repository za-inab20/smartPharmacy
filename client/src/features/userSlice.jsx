import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const serverURL = import.meta.env.VITE_API_URL || "http://localhost:3000"
export const loginThunk = createAsyncThunk("userSlice/loginThunk", async (userData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(serverURL + "/userLogin", userData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Invalid Credentials")
    }
})


export const registerThunk = createAsyncThunk("userSlice/registerThunk", async (userData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(serverURL + "/addUser", userData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Registration Error")
    }
})


export const updateUserThunk = createAsyncThunk("userSlice/updateUserThunk", async ({ email, userData }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(serverURL + "/updateUser/" + email, userData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})


export const changePasswordThunk = createAsyncThunk("userSlice/changePasswordThunk", async ({ email, passwordData }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(serverURL + "/changePassword/" + email, passwordData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})


export const defaultPointThunk = createAsyncThunk("userSlice/defaultPointThunk", async ({ email, defaultPoint }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(serverURL + "/defaultPoint/" + email, { defaultPoint });
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})


export const deleteUserThunk = createAsyncThunk("userSlice/deleteUserThunk", async (email, { rejectWithValue }) => {
    try {
        const myResult = await axios.delete(serverURL + "/deleteUser/" + email);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})


// Keeps the signed-in user after the page is refreshed.
// "Remember me" saves it in localStorage (kept after closing the browser), otherwise in sessionStorage.
const savedUser = JSON.parse(localStorage.getItem("currentUser") || sessionStorage.getItem("currentUser") || "{}")

const saveUser = (user) => {
    if (localStorage.getItem("currentUser")) {
        localStorage.setItem("currentUser", JSON.stringify(user))
    } else {
        sessionStorage.setItem("currentUser", JSON.stringify(user))
    }
}

const removeUser = () => {
    localStorage.removeItem("currentUser")
    sessionStorage.removeItem("currentUser")
}

const initialState = {
    currentUser: savedUser, // current user details from the collection
    message: null, // message or server response message if any
    isLoading: false,
    isError: false,
    isSuccess: false
}

const userSlice = createSlice(
    {
        name: "userSlice",
        initialState,
        reducers: {
            logout: (state) => {
                removeUser()
                state.currentUser = {}
                state.message = null
                state.isLoading = false
                state.isError = false
                state.isSuccess = false
            },
            resetStatus: (state) => {
                state.message = null
                state.isLoading = false
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                // for Login
                builder
                    .addCase(loginThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                        state.message = null;
                    })
                    .addCase(loginThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.currentUser = action.payload.currentUser;
                        state.message = action.payload.message;
                        removeUser()
                        if (action.meta.arg.remember) {
                            localStorage.setItem("currentUser", JSON.stringify(action.payload.currentUser))
                        } else {
                            sessionStorage.setItem("currentUser", JSON.stringify(action.payload.currentUser))
                        }
                    })
                    .addCase(loginThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // for Register
                    .addCase(registerThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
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
                        state.message = action.payload;
                    })

                    // for Profile and Default delivery point (both send back the updated user)
                    .addCase(updateUserThunk.fulfilled, (state, action) => {
                        state.currentUser = action.payload.currentUser;
                        saveUser(action.payload.currentUser)
                    })
                    .addCase(defaultPointThunk.fulfilled, (state, action) => {
                        state.currentUser = action.payload.currentUser;
                        saveUser(action.payload.currentUser)
                    })

                    // for Delete account
                    .addCase(deleteUserThunk.fulfilled, (state, action) => {
                        removeUser()
                        state.currentUser = {}
                    })
            }
    }
)

export const { logout, resetStatus } = userSlice.actions
export default userSlice.reducer
