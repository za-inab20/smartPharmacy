import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        email : { type: String, required: true, unique: true },
        password : { type: String, required: true },
        userName : { type: String, required: true },
        phone : { type: String, default: "" },
        role : { type: String, enum: ["customer", "pharmacist", "driver", "admin"], default: "customer" },
        defaultPoint : { type: String, default: "" }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const userModel = new mongoose.model("UsersTbl", userSchema, "UsersTbl")

export default userModel
