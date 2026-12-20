// Moves the accounts from the old UsersTbl into CustomersTbl and EmployeesTbl.
//
// Step 1 (copies, deletes nothing):   node migrateUsers.js
// Step 2 (only after step 1 says OK): node migrateUsers.js --drop
//         deletes the old UsersTbl and DeliveryPointsTbl collections
//
// Passwords are copied as they are, so everyone keeps their current password.
import "dotenv/config"
import mongoose from "mongoose"
import customerModel from "./models/customer.js"
import employeeModel from "./models/employee.js"

const dropOld = process.argv.includes("--drop")

await mongoose.connect(process.env.MONGO_URL)
const db = mongoose.connection.db
const collections = (await db.listCollections().toArray()).map((c) => c.name)

if (!collections.includes("UsersTbl")) {
    console.log("UsersTbl is not in the database. Nothing to move.")
    await mongoose.disconnect()
    process.exit(0)
}

const oldUsers = await db.collection("UsersTbl").find().toArray()
const oldPoints = collections.includes("DeliveryPointsTbl") ? await db.collection("DeliveryPointsTbl").find().toArray() : []

let copied = 0
let skipped = 0
for (const user of oldUsers) {
    const account = {
        email: user.email,
        password: user.password,
        userName: user.userName,
        phone: user.phone || "",
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    }
    const isCustomer = (user.role || "customer") == "customer"
    const targetModel = isCustomer ? customerModel : employeeModel
    if (await targetModel.findOne({ email: user.email })) {
        skipped++
        continue
    }
    if (isCustomer) {
        // The old default delivery point becomes the customer's saved pin
        const point = oldPoints.find((p) => p.pointName == user.defaultPoint)
        if (point) account.defaultLocation = { lat: point.lat, lng: point.lng }
    } else {
        account.role = user.role
    }
    // collection.insertOne keeps the original createdAt dates
    await targetModel.collection.insertOne(account)
    copied++
}
console.log(`Copied ${copied} accounts (${skipped} were already there).`)

// Check that every old account now exists in one of the new collections
const missing = []
for (const user of oldUsers) {
    const found = await customerModel.findOne({ email: user.email }) || await employeeModel.findOne({ email: user.email })
    if (!found) missing.push(user.email)
}
const customers = await customerModel.countDocuments()
const employees = await employeeModel.countDocuments()
console.log(`UsersTbl: ${oldUsers.length} · CustomersTbl: ${customers} · EmployeesTbl: ${employees}`)

if (missing.length > 0) {
    console.log("NOT OK. These accounts were not copied, so nothing was deleted:", missing.join(", "))
} else if (!dropOld) {
    console.log("OK. Every account was copied. Run  node migrateUsers.js --drop  to delete UsersTbl and DeliveryPointsTbl.")
} else {
    await db.collection("UsersTbl").drop()
    if (collections.includes("DeliveryPointsTbl")) await db.collection("DeliveryPointsTbl").drop()
    console.log("Deleted UsersTbl and DeliveryPointsTbl.")
}

await mongoose.disconnect()
