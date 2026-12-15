
import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { Provider } from "react-redux"
import { configureStore } from "@reduxjs/toolkit"
import { MemoryRouter } from "react-router-dom"
import LoginForm from "./LoginForm"

vi.mock("react-redux", async () => {
    const actual = await vi.importActual("react-redux")
    return {
        ...actual,
        useDispatch: () => vi.fn(),
        useSelector: (selector) => selector({
            user: {
                isLoading: false,
                isError: false,
                message: ""
            }
        })
    }
})

const store = configureStore({
    reducer: {
        user: (state = {}) => state
    }
})

const renderLogin = (showDemo = false) => {
    return render(
        <Provider store={store}>
            <MemoryRouter>
                <LoginForm showDemo={showDemo} />
            </MemoryRouter>
        </Provider>
    )
}

describe("LoginForm Testing", () => {

    it("Should display email and password fields", () => {
        renderLogin()

        expect(document.querySelector('input[name="email"]')).toBeInTheDocument()
        expect(document.querySelector('input[name="password"]')).toBeInTheDocument()
    })

    it("Should display Remember me checkbox", () => {
        renderLogin()

        expect(document.querySelector('input[name="remember"]')).toBeInTheDocument()
    })

    it("Should display Create an account link", () => {
        renderLogin()

        expect(screen.getByText("Create an account")).toBeInTheDocument()
    })

    it("Should display demo accounts when showDemo is true", () => {
        renderLogin(true)

        expect(screen.getByText(/Demo accounts/)).toBeInTheDocument()
    })

    it("Should display validation errors when submitting empty form", async () => {
        renderLogin()

        fireEvent.click(screen.getByRole("button", { name: /Sign in/i }))

        expect(await screen.findByText(/email/i)).toBeInTheDocument()
    })

})
