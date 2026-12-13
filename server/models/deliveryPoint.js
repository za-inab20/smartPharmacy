import mongoose from "mongoose"

const deliveryPointSchema = new mongoose.Schema(
    {
        pointName: { type: String, required: true },
        wilayat: { type: String, required: true },
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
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

const deliveryPointModel = new mongoose.model("DeliveryPointsTbl", deliveryPointSchema, "DeliveryPointsTbl")

export default deliveryPointModel
