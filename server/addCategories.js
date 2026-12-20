// Adds the 8 starting categories to CategoriesTbl without touching any other data.
// Run once:  node addCategories.js   (safe to run again: existing categories are skipped)
import "dotenv/config"
import mongoose from "mongoose"
import categoryModel from "./models/category.js"
import defaultCategories from "./defaultCategories.js"

await mongoose.connect(process.env.MONGO_URL)
let added = 0
for (const category of defaultCategories) {
    if (!(await categoryModel.findOne({ categoryName: category.categoryName }))) {
        await categoryModel.create(category)
        added++
    }
}
console.log(`Added ${added} categories. CategoriesTbl now has ${await categoryModel.countDocuments()}.`)
await mongoose.disconnect()
