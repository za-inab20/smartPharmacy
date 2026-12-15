
import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import Register from "./Register"
import { registerValidationSchema } from "../validations/pharmEasyValidations.jsx"

vi.mock("react-redux", () => ({
    useDispatch: () => vi.fn(),
    useSelector: (selector) => selector({
        user: {
            isLoading: false,
            isError: false,
            message: ""
        }
    })
}))

const validData = {
    userName: "Zainab Al Hashmi",
    email: "zainab@example.com",
    phone: "91234567",
    password: "123456",
    confPassword: "123456",
    terms: true
}

describe("Register Page Testing", () => {

    it("Should display the account creation heading", () => {
        render(<MemoryRouter><Register /></MemoryRouter>)

        expect(screen.getByText("Create your account")).toBeInTheDocument()
    })

    it("Should display all registration fields", () => {
        render(<MemoryRouter><Register /></MemoryRouter>)

        expect(document.querySelector('input[name="userName"]')).toBeInTheDocument()
        expect(document.querySelector('input[name="email"]')).toBeInTheDocument()
        expect(document.querySelector('input[name="phone"]')).toBeInTheDocument()
        expect(document.querySelector('input[name="password"]')).toBeInTheDocument()
        expect(document.querySelector('input[name="confPassword"]')).toBeInTheDocument()
    })

    it("Should display the terms checkbox", () => {
        render(<MemoryRouter><Register /></MemoryRouter>)

        expect(document.querySelector('input[name="terms"]')).toBeInTheDocument()
    })

    it("Should display the Sign in link", () => {
        render(<MemoryRouter><Register /></MemoryRouter>)

        expect(screen.getByRole("link", { name: "Sign in" }))
            .toHaveAttribute("href", "/login")
    })
})

describe("Register Validation Testing", () => {

    it("Should accept valid registration data", async () => {
        await expect(
            registerValidationSchema.isValid(validData)
        ).resolves.toBe(true)
    })

    it("Should reject an invalid email", async () => {
        const data = { ...validData, email: "invalid-email" }

        await expect(
            registerValidationSchema.isValid(data)
        ).resolves.toBe(false)
    })

    it("Should reject an invalid Omani phone number", async () => {
        const data = { ...validData, phone: "12345" }

        await expect(
            registerValidationSchema.isValid(data)
        ).resolves.toBe(false)
    })

    it("Should reject a password shorter than 6 characters", async () => {
        const data = { ...validData, password: "12345" }

        await expect(
            registerValidationSchema.isValid(data)
        ).resolves.toBe(false)
    })

    it("Should reject mismatched passwords", async () => {
        const data = { ...validData, confPassword: "654321" }

        await expect(
            registerValidationSchema.isValid(data)
        ).resolves.toBe(false)
    })

    it("Should reject registration without accepting terms", async () => {
        const data = { ...validData, terms: false }

        await expect(
            registerValidationSchema.isValid(data)
        ).resolves.toBe(false)
    })

    it("Should reject a name shorter than 3 characters", async () => {
        const data = { ...validData, userName: "Al" }

        await expect(
            registerValidationSchema.isValid(data)
        ).resolves.toBe(false)
    })

    it("Should display validation errors when submitting an empty form", async () => {
        render(<MemoryRouter><Register /></MemoryRouter>)

        fireEvent.click(
            screen.getByRole("button", { name: /Create account/i })
        )

        expect(await screen.findByText("Full name is required"))
            .toBeInTheDocument()
    })
})
