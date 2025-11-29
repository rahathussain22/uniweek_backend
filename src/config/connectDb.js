// config/db.js
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected to Uniweek database');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1); // Exit if DB connection fails
  }
};

mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to uniweek');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
});

export { connectDB };