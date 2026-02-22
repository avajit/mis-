
import mongoose from 'mongoose';
import connectDB from './src/config/database';
import { User } from './src/models/User.model';
import { AuthService } from './src/services/auth.service';
import { UserRole } from './src/types';

async function simulateLogin() {
    await connectDB();

    const email = 'student10_1@school.com';
    const password = 'password123';

    console.log('--- Simulating Login for:', email, '---');

    try {
        // 1. Find user like AuthService.login does
        const user = await User.findOne({ email }).select('+password +loginAttempts +lockUntil');
        if (!user) {
            console.log('❌ User not found');
            process.exit(1);
        }
        console.log('✅ User found. Role:', user.role);

        // 2. Compare password
        const isPasswordValid = await user.comparePassword(password);
        console.log('✅ Password valid:', isPasswordValid);

        // 3. Call AuthService.login directly
        const mockReq: any = {
            ip: '127.0.0.1',
            headers: { 'user-agent': 'SimulationScript' },
            session: {}
        };
        const result = await AuthService.login(email, password, mockReq);
        console.log('✅ AuthService.login result:', JSON.stringify(result, null, 2));

        if (!result.user.id || result.user.id === '') {
            console.log('❌ ERROR: userDetails.id is empty!');
        } else {
            console.log('✅ userDetails.id is correct:', result.user.id);
        }

    } catch (err: any) {
        console.error('❌ Login failed with error:', err.message);
        console.error(err.stack);
    }

    process.exit(0);
}

simulateLogin();
