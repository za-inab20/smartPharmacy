
import { describe, it, expect ,beforeEach} from "vitest"
import { render, screen } from "@testing-library/react"
import { Provider } from "react-redux"
import { configureStore } from "@reduxjs/toolkit"
import { MemoryRouter } from "react-router-dom"
import Cart from "./Cart.jsx"
import cartReducer from "../features/cartSlice.jsx"

describe("Cart Page Testing", () => {
    beforeEach(() => {
    localStorage.clear()
})

    const renderCart = () => {
        const store = configureStore({
            reducer: {
                cart: cartReducer
            }
        })

        return render(
            <Provider store={store}>
                <MemoryRouter>
                    <Cart />
                </MemoryRouter>
            </Provider>
        )
    }

    it("should display empty cart message", () => {
        renderCart()

        expect(screen.getByText("Your cart is empty")).toBeInTheDocument()
    })

    it("should not display checkout button when cart is empty", () => {
        renderCart()

        expect(
            screen.queryByText("Continue to delivery & payment")
        ).not.toBeInTheDocument()
    })

})
