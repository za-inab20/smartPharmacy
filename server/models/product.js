import mongoose from "mongoose"

const productSchema = new mongoose.Schema(
    {
        productName: { type: String, required: true },
        packSize: { type: String, required: true },
        category: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
        stock: { type: Number, required: true, min: 0 },
        expiryDate: { type: Date, required: true },
        description: { type: String, default: "" },
        howToUse: { type: String, default: "" },
        rxRequired: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const productModel = new mongoose.model("ProductsTbl", productSchema, "ProductsTbl")

export default productModel
