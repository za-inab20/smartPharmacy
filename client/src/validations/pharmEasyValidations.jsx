import * as yup from "yup"

const omanPhone = /^(\+?968\s?)?\d{4}\s?\d{4}$/

// Today's date as YYYY-MM-DD (daysFromToday moves it forward)
export const dateValue = (daysFromToday = 0) => {
    const date = new Date()
    date.setDate(date.getDate() + daysFromToday)
    const offset = date.getTimezoneOffset() * 60000
    return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export const loginValidationSchema = yup.object({
    email: yup.string()
        .email("Enter a valid email address")
        .required("Email is required"),

    password: yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required")
})


export const registerValidationSchema = yup.object({
    userName: yup.string()
        .trim()
        .min(3, "Enter your full name")
        .required("Full name is required"),

    email: yup.string()
        .email("Enter a valid email address")
        .required("Email is required"),

    phone: yup.string()
        .matches(omanPhone, "Enter an 8-digit Omani mobile number")
        .required("Mobile number is required"),

    password: yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),

    confPassword: yup.string()
        .oneOf([yup.ref("password")], "Passwords do not match")
        .required("Confirm Password is required"),

    terms: yup.boolean()
        .oneOf([true], "Please accept the terms of use to continue")
})


export const employeeValidationSchema = yup.object({
    userName: yup.string()
        .trim()
        .min(3, "Enter the full name")
        .required("Full name is required"),

    email: yup.string()
        .email("Enter a valid email address")
        .required("Email is required"),

    phone: yup.string()
        .matches(omanPhone, "Enter an 8-digit Omani mobile number")
        .required("Mobile number is required"),

    role: yup.string()
        .oneOf(["pharmacist", "driver", "admin"], "Choose a role")
        .required("Role is required"),

    password: yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required")
})


export const categoryValidationSchema = yup.object({
    categoryName: yup.string()
        .trim()
        .min(3, "At least 3 letters")
        .max(30, "Keep it under 30 characters")
        .required("Category name is required"),

    description: yup.string()
        .max(80, "Keep the description under 80 characters"),

    sortOrder: yup.number()
        .typeError("Position must be a number")
        .integer("Position must be a whole number")
        .min(1, "Position starts at 1")
        .required("Position is required")
})


export const productValidationSchema = yup.object({
    productName: yup.string()
        .trim()
        .required("Product name is required"),

    packSize: yup.string()
        .trim()
        .required("Pack size is required, e.g. 24 tablets"),

    category: yup.string()
        .required("Choose a category"),

    price: yup.number()
        .typeError("Price must be a number")
        .moreThan(0, "Price must be more than 0.000 OMR")
        .required("Price is required"),

    stock: yup.number()
        .typeError("Stock must be a number")
        .integer("Stock must be a whole number")
        .min(0, "Stock cannot be negative")
        .required("Stock is required"),

    expiryDate: yup.string()
        .required("Expiry date is required")
        .test("future", "Expiry date must be in the future", (value) => !value || value > dateValue()),

    description: yup.string()
        .max(500, "Keep the description under 500 characters"),

    howToUse: yup.string()
        .max(300, "Keep \"How to use\" under 300 characters")
})


export const addToCartValidationSchema = (rxRequired) => yup.object({
    note: yup.string()
        .max(200, "Keep the note under 200 characters"),

    rxFile: rxRequired
        ? yup.string().required("Upload your prescription before adding this item")
        : yup.string()
})


export const paymentValidationSchema = yup.object({
    lat: yup.number()
        .nullable()
        .required("Drop a pin on the map to choose where to deliver"),

    wilayat: yup.string()
        .required("Choose your wilayat"),

    area: yup.string()
        .trim()
        .required("Area / neighbourhood is required"),

    house: yup.string()
        .trim()
        .required("House / building number is required"),

    phone: yup.string()
        .matches(omanPhone, "Enter an 8-digit mobile number")
        .required("Mobile for the driver is required"),

    deliveryDate: yup.string()
        .required("Delivery date is required")
        .test("range", "Choose a date between today and 7 days from now",
            (value) => !!value && value >= dateValue() && value <= dateValue(7)),

    timeSlot: yup.string()
        .test("today", "\"Within 2 hours\" is only available for today", function (value) {
            return value != "Within 2 hours" || this.parent.deliveryDate == dateValue()
        }),

    deliveryNote: yup.string()
        .max(200, "Keep the note under 200 characters"),

    paymentMethod: yup.string()
        .required("Choose a payment method"),

    // card details are only checked for online payment (prototype only, never sent to the server)
    cardName: yup.string().when("paymentMethod", {
        is: "online",
        then: (schema) => schema.required("Name on card is required")
    }),

    cardNumber: yup.string().when("paymentMethod", {
        is: "online",
        then: (schema) => schema.matches(/^(\d{4}\s?){4}$/, "Card number must be 16 digits").required("Card number is required")
    }),

    cardExpiry: yup.string().when("paymentMethod", {
        is: "online",
        then: (schema) => schema.matches(/^(0[1-9]|1[0-2])\/\d{2}$/, "Use MM/YY").required("Expiry is required")
    }),

    cardCvv: yup.string().when("paymentMethod", {
        is: "online",
        then: (schema) => schema.matches(/^\d{3}$/, "CVV must be 3 digits").required("CVV is required")
    })
})


export const profileValidationSchema = yup.object({
    userName: yup.string()
        .trim()
        .min(3, "Enter your full name")
        .required("Full name is required"),

    phone: yup.string()
        .matches(omanPhone, "Enter an 8-digit Omani mobile number")
})


export const passwordValidationSchema = yup.object({
    currentPassword: yup.string()
        .required("Current password is required"),

    newPassword: yup.string()
        .min(6, "New password must be at least 6 characters")
        .required("New password is required")
})
