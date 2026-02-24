import mongoose from 'mongoose';
import { AuthService } from '../services/auth.service';
import { User } from '../models/User.model';
import config from '../config/env';

const TEST_EMAIL = 'unit-test-auth@example.com';

describe('AuthService Unit Tests', () => {
    let userId: string;

    beforeAll(async () => {
        if (mongoose.connection.readyState !== 1) {
            await mongoose.connect(config.mongodbUri);
        }
        await User.deleteMany({ email: TEST_EMAIL });
    });

    afterAll(async () => {
        await User.deleteMany({ email: TEST_EMAIL });
        await mongoose.connection.close();
    });

    it('SHOULD create a user and generate verification token', async () => {
        const user = await User.create({
            email: TEST_EMAIL,
            password: 'Password123!',
            fullName: 'Unit Test Teacher',
            role: 'teacher',
            teacherId: 'T-UNIT-001',
            qualification: 'M.Sc',
            specialization: ['Math'],
            subjects: ['Mathematics'],
            joiningDate: new Date(),
            employmentType: 'permanent',
            experience: 5,
            address: '123 Test St',
            city: 'TestCity',
            state: 'TestState',
            pincode: '123456',
            emergencyContact: '9999999999',
        });
        userId = user._id.toString();

        const token = await AuthService.generateVerificationToken(userId);
        expect(token).toBeDefined();
        expect(typeof token).toBe('string');

        const updatedUser = await User.findById(userId);
        expect(updatedUser?.emailVerificationToken).toBeDefined();
        expect(updatedUser?.isEmailVerified).toBe(false);
    });

    it('SHOULD verify email successfully', async () => {
        const rawToken = await AuthService.generateVerificationToken(userId);

        await AuthService.verifyEmail(rawToken);

        const verifiedUser = await User.findById(userId);
        expect(verifiedUser?.isEmailVerified).toBe(true);
        expect(verifiedUser?.emailVerificationToken).toBeUndefined();
    });
});
