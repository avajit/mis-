
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './src/models/User.model';
import connectDB from './src/config/database';

dotenv.config();

async function checkStudent() {
    await connectDB();
    const email = 'student10_1@school.com';
    const user = await User.findOne({ email }).select('+password');
    if (user) {
        console.log('User found:', JSON.stringify(user, null, 2));
    } else {
        console.log('User NOT found with email:', email);
        const count = await User.countDocuments({ role: 'student' });
        console.log('Total students in DB:', count);
        const sample = await User.findOne({ role: 'student' });
        console.log('Sample student in DB:', sample);
    }
    process.exit(0);
}

checkStudent();
