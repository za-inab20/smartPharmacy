import mongoose from "mongoose";

// Customers only. Anyone who signs up on the website is saved here.
const customerSchema = new mongoose.Schema(
    {
        email : { type: String, required: true, unique: true },
        password : { type: String, required: true },
        userName : { type: String, required: true },
        phone : { type: String, default: "" },
        // The customer's saved delivery pin (empty until they save one)
        defaultLocation : {
            lat : { type: Number },
            lng : { type: Number }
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

const customerModel = new mongoose.model("CustomersTbl", customerSchema, "CustomersTbl")

export default customerModel
