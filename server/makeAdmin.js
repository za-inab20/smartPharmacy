// Run: node makeAdmin.js admin@gmail.com
// Changes that user's role to "admin" in the database.
import "dotenv/config"
import mongoose from "mongoose"
import userModel from "./models/user.js"

const email = process.argv[2]
if (!email) {
    console.log("Usage: node makeAdmin.js <email>")
    process.exit(1)
}

await mongoose.connect(process.env.MONGO_URL)
const user = await userModel.findOneAndUpdate({ email: email }, { role: "admin" }, { new: true })
if (user) {
    console.log(`Done: ${user.email} is now "${user.role}". Log out and log in again.`)
} else {
    console.log(`No user found with email ${email}`)
}
await mongoose.disconnect()
