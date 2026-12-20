// Fills the database with starting data:  npm run seed
// WARNING: deletes all customers, employees, categories, products and orders first.
import "dotenv/config"
import mongoose from "mongoose"
import bcrypt from "bcrypt"
import customerModel from "./models/customer.js"
import employeeModel from "./models/employee.js"
import productModel from "./models/product.js"
import categoryModel from "./models/category.js"
import defaultCategories from "./defaultCategories.js"
import orderModel from "./models/order.js"

// Password for every account the seed creates, set as SEED_PASSWORD in .env
const seedPassword = process.env.SEED_PASSWORD

// Sample places in Muscat, used as the pinned location of the sample orders
const places = [
    { pointName: "Al Amerat", wilayat: "Al Amerat", lat: 23.522, lng: 58.495 },
    { pointName: "Al Khoudh Souq", wilayat: "Seeb", lat: 23.61, lng: 58.178 },
    { pointName: "Al Khuwair", wilayat: "Bawshar", lat: 23.5927, lng: 58.429 },
    { pointName: "Bausher Heights", wilayat: "Bawshar", lat: 23.553, lng: 58.401 },
    { pointName: "City Centre Seeb", wilayat: "Seeb", lat: 23.602, lng: 58.247 },
    { pointName: "Muscat Grand Mall", wilayat: "Bawshar", lat: 23.5869, lng: 58.3955 },
    { pointName: "Muttrah Corniche", wilayat: "Muttrah", lat: 23.618, lng: 58.568 },
    { pointName: "Qurum Beach", wilayat: "Muscat", lat: 23.623, lng: 58.488 }
]

const products = [
    { productName: "Panadol Extra", packSize: "24 tablets", category: "Pain relief", price: 1.2, stock: 120, expiryDate: "2028-03-31", description: "Paracetamol 500 mg with caffeine 65 mg for headaches, toothache and period pain.", howToUse: "Adults: 1-2 tablets every 4-6 hours. No more than 8 tablets in 24 hours." },
    { productName: "Brufen 400 mg", packSize: "30 tablets", category: "Pain relief", price: 1.65, stock: 64, expiryDate: "2027-11-30", description: "Ibuprofen for pain, fever and inflammation.", howToUse: "Adults: 1 tablet up to 3 times a day after food." },
    { productName: "Vitamin C 1000 mg", packSize: "20 effervescent tablets", category: "Vitamins", price: 3.5, stock: 45, expiryDate: "2027-06-30", description: "Orange-flavoured daily immune support.", howToUse: "Dissolve 1 tablet in a glass of water once a day." },
    { productName: "Omega-3 Fish Oil", packSize: "60 softgels", category: "Vitamins", price: 5.25, stock: 8, expiryDate: "2027-02-28", description: "1000 mg fish oil with EPA and DHA for heart health.", howToUse: "1 softgel twice a day with meals." },
    { productName: "Amoxicillin 500 mg", packSize: "21 capsules", category: "Prescription", price: 2.8, stock: 30, rxRequired: true, expiryDate: "2027-09-30", description: "Antibiotic for bacterial infections. Dispensed only with a valid prescription.", howToUse: "As directed by your doctor." },
    { productName: "Augmentin 625 mg", packSize: "14 tablets", category: "Prescription", price: 4.3, stock: 22, rxRequired: true, expiryDate: "2027-08-31", description: "Amoxicillin with clavulanic acid. Dispensed only with a valid prescription.", howToUse: "As directed by your doctor." },
    { productName: "Cetaphil Gentle Cleanser", packSize: "236 ml", category: "Skincare", price: 6.9, stock: 18, expiryDate: "2028-01-31", description: "Soap-free cleanser for dry and sensitive skin.", howToUse: "Massage onto damp skin, then rinse." },
    { productName: "Sunscreen SPF 50+", packSize: "50 ml", category: "Skincare", price: 8.2, stock: 5, expiryDate: "2027-05-31", description: "Lightweight, non-greasy broad-spectrum protection.", howToUse: "Apply 15 minutes before sun exposure. Reapply every 2 hours." },
    { productName: "Strepsils Honey & Lemon", packSize: "24 lozenges", category: "Cold & flu", price: 1.45, stock: 90, expiryDate: "2027-12-31", description: "Soothing lozenges for sore throats.", howToUse: "Dissolve 1 lozenge slowly every 2-3 hours. Max 12 a day." },
    { productName: "Digital Thermometer", packSize: "1 unit", category: "Devices", price: 4.75, stock: 14, expiryDate: "2030-12-31", description: "Fast 10-second reading with fever alarm.", howToUse: "Oral, underarm or rectal use. Clean after each use." },
    { productName: "Baby Diapers Size 3", packSize: "52 pieces", category: "Baby care", price: 7.5, stock: 0, expiryDate: "2028-06-30", description: "Soft, breathable diapers for 6-10 kg.", howToUse: "Change every 3-4 hours." },
    { productName: "First Aid Plasters", packSize: "40 assorted", category: "First aid", price: 0.75, stock: 200, expiryDate: "2029-04-30", description: "Waterproof plasters in mixed sizes.", howToUse: "Apply to clean, dry skin." }
]

const users = [
    { userName: "User 1", email: "user1@example.com", phone: "9123 4567", role: "customer", defaultLocation: { lat: 23.5869, lng: 58.3955 } },
    { userName: "User 2", email: "user2@example.com", phone: "9234 5678", role: "customer" },
    { userName: "User 3", email: "user3@example.com", phone: "9345 6789", role: "customer" },
    { userName: "User 4", email: "user4@example.com", phone: "9456 7890", role: "customer" },
    { userName: "User 5", email: "user5@example.com", phone: "9567 8901", role: "customer" },
    { userName: "Pharmacist", email: "pharmacist@pharmeasy.om", phone: "9555 1212", role: "pharmacist" },
    { userName: "Driver", email: "driver@pharmeasy.om", phone: "9666 3434", role: "driver" },
    { userName: "Admin", email: "admin@pharmeasy.om", phone: "2412 3456", role: "admin" }
]

// [customer email, [[product, qty, note, prescription file]], delivery point, status, payment, days ago, address]
const orders = [
    ["user1@example.com", [["Panadol Extra", 2], ["Vitamin C 1000 mg", 1]], "Qurum Beach", "Delivered", "cod", 6, { wilayat: "Muscat", area: "Qurum", way: "Way 2601", house: "Villa 18" }],
    ["user3@example.com", [["Baby Diapers Size 3", 2]], "City Centre Seeb", "Delivered", "online", 5, { wilayat: "Seeb", area: "Mabelah", way: "Way 8412", house: "House 77" }],
    ["user4@example.com", [["Digital Thermometer", 1]], "Muttrah Corniche", "Cancelled", "cod", 4, { wilayat: "Muttrah", area: "Corniche", way: "Way 1105", house: "Building 9" }],
    ["user1@example.com", [["Cetaphil Gentle Cleanser", 1], ["Strepsils Honey & Lemon", 1, "Please include a receipt"]], "Muscat Grand Mall", "Out for delivery", "cod", 1, { wilayat: "Bawshar", area: "Al Ghubra", way: "Way 3721", house: "Building 214", flat: "Flat 3", landmark: "Near the mall gate" }, "Call when you arrive at the gate"],
    ["user3@example.com", [["Omega-3 Fish Oil", 1], ["First Aid Plasters", 2]], "Bausher Heights", "Ready for pickup", "cod", 1, { wilayat: "Bawshar", area: "Bausher Heights", way: "Way 4512", house: "Villa 12" }],
    ["user2@example.com", [["Amoxicillin 500 mg", 1, "", "prescription_user2.pdf"]], "Al Khuwair", "Pending", "card", 1, { wilayat: "Bawshar", area: "Al Khuwair", way: "Way 3018", house: "Building 40" }],
    ["user4@example.com", [["Brufen 400 mg", 1], ["Strepsils Honey & Lemon", 2, "Sugar-free if possible"]], "Al Amerat", "Pending", "card", 0, { wilayat: "Al Amerat", area: "Al Amerat Heights", way: "Way 5207", house: "House 3" }],
    ["user2@example.com", [["Augmentin 625 mg", 1, "", "prescription_user2_oct17.jpg"]], "Qurum Beach", "Pending", "online", 0, { wilayat: "Muscat", area: "Qurum", way: "Way 2604", house: "Building 6" }]
]

const round3 = (n) => Math.round(n * 1000) / 1000

const deliveryQuote = (lat, lng) => {
    const toRad = (deg) => deg * Math.PI / 180
    const lat1 = Number(process.env.PHARMACY_LAT) || 23.588
    const lng1 = Number(process.env.PHARMACY_LNG) || 58.383
    const a = Math.sin(toRad(lat - lat1) / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat)) * Math.sin(toRad(lng - lng1) / 2) ** 2
    const distanceKm = Math.round(2 * 6371 * Math.asin(Math.sqrt(a)) * 1.25 * 10) / 10
    return { distanceKm, deliveryFee: round3(0.5 + 0.08 * distanceKm) }
}

const seed = async () => {
    if (!seedPassword) {
        console.log("Add SEED_PASSWORD to server/.env first")
        return
    }
    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log("Database connected ! Clearing old data...")
        await customerModel.deleteMany()
        await employeeModel.deleteMany()
        await categoryModel.deleteMany()
        await productModel.deleteMany()
        await orderModel.deleteMany()

        const categoryDocs = await categoryModel.insertMany(defaultCategories)
        const productDocs = await productModel.insertMany(products)
        const encryptedPassword = await bcrypt.hash(seedPassword, 10)
        // Customers go in CustomersTbl (no role field), staff go in EmployeesTbl
        const customers = users.filter((user) => user.role == "customer").map(({ role, ...user }) => ({ ...user, password: encryptedPassword }))
        const employees = users.filter((user) => user.role != "customer").map((user) => ({ ...user, password: encryptedPassword }))
        await customerModel.insertMany(customers)
        await employeeModel.insertMany(employees)

        let orderNumber = 10450
        for (const [email, lines, pointName, status, paymentMethod, daysAgo, address, deliveryNote = ""] of orders) {
            const customer = users.find((user) => user.email == email)
            const point = places.find((p) => p.pointName == pointName)
            const items = lines.map(([productName, qty, note = "", rxFile = ""]) => {
                const product = productDocs.find((p) => p.productName == productName)
                return {
                    productId: String(product._id),
                    productName: product.productName,
                    category: product.category,
                    packSize: product.packSize,
                    price: product.price,
                    qty: qty,
                    note: note,
                    rxRequired: product.rxRequired,
                    rxFile: rxFile
                }
            })
            const quote = deliveryQuote(point.lat, point.lng)
            const subtotal = round3(items.reduce((sum, item) => sum + item.price * item.qty, 0))
            const placedAt = new Date()
            placedAt.setDate(placedAt.getDate() - daysAgo)
            const deliveryDate = new Date(placedAt)
            deliveryDate.setHours(0, 0, 0, 0)

            const newOrder = await orderModel.create({
                orderNo: "PE-" + orderNumber++,
                email: email,
                items: items,
                pointName: address.area + ", " + address.wilayat,
                lat: point.lat,
                lng: point.lng,
                way: "",
                flat: "",
                landmark: "",
                ...address,
                phone: customer.phone,
                deliveryDate: deliveryDate,
                timeSlot: "Within 2 hours",
                deliveryNote: deliveryNote,
                distanceKm: quote.distanceKm,
                deliveryFee: quote.deliveryFee,
                subtotal: subtotal,
                total: round3(subtotal + quote.deliveryFee),
                paymentMethod: paymentMethod,
                isPaid: paymentMethod == "online" || status == "Delivered",
                rxRequired: items.some((item) => item.rxRequired),
                status: status
            })
            // Back-date the order so the history looks realistic
            await orderModel.collection.updateOne({ _id: newOrder._id }, { $set: { createdAt: placedAt } })
        }

        console.log(`Added ${categoryDocs.length} categories, ${productDocs.length} products, ${customers.length} customers, ${employees.length} employees and ${orders.length} orders.`)
        console.log("Every account uses the SEED_PASSWORD from .env")
    } catch (err) {
        console.log(err)
    }
    await mongoose.disconnect()
}

seed()
