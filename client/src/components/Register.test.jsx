
import { describe, it, expect } from "vitest"
import { registerValidationSchema } from "../validations/pharmEasyValidations.jsx"

describe("Register Validation Testing", () => {

    it("Should have registration validation rules", () => {
        expect(registerValidationSchema).toBeDefined()
        expect(registerValidationSchema.fields.userName).toBeDefined()
        expect(registerValidationSchema.fields.email).toBeDefined()
        expect(registerValidationSchema.fields.phone).toBeDefined()
    })

    it("Should have password confirmation validation", () => {
        expect(registerValidationSchema.fields.password).toBeDefined()
        expect(registerValidationSchema.fields.confPassword).toBeDefined()
    })

    it("Should have terms acceptance validation", () => {
        expect(registerValidationSchema.fields.terms).toBeDefined()
    })

})
