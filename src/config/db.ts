import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    mongoose.connect(process.env.MONGO_URI as string);
    console.log('MongoDB Connected Successfully');
  } catch (err) {
    console.error('MongoDB connection error.....!', err);
  }
};
