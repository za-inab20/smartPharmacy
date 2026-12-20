// Run: node makeAdmin.js someone@example.com
// Moves a customer account into EmployeesTbl as an admin, or changes an employee's role to admin.
import "dotenv/config"
import mongoose from "mongoose"
import customerModel from "./models/customer.js"
import employeeModel from "./models/employee.js"

const email = process.argv[2]
if (!email) {
    console.log("Usage: node makeAdmin.js <email>")
    process.exit(1)
}

await mongoose.connect(process.env.MONGO_URL)
const employee = await employeeModel.findOneAndUpdate({ email: email }, { role: "admin" }, { new: true })
if (employee) {
    console.log(`Done: ${email} is now an admin. Log out and log in again.`)
} else {
    const customer = await customerModel.findOne({ email: email })
    if (customer) {
        await employeeModel.create({ email: customer.email, password: customer.password, userName: customer.userName, phone: customer.phone, role: "admin" })
        await customerModel.deleteOne({ _id: customer._id })
        console.log(`Done: ${email} was moved from customers to employees as an admin. Log out and log in again.`)
    } else {
        console.log(`No user found with email ${email}`)
    }
}
await mongoose.disconnect()
