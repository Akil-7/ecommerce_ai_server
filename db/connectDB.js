const mongoose = require('mongoose');

/**
 * Connect to MongoDB Database
 * Supports both local MongoDB and MongoDB Atlas
 * @returns {Promise<void>}
 */
const connectDB = async () => {
  try {
    // Connection options for better stability
    const options = {
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    };

    const conn = await mongoose.connect(process.env.MONGODB_URI, options);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📁 Database Name: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ Database Connection Error: ${error.message}`);
    
    // Provide helpful error messages for common issues
    if (error.message.includes('ECONNREFUSED')) {
      console.error('💡 Tip: Make sure MongoDB is running or check your connection string');
    }
    if (error.message.includes('authentication failed')) {
      console.error('💡 Tip: Check your username and password in the connection string');
    }
    if (error.message.includes('IP')) {
      console.error('💡 Tip: Add your IP address to MongoDB Atlas Network Access whitelist');
    }
    
    process.exit(1);
  }
};

/**
 * Disconnect from MongoDB Database
 * @returns {Promise<void>}
 */
const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB Disconnected');
  } catch (error) {
    console.error(`Database Disconnection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = { connectDB, disconnectDB };
