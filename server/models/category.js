import mongoose from "mongoose"

// Product categories shown in the shop and in the product form
const categorySchema = new mongoose.Schema(
    {
        categoryName: { type: String, required: true, unique: true },
        description: { type: String, default: "" },
        sortOrder: { type: Number, default: 0 },          // position in the shop (1 = first)
        rxRequired: { type: Boolean, default: false },    // every product in it needs a prescription
        isActive: { type: Boolean, default: true }        // hidden categories don't show in the shop
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const categoryModel = new mongoose.model("CategoriesTbl", categorySchema, "CategoriesTbl")

export default categoryModel
