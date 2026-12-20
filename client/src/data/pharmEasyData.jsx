import { FaPills, FaCapsules, FaPrescriptionBottleAlt, FaPumpSoap, FaHeadSideCough, FaThermometerHalf, FaBaby, FaFirstAid } from "react-icons/fa"
import moment from "moment"

export const categories = ["Pain relief", "Vitamins", "Prescription", "Skincare", "Cold & flu", "Devices", "Baby care", "First aid"]

export const categoryIcons = {
    "Pain relief": <FaPills />,
    "Vitamins": <FaCapsules />,
    "Prescription": <FaPrescriptionBottleAlt />,
    "Skincare": <FaPumpSoap />,
    "Cold & flu": <FaHeadSideCough />,
    "Devices": <FaThermometerHalf />,
    "Baby care": <FaBaby />,
    "First aid": <FaFirstAid />
}

export const categoryDetails = {
    "Pain relief": "Paracetamol, ibuprofen and more",
    "Vitamins": "Daily vitamins and supplements",
    "Prescription": "Upload your prescription to order",
    "Skincare": "Cleansers, sunscreen and creams",
    "Cold & flu": "Lozenges, syrups and sprays",
    "Devices": "Thermometers and monitors",
    "Baby care": "Diapers, wipes and feeding",
    "First aid": "Plasters, bandages and antiseptics"
}

export const wilayats = ["Muscat", "Muttrah", "Bawshar", "Seeb", "Al Amerat", "Qurayyat"]

export const timeSlots = ["Within 2 hours", "Morning (8 am - 12 pm)", "Afternoon (12 - 5 pm)", "Evening (5 - 10 pm)"]

export const paymentMethods = [
    { value: "cod", label: "Cash on delivery", hint: "Pay the driver in cash when your order arrives." },
    { value: "card", label: "Card on delivery", hint: "The driver brings a card machine." },
    { value: "online", label: "Online card payment", hint: "Pay now with a debit or credit card." }
]

export const paymentLabels = { cod: "Cash on delivery", card: "Card on delivery", online: "Online card payment" }

export const orderStatuses = ["Pending", "Preparing", "Ready for pickup", "Out for delivery", "Delivered", "Cancelled"]

export const activeStatuses = ["Pending", "Preparing", "Ready for pickup", "Out for delivery"]

// The page each role opens after signing in
export const roleHome = { customer: "/home", pharmacist: "/pharmacist", driver: "/driver", admin: "/admin" }

export const roleLabels = { customer: "Customer", pharmacist: "Pharmacist", driver: "Delivery driver", admin: "Admin" }

// 1.2 -> "1.200 OMR"
export const omr = (amount) => Number(amount || 0).toFixed(3) + " OMR"

// "2026-10-17T..." -> "17 Oct 2026"
export const showDate = (date) => date ? moment(date).format("D MMM YYYY") : ""

// "User 1" -> "U1", "Pharmacist" -> "PH"
export const initials = (name = "") => {
    const words = name.trim().split(" ").filter((word) => word != "")
    if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase()
    return (words[0] || "?").slice(0, 2).toUpperCase()
}

export const stockLabel = (stock) => {
    if (stock == 0) return { text: "Out of stock", className: "text-danger" }
    if (stock < 10) return { text: `Only ${stock} left`, className: "text-warning-emphasis" }
    return { text: "In stock", className: "text-success" }
}

// Products that expire within this many days get an "Expiring soon" warning
export const EXPIRING_SOON_DAYS = 30

// Expired products are hidden from customers; staff still see them with a warning
export const expiryLabel = (expiryDate) => {
    const daysLeft = moment(expiryDate).startOf("day").diff(moment().startOf("day"), "days")
    if (daysLeft <= 0) return { status: "expired", text: "Expired · hidden from shop", className: "text-danger" }
    if (daysLeft <= EXPIRING_SOON_DAYS) return { status: "soon", text: `Expires in ${daysLeft} day${daysLeft == 1 ? "" : "s"}`, className: "text-warning-emphasis" }
    return { status: "ok", text: "", className: "" }
}

export const fullAddress = (order) => {
    const parts = [order.house, order.flat, order.way, order.area, order.wilayat].filter((part) => part)
    return parts.join(", ") + (order.landmark ? ` (${order.landmark})` : "")
}
