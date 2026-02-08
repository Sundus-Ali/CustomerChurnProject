/**
 * Database Seeder
 * Imports data from Excel/CSV files into MongoDB
 * 
 * Usage:
 *   Import data: npm run seed
 *   Delete data: npm run seed:destroy
 */

const mongoose = require('mongoose')
const fs = require('fs')
const path = require('path')
const dotenv = require('dotenv')
const bcrypt = require('bcryptjs')
const XLSX = require('xlsx')

// Load env vars
dotenv.config()

// Load models
const User = require('./models/User')
const Customer = require('./models/Customer')

// Connect to database
const connectDB = async () => {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/telco_churn_db')
    console.log(`MongoDB Connected: ${conn.connection.host}`)
}

// Parse Excel file (.xlsx)
const parseExcel = (filePath) => {
    if (!fs.existsSync(filePath)) {
        console.log(`File not found: ${filePath}`)
        return []
    }

    try {
        const workbook = XLSX.readFile(filePath)
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const data = XLSX.utils.sheet_to_json(worksheet)
        console.log(`✓ Parsed ${data.length} rows from Excel file`)
        return data
    } catch (error) {
        console.error(`Error parsing Excel file: ${error.message}`)
        return []
    }
}

// Parse CSV file (fallback)
const parseCSV = (filePath) => {
    if (!fs.existsSync(filePath)) {
        console.log(`File not found: ${filePath}`)
        return []
    }

    const content = fs.readFileSync(filePath, 'utf-8')
    const lines = content.split('\n').filter(line => line.trim())

    if (lines.length < 2) return []

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
    const data = []

    for (let i = 1; i < lines.length; i++) {
        const values = []
        let current = ''
        let inQuotes = false

        for (const char of lines[i]) {
            if (char === '"') {
                inQuotes = !inQuotes
            } else if (char === ',' && !inQuotes) {
                values.push(current.trim())
                current = ''
            } else {
                current += char
            }
        }
        values.push(current.trim())

        if (values.length === headers.length) {
            const row = {}
            headers.forEach((header, index) => {
                row[header] = values[index]?.replace(/"/g, '') || ''
            })
            data.push(row)
        }
    }

    return data
}

// Calculate risk level (using telco_churn_test.xlsx column names)
const calculateRiskLevel = (row) => {
    let riskScore = 0

    if (row['Contract'] === 'Month-to-month') riskScore += 30
    if (parseInt(row['Tenure Months']) < 12) riskScore += 20
    if (parseFloat(row['Monthly Charges']) > 70) riskScore += 15
    if (row['Internet Service'] === 'Fiber optic') riskScore += 10
    if (row['Tech Support'] === 'No') riskScore += 10
    if (row['Online Security'] === 'No') riskScore += 10
    if (row['Paperless Billing'] === 'Yes') riskScore += 5

    if (riskScore >= 60) return 'critical'
    if (riskScore >= 40) return 'high'
    if (riskScore >= 20) return 'medium'
    return 'low'
}

// Transform Excel row to Customer document (using telco_churn_test.xlsx column names)
const transformToCustomer = (row) => {
    const churnLabel = row['Churn Label'] || 'No'

    return {
        customerId: row['CustomerID'] || `CUST-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        gender: row['Gender'] || 'Unknown',
        seniorCitizen: row['Senior Citizen'] === '1' || row['Senior Citizen'] === 'Yes',
        partner: row['Partner'] || 'No',
        dependents: row['Dependents'] || 'No',
        tenure: parseInt(row['Tenure Months']) || 0,

        phoneService: row['Phone Service'] || 'No',
        multipleLines: row['Multiple Lines'] || 'No',

        internetService: row['Internet Service'] || 'No',
        onlineSecurity: row['Online Security'] || 'No',
        onlineBackup: row['Online Backup'] || 'No',
        deviceProtection: row['Device Protection'] || 'No',
        techSupport: row['Tech Support'] || 'No',
        streamingTV: row['Streaming TV'] || 'No',
        streamingMovies: row['Streaming Movies'] || 'No',

        contract: row['Contract'] || 'Month-to-month',
        paperlessBilling: row['Paperless Billing'] || 'No',
        paymentMethod: row['Payment Method'] || 'Electronic check',
        monthlyCharges: parseFloat(row['Monthly Charges']) || 0,
        totalCharges: parseFloat(row['Total Charges']) || 0,

        churn: churnLabel,
        churnStatus: churnLabel === 'Yes' ? 'churned' : 'active',
        churnRisk: calculateRiskLevel(row),

        // Churn analytics from telco_churn_test.xlsx
        churnScore: parseInt(row['Churn Score']) || 0,
        churnValue: parseInt(row['Churn Value']) || 0,
        churnReason: row['Churn Reason'] || '',
        cltv: parseInt(row['CLTV']) || 0,

        // Location data from telco_churn_test.xlsx
        country: row['Country'] || 'United States',
        state: row['State'] || '',
        city: row['City'] || '',
        zipCode: parseInt(row['Zip Code']) || 0,
        latitude: parseFloat(row['Latitude']) || 0,
        longitude: parseFloat(row['Longitude']) || 0,
        latLong: row['Lat Long'] || '',

        // Additional
        count: parseInt(row['Count']) || 1
    }
}

// Import data
const importData = async () => {
    try {
        await connectDB()

        // Create default admin user
        const adminExists = await User.findOne({ email: 'admin@telco.com' })
        if (!adminExists) {
            await User.create({
                name: 'Admin User',
                email: 'admin@telco.com',
                password: 'admin123',
                role: 'admin'
            })
            console.log('✓ Created admin user (admin@telco.com / admin123)')
        }

        // Check for telco_churn_test.xlsx (primary source from prediction folder)
        const xlsxPath = path.join(__dirname, '..', 'ml_pipeline', 'datasets', 'prediction', 'telco_churn_test.xlsx')

        let customerData = []
        let sourceFile = ''

        if (fs.existsSync(xlsxPath)) {
            // Use Excel file from prediction folder (primary)
            console.log('📂 Found telco_churn_test.xlsx')
            customerData = parseExcel(xlsxPath)
            sourceFile = 'telco_churn_test.xlsx'
        }

        if (customerData.length > 0) {
            // Clear existing customers
            await Customer.deleteMany()
            console.log('✓ Cleared existing customers')

            // Transform and insert
            const customers = customerData.map(transformToCustomer)
            await Customer.insertMany(customers)
            console.log(`✓ Imported ${customers.length} customers from ${sourceFile} to MongoDB`)

            // Show stats
            const stats = {
                total: customers.length,
                churned: customers.filter(c => c.churn === 'Yes').length,
                active: customers.filter(c => c.churn === 'No').length,
                highRisk: customers.filter(c => c.churnRisk === 'high' || c.churnRisk === 'critical').length
            }
            console.log('\n📊 Import Summary:')
            console.log(`   Total Customers: ${stats.total}`)
            console.log(`   Churned: ${stats.churned} (${(stats.churned / stats.total * 100).toFixed(1)}%)`)
            console.log(`   Active: ${stats.active}`)
            console.log(`   High Risk: ${stats.highRisk}`)
        } else {
            console.log('\n⚠️  No dataset found. Please add the file:')
            console.log(`   ${xlsxPath}`)
            console.log('\n   Then run: npm run seed')
        }

        console.log('\n✅ Seeding complete!')
        process.exit()
    } catch (err) {
        console.error('Error:', err)
        process.exit(1)
    }
}

// Delete data
const deleteData = async () => {
    try {
        await connectDB()

        await Customer.deleteMany()
        console.log('✓ Deleted all customers')

        console.log('✅ Data deleted!')
        process.exit()
    } catch (err) {
        console.error('Error:', err)
        process.exit(1)
    }
}

// Parse command line args
if (process.argv[2] === '-d' || process.argv[2] === '--destroy') {
    deleteData()
} else {
    importData()
}
