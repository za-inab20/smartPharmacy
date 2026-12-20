
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Provider } from "react-redux"
import { configureStore } from "@reduxjs/toolkit"
import { MemoryRouter } from "react-router-dom"

import Settings from "./Settings.jsx"
import userReducer from "../features/userSlice.jsx"
import orderReducer from "../features/orderSlice.jsx"

const renderSettings = () => {
    const store = configureStore({
        reducer: {
            user: userReducer,
            order: orderReducer
        },
        preloadedState: {
            user: {
                currentUser: {
                    _id: "demo-2",
                    userName: "Demo Pharmacist",
                    email: "pharmacist@pharmeasy.om",
                    phone: "91234567",
                    role: "pharmacist",
                    defaultLocation: null
                },
                message: null,
                isLoading: false,
                isError: false,
                isSuccess: false
            }
        }
    })

    return render(
        <Provider store={store}>
            <MemoryRouter>
                <Settings />
            </MemoryRouter>
        </Provider>
    )
}

describe("Settings Page Testing", () => {

    it("should display user information and email", () => {
        renderSettings()

        expect(screen.getByDisplayValue("Demo Pharmacist")).toBeInTheDocument()
        expect(screen.getByDisplayValue("91234567")).toBeInTheDocument()
        expect(screen.getByDisplayValue("pharmacist@pharmeasy.om")).toBeInTheDocument()
    })

   it("should display current and new password fields", () => {
    renderSettings()

    const passwordInputs = document.querySelectorAll('input[type="password"]')

    expect(passwordInputs.length).toBe(2)
    expect(passwordInputs[0]).toBeInTheDocument()
    expect(passwordInputs[1]).toBeInTheDocument()
})
})
