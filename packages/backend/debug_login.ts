import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './src/models/User.model';
import { Student } from './src/models/Student.model';
import { Teacher } from './src/models/Teacher.model';
import { Class } from './src/models/Class.model';
import { AuthService } from './src/services/auth.service';
import connectDB from './src/config/database';

dotenv.config();

async function debugLogin() {
    await connectDB();
    const email = 'student10_1@school.com';
    const password = 'password123';

    try {
        console.log('Attempting login for:', email);
        // Mocking request object
        const mockReq: any = {
            ip: '127.0.0.1',
            headers: { 'user-agent': 'DiagnosticScript' }
        };
        const result = await AuthService.login(email, password, mockReq);
        console.log('Login successful:', JSON.stringify(result, null, 2));
    } catch (err: any) {
        console.error('LOGIN FAILED WITH ERROR:');
        console.error('Message:', err.message);
        console.error('Stack:', err.stack);
    }
    process.exit(0);
}

debugLogin();
