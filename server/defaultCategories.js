// The starting categories, used by seed.js and by index.js when CategoriesTbl is empty
const defaultCategories = [
    { categoryName: "Pain relief", description: "Paracetamol, ibuprofen and more", sortOrder: 1, rxRequired: false },
    { categoryName: "Vitamins", description: "Daily vitamins and supplements", sortOrder: 2, rxRequired: false },
    { categoryName: "Prescription", description: "Upload your prescription to order", sortOrder: 3, rxRequired: true },
    { categoryName: "Skincare", description: "Cleansers, sunscreen and creams", sortOrder: 4, rxRequired: false },
    { categoryName: "Cold & flu", description: "Lozenges, syrups and sprays", sortOrder: 5, rxRequired: false },
    { categoryName: "Devices", description: "Thermometers and monitors", sortOrder: 6, rxRequired: false },
    { categoryName: "Baby care", description: "Diapers, wipes and feeding", sortOrder: 7, rxRequired: false },
    { categoryName: "First aid", description: "Plasters, bandages and antiseptics", sortOrder: 8, rxRequired: false }
]

export default defaultCategories
