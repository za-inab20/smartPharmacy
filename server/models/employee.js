import mongoose from "mongoose";

// Staff only: pharmacists, drivers and admins. Only an admin can add them.
const employeeSchema = new mongoose.Schema(
    {
        email : { type: String, required: true, unique: true },
        password : { type: String, required: true },
        userName : { type: String, required: true },
        phone : { type: String, default: "" },
        role : { type: String, enum: ["pharmacist", "driver", "admin"], required: true }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const employeeModel = new mongoose.model("EmployeesTbl", employeeSchema, "EmployeesTbl")

export default employeeModel
