import express from "express"
import cors from "cors"
import "dotenv/config"
import dns from "node:dns"

dns.setServers(["8.8.8.8", "8.8.4.4"])
import mongoose from "mongoose"
import bcrypt from "bcrypt"
import customerModel from "./models/customer.js"
import employeeModel from "./models/employee.js"
import productModel from "./models/product.js"
import categoryModel from "./models/category.js"
import defaultCategories from "./defaultCategories.js"
import orderModel from "./models/order.js"
import path from "node:path"
import { fileURLToPath } from "node:url"
const PharmEasyApp = express()


PharmEasyApp.use(cors({
    origin: [
        "http://localhost:5173",
        "https://smartpharmacy1.onrender.com"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))

PharmEasyApp.use(express.json())
const __dirname = path.dirname(fileURLToPath(import.meta.url))

PharmEasyApp.use(express.static(path.join(__dirname, "client-dist")))



const PORT = process.env.PORT || 3000;

PharmEasyApp.listen(PORT, async () => {
    try {
        console.log(`Server running at port ${PORT}`);
        await mongoose.connect(process.env.MONGO_URL)
        console.log("Database connected !")
        // First run only: fill CategoriesTbl with the 8 starting categories if it is empty
        if (await categoryModel.countDocuments() == 0) {
            await categoryModel.insertMany(defaultCategories)
            console.log(`Added ${defaultCategories.length} starting categories to CategoriesTbl`)
        }
    } catch (err) {
        console.log(err)
    }
})


// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------

// Money is rounded to 3 decimals (1 OMR = 1000 baisa)
const round3 = (n) => Math.round(n * 1000) / 1000

// Delivery fee = 0.500 OMR + 0.080 OMR for every km by road
const BASE_FEE = 0.5
const PER_KM = 0.08
const ROAD_FACTOR = 1.25 // roads are longer than a straight line
const MAX_DISTANCE_KM = 60 // we only deliver around Muscat

// The pharmacy's location, from .env (PHARMACY_LAT / PHARMACY_LNG). If they are missing, for example on a
// host where only MONGO_URL was set, the pharmacy in Bawshar is used so the delivery fee still works.
const PHARMACY_LAT = Number(process.env.PHARMACY_LAT) || 23.588
const PHARMACY_LNG = Number(process.env.PHARMACY_LNG) || 58.383

// Straight-line distance between two points in km (Haversine formula)
const distanceInKm = (lat1, lng1, lat2, lng2) => {
    const toRad = (deg) => deg * Math.PI / 180
    const dLat = toRad(lat2 - lat1)
    const dLng = toRad(lng2 - lng1)
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
    return 2 * 6371 * Math.asin(Math.sqrt(a))
}

// Works out the road distance and delivery fee from the pharmacy to lat/lng
const deliveryQuote = (lat, lng) => {
    const straightKm = distanceInKm(PHARMACY_LAT, PHARMACY_LNG, lat, lng)
    const distanceKm = Math.round(straightKm * ROAD_FACTOR * 10) / 10
    const deliveryFee = round3(BASE_FEE + PER_KM * distanceKm)
    return { distanceKm, deliveryFee }
}

// Checks the pin the customer dropped on the map. Returns { lat, lng } or null.
const checkPin = (lat, lng) => {
    if (lat === null || lat === undefined || lat === "" || lng === null || lng === undefined || lng === "") {
        return null
    }
    const pin = { lat: Number(lat), lng: Number(lng) }
    if (isNaN(pin.lat) || isNaN(pin.lng) || Math.abs(pin.lat) > 90 || Math.abs(pin.lng) > 180) {
        return null
    }
    return pin
}

// Finds an account in CustomersTbl or EmployeesTbl. Customers have no role field, so it is added here.
const findAccount = async (email) => {
    const customer = await customerModel.findOne({ email: email })
    if (customer) {
        customer.role = "customer"
        return customer
    }
    return await employeeModel.findOne({ email: email })
}

// Returns the user if they have one of the roles, otherwise null
const checkRole = async (email, roles) => {
    const myResult = await findAccount(email)
    if (myResult && roles.includes(myResult.role)) {
        return myResult
    }
    return null
}

// Removes the password before a user is sent to the browser
const safeUser = (user, role) => {
    const savedPin = user.defaultLocation && user.defaultLocation.lat != null
        ? { lat: user.defaultLocation.lat, lng: user.defaultLocation.lng }
        : null
    return {
        email: user.email,
        userName: user.userName,
        phone: user.phone,
        role: role || user.role,
        defaultLocation: savedPin,
        createdAt: user.createdAt
    }
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^(\+?968\s?)?\d{4}\s?\d{4}$/

// Which status changes each staff role may make: { from status: [allowed new statuses] }
const allowedChanges = {
    pharmacist: {
        "Pending": ["Preparing", "Cancelled"],
        "Preparing": ["Ready for pickup"]
    },
    driver: {
        "Ready for pickup": ["Out for delivery"],
        "Out for delivery": ["Delivered"]
    }
}

// Puts stock back when an order is cancelled
const returnStock = async (items) => {
    for (const item of items) {
        await productModel.findByIdAndUpdate(item.productId, { $inc: { stock: item.qty } })
    }
}


// ------------------------------------------------------------
// Users
// ------------------------------------------------------------


// Checks the sign-up details and saves the new user with the given role.
// Returns [status code, response body].
const createUser = async (body, role) => {
    const { email, password, userName, phone } = body
    if (!email || !emailPattern.test(email)) {
        return [400, { message: "Enter a valid email address." }]
    }
    if (!password || password.length < 6) {
        return [400, { message: "Password must be at least 6 characters." }]
    }
    if (!userName || userName.trim().length < 3) {
        return [400, { message: "Enter the full name." }]
    }
    if (!phone || !phonePattern.test(phone)) {
        return [400, { message: "Enter an 8-digit Omani mobile number." }]
    }
    // An email can only be used once, whether it belongs to a customer or an employee
    const existingUser = await findAccount(email.toLowerCase())
    if (existingUser) {
        return [400, { message: "User already exists!" }]
    }
    const encryptedPassword = await bcrypt.hash(password, 10)
    const newAccount = {
        email: email.toLowerCase(),
        password: encryptedPassword,
        userName: userName.trim(),
        phone: phone
    }
    const savedUser = (role == "customer")
        ? await customerModel.create(newAccount)
        : await employeeModel.create({ ...newAccount, role: role })
    return [201, { message: "New User Added!", currentUser: safeUser(savedUser, role) }]
}


// Public sign up: always makes a customer account
PharmEasyApp.post("/addUser", async (req, res) => {
    try {
        const [status, body] = await createUser(req.body, "customer")
        res.status(status).send(body)
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error!" })
    }
})


// Admin only: adds a pharmacist, driver or another admin
PharmEasyApp.post("/addEmployee", async (req, res) => {
    try {
        const admin = await checkRole(req.body.actorEmail, ["admin"])
        if (!admin) {
            return res.status(403).send({ message: "Only an admin can add employees." })
        }
        const employeeRoles = ["pharmacist", "driver", "admin"]
        if (!employeeRoles.includes(req.body.role)) {
            return res.status(400).send({ message: "Choose pharmacist, driver or admin." })
        }
        const [status, body] = await createUser(req.body, req.body.role)
        if (status == 201) {
            return res.status(201).send({ message: "Employee added!", employee: body.currentUser })
        }
        res.status(status).send(body)
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error!" })
    }
})


PharmEasyApp.post("/userLogin", async (req, res) => {
    try {
        const myResult = await findAccount(req.body.email?.toLowerCase())
        if (myResult) {
            const chkPassword = await bcrypt.compare(req.body.password, myResult.password)
            if (chkPassword) {
                res.send({ currentUser: safeUser(myResult), message: "Login Success !" })
            } else {
                res.status(401).send({ message: "Invalid email or password !" })
            }
        } else {
            res.status(401).send({ message: "Invalid email or password !" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


PharmEasyApp.put("/updateUser/:email", async (req, res) => {
    try {
        const { userName, phone } = req.body
        if (!userName || userName.trim().length < 3) {
            return res.status(400).send({ message: "Enter your full name." })
        }
        if (phone && !phonePattern.test(phone)) {
            return res.status(400).send({ message: "Enter an 8-digit Omani mobile number." })
        }
        const account = await findAccount(req.params.email)
        if (!account) {
            return res.status(404).send({ message: "User not found!" })
        }
        const accountModel = (account.role == "customer") ? customerModel : employeeModel
        const myResult = await accountModel.findOneAndUpdate(
            { email: req.params.email },
            { userName: userName.trim(), phone: phone },
            { new: true }
        )
        if (myResult) {
            res.send({ currentUser: safeUser(myResult, account.role), message: "Profile saved !" })
        } else {
            res.status(404).send({ message: "User not found!" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


PharmEasyApp.put("/changePassword/:email", async (req, res) => {
    try {
        const myResult = await findAccount(req.params.email)
        if (!myResult) {
            return res.status(404).send({ message: "User not found!" })
        }
        const chkPassword = await bcrypt.compare(req.body.currentPassword || "", myResult.password)
        if (!chkPassword) {
            return res.status(400).send({ message: "Your current password is incorrect." })
        }
        if (!req.body.newPassword || req.body.newPassword.length < 6) {
            return res.status(400).send({ message: "New password must be at least 6 characters." })
        }
        myResult.password = await bcrypt.hash(req.body.newPassword, 10)
        await myResult.save()
        res.send({ message: "Password updated !" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// Customer saves (or clears) the pin used to start every checkout
PharmEasyApp.put("/defaultLocation/:email", async (req, res) => {
    try {
        const pin = checkPin(req.body.lat, req.body.lng)
        if (pin) {
            const quote = deliveryQuote(pin.lat, pin.lng)
            if (quote.distanceKm > MAX_DISTANCE_KM) {
                return res.status(400).send({ message: `We only deliver within ${MAX_DISTANCE_KM} km of the pharmacy.` })
            }
        }
        const myResult = await customerModel.findOneAndUpdate(
            { email: req.params.email },
            pin ? { defaultLocation: pin } : { $unset: { defaultLocation: 1 } },
            { new: true }
        )
        if (myResult) {
            res.send({ currentUser: safeUser(myResult, "customer"), message: pin ? "Delivery location saved !" : "Delivery location removed !" })
        } else {
            res.status(404).send({ message: "User not found!" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


PharmEasyApp.delete("/deleteUser/:email", async (req, res) => {
    try {
        const activeOrder = await orderModel.findOne({
            email: req.params.email,
            status: { $in: ["Pending", "Preparing", "Ready for pickup", "Out for delivery"] }
        })
        if (activeOrder) {
            return res.status(400).send({ message: "You have an order in progress. Wait until it is delivered or cancel it first." })
        }
        const myResult = await customerModel.findOneAndDelete({ email: req.params.email })
        if (myResult) {
            res.send({ message: "Account deleted !" })
        } else {
            res.status(404).send({ message: "User not found!" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// Admin: every customer with their number of orders and total spent
PharmEasyApp.get("/allCustomers/:email", async (req, res) => {
    try {
        const admin = await checkRole(req.params.email, ["admin"])
        if (!admin) {
            return res.status(403).send({ message: "You do not have access to this." })
        }
        const myResult = await customerModel.aggregate([
            {
                $lookup: {
                    from: "OrdersTbl",
                    localField: "email",
                    foreignField: "email",
                    as: "customerOrders"
                }
            },
            {
                $project: {
                    _id: 0,
                    email: 1,
                    userName: 1,
                    phone: 1,
                    createdAt: 1,
                    orders: { $size: "$customerOrders" },
                    spent: {
                        $sum: {
                            $map: {
                                input: "$customerOrders",
                                as: "order",
                                in: { $cond: [{ $eq: ["$$order.status", "Cancelled"] }, 0, "$$order.total"] }
                            }
                        }
                    }
                }
            },
            {
                $sort: { createdAt: 1 }
            }
        ])
        res.send({ allCustomers: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// ------------------------------------------------------------
// Products
// ------------------------------------------------------------

// Checks a product before it is added or edited. Returns [error message or null, its category].
// allowHidden: an existing product may stay in a category the admin has hidden
const checkProduct = async (product, allowHidden = false) => {
    if (!product.productName || !product.productName.trim()) return ["Enter a product name."]
    if (!product.packSize || !product.packSize.trim()) return ["Enter the pack size."]
    const category = await categoryModel.findOne(allowHidden ? { categoryName: product.category } : { categoryName: product.category, isActive: true })
    if (!category) return ["Choose a category."]
    const error = checkProductNumbers(product)
    return [error, category]
}

const checkProductNumbers = (product) => {
    if (!(Number(product.price) > 0)) return "Price must be more than 0.000 OMR."
    if (!Number.isInteger(Number(product.stock)) || Number(product.stock) < 0) return "Stock must be a whole number, 0 or more."
    if (!product.expiryDate || new Date(product.expiryDate) <= new Date()) return "Expiry date must be in the future."
    return null
}

PharmEasyApp.get("/allProducts", async (req, res) => {
    try {
        const filter = { isActive: true }
        // Expired products are hidden from the shop. Staff dashboards send includeExpired=true to still see them.
        if (req.query.includeExpired != "true") {
            filter.expiryDate = { $gt: new Date() }
            // Products in a hidden category are not shown in the shop either
            const shownCategories = await categoryModel.find({ isActive: true }).distinct("categoryName")
            filter.category = { $in: shownCategories }
        }
        if (req.query.category && req.query.category != "All") {
            filter.category = (filter.category && !filter.category.$in.includes(req.query.category))
                ? "__hidden__"
                : req.query.category
        }
        if (req.query.search) {
            const searchText = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
            filter.$or = [
                { productName: { $regex: searchText, $options: "i" } },
                { category: { $regex: searchText, $options: "i" } },
                { description: { $regex: searchText, $options: "i" } }
            ]
        }
        const myResult = await productModel.find(filter).sort({ productName: 1 })
        res.send({ allProducts: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


PharmEasyApp.get("/loadProduct/:productId", async (req, res) => {
    try {
        const shownCategories = await categoryModel.find({ isActive: true }).distinct("categoryName")
        const myResult = await productModel.findOne({ _id: req.params.productId, isActive: true, expiryDate: { $gt: new Date() }, category: { $in: shownCategories } })
        if (myResult) {
            res.send({ message: "Product Loaded!", product: myResult })
        } else {
            res.status(404).send({ message: "Product not found!" })
        }
    } catch (err) {
        console.log(err)
        res.status(404).send({ message: "Product not found!" })
    }
})


PharmEasyApp.post("/addProduct", async (req, res) => {
    try {
        const staff = await checkRole(req.body.actorEmail, ["pharmacist", "admin"])
        if (!staff) {
            return res.status(403).send({ message: "You do not have access to this." })
        }
        const [error, category] = await checkProduct(req.body)
        if (error) {
            return res.status(400).send({ message: error })
        }
        const newProduct = {
            productName: req.body.productName.trim(),
            packSize: req.body.packSize.trim(),
            category: req.body.category,
            price: round3(Number(req.body.price)),
            stock: Number(req.body.stock),
            expiryDate: req.body.expiryDate,
            description: req.body.description || "",
            howToUse: req.body.howToUse || "",
            // Products in a prescription-only category always need a prescription
            rxRequired: req.body.rxRequired == true || category.rxRequired
        }
        await productModel.create(newProduct)
        res.send({ message: "Product Added !" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


PharmEasyApp.put("/editProduct/:productId", async (req, res) => {
    try {
        const staff = await checkRole(req.body.actorEmail, ["pharmacist", "admin"])
        if (!staff) {
            return res.status(403).send({ message: "You do not have access to this." })
        }
        const [error, category] = await checkProduct(req.body, true)
        if (error) {
            return res.status(400).send({ message: error })
        }
        const myResult = await productModel.findByIdAndUpdate(
            { _id: req.params.productId },
            {
                productName: req.body.productName.trim(),
                packSize: req.body.packSize.trim(),
                category: req.body.category,
                price: round3(Number(req.body.price)),
                stock: Number(req.body.stock),
                expiryDate: req.body.expiryDate,
                description: req.body.description || "",
                howToUse: req.body.howToUse || "",
                rxRequired: req.body.rxRequired == true || category.rxRequired
            }
        )
        if (myResult) {
            res.send({ message: "Product Updated !" })
        } else {
            res.status(404).send({ message: "Product not found!" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


PharmEasyApp.put("/updateStock/:productId", async (req, res) => {
    try {
        const staff = await checkRole(req.body.actorEmail, ["pharmacist", "admin"])
        if (!staff) {
            return res.status(403).send({ message: "You do not have access to this." })
        }
        const stock = Number(req.body.stock)
        if (req.body.stock === "" || !Number.isInteger(stock) || stock < 0) {
            return res.status(400).send({ message: "Stock must be a whole number, 0 or more." })
        }
        const myResult = await productModel.findByIdAndUpdate({ _id: req.params.productId }, { stock: stock })
        if (myResult) {
            res.send({ message: `${myResult.productName} stock updated to ${stock}` })
        } else {
            res.status(404).send({ message: "Product not found!" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// Products are hidden instead of deleted, so old orders still make sense
PharmEasyApp.delete("/deleteProduct/:productId", async (req, res) => {
    try {
        const admin = await checkRole(req.body.actorEmail, ["admin"])
        if (!admin) {
            return res.status(403).send({ message: "You do not have access to this." })
        }
        const myResult = await productModel.findByIdAndUpdate({ _id: req.params.productId }, { isActive: false })
        if (myResult) {
            res.send({ message: "Product Deleted!" })
        } else {
            res.status(404).send({ message: "Product not found!" })
        }
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})



// ------------------------------------------------------------
// Categories
// ------------------------------------------------------------

// Checks a category before it is added or edited. Returns an error message or null.
const checkCategory = (category) => {
    if (!category.categoryName || category.categoryName.trim().length < 3) return "Enter a category name (at least 3 letters)."
    if (category.categoryName.trim().length > 30) return "Keep the category name under 30 characters."
    if (category.description && category.description.length > 80) return "Keep the description under 80 characters."
    if (!Number.isInteger(Number(category.sortOrder)) || Number(category.sortOrder) < 1) return "Position must be a whole number, 1 or more."
    return null
}

// Everyone: the categories shown in the shop. Staff send includeHidden=true to see hidden ones too.
// Each category comes back with how many products it has.
PharmEasyApp.get("/allCategories", async (req, res) => {
    try {
        const filter = (req.query.includeHidden == "true") ? {} : { isActive: true }
        const myResult = await categoryModel.aggregate([
            {
                $match: filter
            },
            {
                $lookup: {
                    from: "ProductsTbl",
                    localField: "categoryName",
                    foreignField: "category",
                    as: "categoryProducts"
                }
            },
            {
                $project: {
                    categoryName: 1,
                    description: 1,
                    sortOrder: 1,
                    rxRequired: 1,
                    isActive: 1,
                    createdAt: 1,
                    // deleted products stay in ProductsTbl with isActive: false, so they are not counted
                    productCount: {
                        $size: {
                            $filter: { input: "$categoryProducts", as: "product", cond: { $eq: ["$$product.isActive", true] } }
                        }
                    }
                }
            },
            {
                $sort: { sortOrder: 1, categoryName: 1 }
            }
        ])
        res.send({ allCategories: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// Admin: adds a category
PharmEasyApp.post("/addCategory", async (req, res) => {
    try {
        const admin = await checkRole(req.body.actorEmail, ["admin"])
        if (!admin) {
            return res.status(403).send({ message: "Only an admin can manage categories." })
        }
        const error = checkCategory(req.body)
        if (error) {
            return res.status(400).send({ message: error })
        }
        const categoryName = req.body.categoryName.trim()
        const sameName = await categoryModel.findOne({ categoryName: { $regex: "^" + categoryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", $options: "i" } })
        if (sameName) {
            return res.status(400).send({ message: "A category with this name already exists." })
        }
        await categoryModel.create({
            categoryName: categoryName,
            description: (req.body.description || "").trim(),
            sortOrder: Number(req.body.sortOrder),
            rxRequired: req.body.rxRequired == true,
            isActive: req.body.isActive != false
        })
        res.send({ message: "Category Added !" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// Admin: edits a category. Renaming it also renames it on all its products.
PharmEasyApp.put("/editCategory/:categoryId", async (req, res) => {
    try {
        const admin = await checkRole(req.body.actorEmail, ["admin"])
        if (!admin) {
            return res.status(403).send({ message: "Only an admin can manage categories." })
        }
        const error = checkCategory(req.body)
        if (error) {
            return res.status(400).send({ message: error })
        }
        const oldCategory = await categoryModel.findById(req.params.categoryId)
        if (!oldCategory) {
            return res.status(404).send({ message: "Category not found!" })
        }
        const categoryName = req.body.categoryName.trim()
        const sameName = await categoryModel.findOne({
            _id: { $ne: oldCategory._id },
            categoryName: { $regex: "^" + categoryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", $options: "i" }
        })
        if (sameName) {
            return res.status(400).send({ message: "A category with this name already exists." })
        }
        const rxRequired = req.body.rxRequired == true
        await categoryModel.findByIdAndUpdate(oldCategory._id, {
            categoryName: categoryName,
            description: (req.body.description || "").trim(),
            sortOrder: Number(req.body.sortOrder),
            rxRequired: rxRequired,
            isActive: req.body.isActive != false
        })
        if (categoryName != oldCategory.categoryName) {
            await productModel.updateMany({ category: oldCategory.categoryName }, { category: categoryName })
        }
        // Making a category prescription-only makes all of its products need a prescription
        if (rxRequired) {
            await productModel.updateMany({ category: categoryName }, { rxRequired: true })
        }
        res.send({ message: "Category Updated !" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// Admin: deletes a category, but only if no products use it
PharmEasyApp.delete("/deleteCategory/:categoryId", async (req, res) => {
    try {
        const admin = await checkRole(req.body.actorEmail, ["admin"])
        if (!admin) {
            return res.status(403).send({ message: "Only an admin can manage categories." })
        }
        const category = await categoryModel.findById(req.params.categoryId)
        if (!category) {
            return res.status(404).send({ message: "Category not found!" })
        }
        const productCount = await productModel.countDocuments({ category: category.categoryName, isActive: true })
        if (productCount > 0) {
            return res.status(400).send({ message: `${category.categoryName} still has ${productCount} product${productCount == 1 ? "" : "s"}. Move them to another category first, or hide the category instead.` })
        }
        await categoryModel.findByIdAndDelete(category._id)
        res.send({ message: "Category Deleted !" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// ------------------------------------------------------------
// Delivery
// ------------------------------------------------------------

// { lat, lng } of the customer's pin -> distance and delivery fee
PharmEasyApp.post("/deliveryFee", async (req, res) => {
    try {
        const location = checkPin(req.body.lat, req.body.lng)
        if (!location) {
            return res.status(400).send({ message: "Drop a pin on the map to choose where to deliver." })
        }
        const quote = deliveryQuote(location.lat, location.lng)
        if (quote.distanceKm > MAX_DISTANCE_KM) {
            return res.status(400).send({ message: `We only deliver within ${MAX_DISTANCE_KM} km of the pharmacy.` })
        }
        res.send({ ...location, ...quote })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// ------------------------------------------------------------
// Orders
// ------------------------------------------------------------

// Customer places an order. Prices, stock and the delivery fee are all worked out here.
PharmEasyApp.post("/addOrder", async (req, res) => {
    try {
        const order = req.body
        const customer = await checkRole(order.email, ["customer"])
        if (!customer) {
            return res.status(403).send({ message: "Please sign in as a customer to order." })
        }
        if (!order.items || order.items.length == 0) {
            return res.status(400).send({ message: "Your cart is empty." })
        }
        if (!order.wilayat || !order.area || !order.house) {
            return res.status(400).send({ message: "Enter your wilayat, area and house number." })
        }
        if (!order.phone || !phonePattern.test(order.phone)) {
            return res.status(400).send({ message: "Enter an 8-digit mobile number for the driver." })
        }
        if (!["cod", "card", "online"].includes(order.paymentMethod)) {
            return res.status(400).send({ message: "Choose a payment method." })
        }

        // 1. Delivery date: today up to 7 days ahead
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const deliveryDate = new Date(order.deliveryDate + "T00:00:00")
        const lastDay = new Date(today)
        lastDay.setDate(lastDay.getDate() + 7)
        if (isNaN(deliveryDate) || deliveryDate < today || deliveryDate > lastDay) {
            return res.status(400).send({ message: "Choose a delivery date between today and 7 days from now." })
        }
        if (order.timeSlot == "Within 2 hours" && deliveryDate.getTime() != today.getTime()) {
            return res.status(400).send({ message: "\"Within 2 hours\" is only available for today." })
        }

        // 2. Delivery distance and fee
        const location = checkPin(order.lat, order.lng)
        if (!location) {
            return res.status(400).send({ message: "Drop a pin on the map to choose where to deliver." })
        }
        const quote = deliveryQuote(location.lat, location.lng)
        if (quote.distanceKm > MAX_DISTANCE_KM) {
            return res.status(400).send({ message: `We only deliver within ${MAX_DISTANCE_KM} km of the pharmacy.` })
        }

        // 3. Items: price and stock always come from the database
        const items = []
        for (const line of order.items) {
            const qty = Number(line.qty)
            if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
                return res.status(400).send({ message: "You can order 1 to 10 of each item." })
            }
            const product = await productModel.findOne({ _id: line.productId, isActive: true })
            if (!product) {
                return res.status(400).send({ message: "A product in your cart is no longer available." })
            }
            if (new Date(product.expiryDate) <= new Date()) {
                return res.status(400).send({ message: `${product.productName} is no longer available. Please remove it from your cart.` })
            }
            if (product.stock < qty) {
                return res.status(400).send({ message: `Only ${product.stock} of ${product.productName} left in stock.` })
            }
            if (product.rxRequired && !line.rxFile) {
                return res.status(400).send({ message: `${product.productName} needs a prescription. Upload it on the product page.` })
            }
            items.push({
                productId: String(product._id),
                productName: product.productName,
                category: product.category,
                packSize: product.packSize,
                price: product.price,
                qty: qty,
                note: line.note || "",
                rxRequired: product.rxRequired,
                rxFile: product.rxRequired ? line.rxFile : ""
            })
        }
        const subtotal = round3(items.reduce((sum, item) => sum + item.price * item.qty, 0))

        // 4. Take the items out of stock. "stock: { $gte: qty }" stops two customers buying the last one.
        const taken = []
        for (const item of items) {
            const myResult = await productModel.findOneAndUpdate(
                { _id: item.productId, stock: { $gte: item.qty } },
                { $inc: { stock: -item.qty } }
            )
            if (!myResult) {
                await returnStock(taken)
                return res.status(400).send({ message: `${item.productName} just sold out. Please update your cart.` })
            }
            taken.push(item)
        }

        // 5. Next order number
        const lastOrder = await orderModel.findOne().sort({ orderNo: -1 })
        const orderNo = lastOrder ? "PE-" + (Number(lastOrder.orderNo.replace("PE-", "")) + 1) : "PE-10450"

        const newOrder = await orderModel.create({
            orderNo: orderNo,
            email: customer.email,
            items: items,
            pointName: order.area + ", " + order.wilayat, // shown as the delivery place on the dashboards
            lat: location.lat,
            lng: location.lng,
            wilayat: order.wilayat,
            area: order.area,
            way: order.way || "",
            house: order.house,
            flat: order.flat || "",
            landmark: order.landmark || "",
            phone: order.phone,
            deliveryDate: deliveryDate,
            timeSlot: order.timeSlot,
            deliveryNote: order.deliveryNote || "",
            distanceKm: quote.distanceKm,
            deliveryFee: quote.deliveryFee,
            subtotal: subtotal,
            total: round3(subtotal + quote.deliveryFee),
            paymentMethod: order.paymentMethod,
            isPaid: order.paymentMethod == "online",
            rxRequired: items.some((item) => item.rxRequired),
            status: "Pending"
        })
        res.send({ message: "Order Placed !", newOrder: newOrder })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// Customer: their own orders
PharmEasyApp.get("/getOrders/:email", async (req, res) => {
    try {
        const myResult = await orderModel.find({ email: req.params.email }).sort({ createdAt: -1 })
        res.send({ userOrders: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// Staff: orders with the customer's name, filtered by role
PharmEasyApp.get("/allOrders/:email", async (req, res) => {
    try {
        const staff = await checkRole(req.params.email, ["pharmacist", "driver", "admin"])
        if (!staff) {
            return res.status(403).send({ message: "You do not have access to this." })
        }
        const statusFilter = {
            pharmacist: { status: { $in: ["Pending", "Preparing", "Ready for pickup"] } },
            driver: { status: { $in: ["Ready for pickup", "Out for delivery", "Delivered"] } },
            admin: {}
        }
        const myResult = await orderModel.aggregate([
            {
                $match: statusFilter[staff.role]
            },
            {
                $lookup: {
                    from: "CustomersTbl",
                    localField: "email",
                    foreignField: "email",
                    as: "userData"
                }
            },
            {
                $project: {
                    "userData._id": 0,
                    "userData.password": 0
                }
            },
            {
                $sort: { createdAt: -1 }
            }
        ])
        res.send({ allOrders: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// Customer cancels their own order while it is still Pending
PharmEasyApp.put("/cancelOrder/:orderId", async (req, res) => {
    try {
        const myResult = await orderModel.findOne({ _id: req.params.orderId, email: req.body.email })
        if (!myResult) {
            return res.status(404).send({ message: "Order not found!" })
        }
        if (myResult.status != "Pending") {
            return res.status(400).send({ message: "This order is already being prepared, so it can no longer be cancelled." })
        }
        myResult.status = "Cancelled"
        await myResult.save()
        await returnStock(myResult.items)
        res.send({ message: `Order ${myResult.orderNo} cancelled` })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// Pharmacist, driver or admin changes an order's status
PharmEasyApp.put("/updateOrderStatus/:orderId", async (req, res) => {
    try {
        const staff = await checkRole(req.body.actorEmail, ["pharmacist", "driver", "admin"])
        if (!staff) {
            return res.status(403).send({ message: "You do not have access to this." })
        }
        const myResult = await orderModel.findById(req.params.orderId)
        if (!myResult) {
            return res.status(404).send({ message: "Order not found!" })
        }
        const from = myResult.status
        const to = req.body.status
        if (from == "Cancelled") {
            return res.status(400).send({ message: "Cancelled orders cannot be reopened." })
        }
        const statuses = ["Pending", "Preparing", "Ready for pickup", "Out for delivery", "Delivered", "Cancelled"]
        const allowed = staff.role == "admin"
            ? statuses.includes(to)
            : (allowedChanges[staff.role][from] || []).includes(to)
        if (!allowed) {
            return res.status(400).send({ message: `You can't change an order from "${from}" to "${to}".` })
        }

        myResult.status = to
        if (to == "Delivered") {
            myResult.isPaid = true // cash or card collected by the driver
        }
        await myResult.save()
        if (to == "Cancelled") {
            await returnStock(myResult.items)
        }
        res.send({ message: `${myResult.orderNo} marked ${to}` })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// Admin: numbers for the dashboard
PharmEasyApp.get("/adminStats/:email", async (req, res) => {
    try {
        const admin = await checkRole(req.params.email, ["admin"])
        if (!admin) {
            return res.status(403).send({ message: "You do not have access to this." })
        }
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const ordersToday = await orderModel.countDocuments({ createdAt: { $gte: today } })
        const totalOrders = await orderModel.countDocuments()
        const revenue = await orderModel.aggregate([
            { $match: { status: { $ne: "Cancelled" } } },
            { $group: { _id: null, total: { $sum: "$total" } } }
        ])
        const rxToReview = await orderModel.countDocuments({ status: "Pending", rxRequired: true })
        const lowStock = await productModel.countDocuments({ isActive: true, stock: { $lt: 10 } })
        res.send({
            stats: {
                ordersToday: ordersToday,
                totalOrders: totalOrders,
                revenue: round3(revenue[0]?.total || 0),
                rxToReview: rxToReview,
                lowStock: lowStock
            }
        })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error !" })
    }
})


// ------------------------------------------------------------
// React pages
// ------------------------------------------------------------

// Any other page the browser asks for (/login, /admin, /cart ...) gets the React app, so React Router
// can show it. Without this, refreshing a page or opening a link to it gives "Cannot GET /login".
// This must stay below every API route.
PharmEasyApp.use((req, res, next) => {
    if (req.method == "GET" && req.accepts("html")) {
        return res.sendFile(path.join(__dirname, "client-dist", "index.html"), (err) => {
            if (err) next()
        })
    }
    next()
})
