import mongoose from "mongoose"

const orderItemSchema = new mongoose.Schema(
    {
        productId: { type: String, required: true },
        productName: { type: String, required: true },
        category: { type: String, default: "" },
        packSize: { type: String, default: "" },
        price: { type: Number, required: true },
        qty: { type: Number, required: true, min: 1 },
        note: { type: String, default: "" },
        rxRequired: { type: Boolean, default: false },
        rxFile: { type: String, default: "" }
    },
    {
        _id: false
    }
)

const orderSchema = new mongoose.Schema(
    {
        orderNo: { type: String, required: true, unique: true },
        email: { type: String, required: true },
        items: { type: [orderItemSchema], default: [] },
        pointName: { type: String, required: true },
        lat: { type: Number },
        lng: { type: Number },
        wilayat: { type: String, required: true },
        area: { type: String, required: true },
        way: { type: String, default: "" },
        house: { type: String, required: true },
        flat: { type: String, default: "" },
        landmark: { type: String, default: "" },
        phone: { type: String, required: true },
        deliveryDate: { type: Date, required: true },
        timeSlot: { type: String, required: true },
        deliveryNote: { type: String, default: "" },
        distanceKm: { type: Number, required: true },
        deliveryFee: { type: Number, required: true },
        subtotal: { type: Number, required: true },
        total: { type: Number, required: true },
        paymentMethod: { type: String, enum: ["cod", "card", "online"], required: true },
        isPaid: { type: Boolean, default: false },
        rxRequired: { type: Boolean, default: false },
        status: {
            type: String,
            enum: ["Pending", "Preparing", "Ready for pickup", "Out for delivery", "Delivered", "Cancelled"],
            default: "Pending"
        }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const orderModel = new mongoose.model("OrdersTbl", orderSchema, "OrdersTbl")

export default orderModel
