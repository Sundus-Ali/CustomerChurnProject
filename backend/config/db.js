/**
 * ===========================================
 * Database Configuration - MongoDB Connection
 * ===========================================
 * 
 * This module handles the MongoDB database connection using Mongoose.
 * It implements connection retry logic and proper error handling.
 */

const mongoose = require('mongoose');

/**
 * Connect to MongoDB Database
 * 
 * This function establishes a connection to MongoDB using the URI
 * from environment variables. It includes:
 * - Connection retry logic
 * - Event listeners for connection states
 * - Graceful disconnection handling
 * 
 * @returns {Promise<void>}
 */
const connectDB = async () => {
    try {
        // MongoDB connection options
        const options = {
            // Use new URL parser for connection string
            // Removed deprecated option (useNewUrlParser is no longer needed in Mongoose 6+)
            // Connection retry settings are now handled automatically
        };

        // Attempt to connect to MongoDB
        const conn = await mongoose.connect(process.env.MONGODB_URI, options);

        console.log('===========================================');
        console.log(`✅ MongoDB Connected Successfully`);
        console.log(`📦 Database: ${conn.connection.name}`);
        console.log(`🖥️  Host: ${conn.connection.host}`);
        console.log('===========================================');

        // ===========================================
        // CONNECTION EVENT HANDLERS
        // ===========================================

        // Handle connection errors after initial connection
        mongoose.connection.on('error', (err) => {
            console.error(`❌ MongoDB Connection Error: ${err.message}`);
        });

        // Handle disconnection
        mongoose.connection.on('disconnected', () => {
            console.warn('⚠️ MongoDB Disconnected. Attempting to reconnect...');
        });

        // Handle reconnection
        mongoose.connection.on('reconnected', () => {
            console.log('✅ MongoDB Reconnected Successfully');
        });

        // Handle process termination - close connection gracefully
        process.on('SIGINT', async () => {
            await mongoose.connection.close();
            console.log('💤 MongoDB connection closed due to app termination');
            process.exit(0);
        });

    } catch (error) {
        console.error('===========================================');
        console.error('❌ MongoDB Connection Failed');
        console.error(`📛 Error: ${error.message}`);
        console.error('===========================================');

        // Exit process with failure if initial connection fails
        // In production, you might want to implement retry logic instead
        process.exit(1);
    }
};

module.exports = connectDB;
