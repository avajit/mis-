
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './src/models/User.model';
import { Student } from './src/models/Student.model';
import connectDB from './src/config/database';

dotenv.config();

async function checkStudentDetail() {
    await connectDB();
    const email = 'student10_1@school.com';
    const user = await User.findOne({ email });
    if (user) {
        console.log('User found as User model:', user.id, user.role);
        try {
            const student = await Student.findById(user.id).populate('class', 'className');
            console.log('Student found as Student model:', student ? 'YES' : 'NO');
            if (student) {
                console.log('Student details:', JSON.stringify(student, null, 2));
            }
        } catch (err: any) {
            console.error('Error finding student by ID:', err.message);
            console.error(err);
        }
    } else {
        console.log('User not found');
    }
    process.exit(0);
}

checkStudentDetail();
