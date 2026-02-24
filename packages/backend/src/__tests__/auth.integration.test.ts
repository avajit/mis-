import request from 'supertest';
import mongoose from 'mongoose';
import App from '../app';
import { User } from '../models/User.model';
import { Session } from '../models/Session.model';

const TEST_EMAIL = 'integration-test-auth@example.com';
const TEST_PASSWORD = 'Password123!';

let appInstance: App;
let server: any;

beforeAll(async () => {
    appInstance = new App();
    server = appInstance.app;

    // Wait for mongoose to be connected (App constructor handles it async)
    let retries = 10;
    while (mongoose.connection.readyState !== 1 && retries > 0) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        retries--;
    }

    if (mongoose.connection.readyState !== 1) {
        throw new Error('Failed to connect to MongoDB in tests');
    }
});

afterAll(async () => {
    try {
        await User.deleteMany({ email: TEST_EMAIL });
        await Session.deleteMany({});
    } catch (e) {
        console.warn('Cleanup failed:', e);
    }
    await mongoose.connection.close();
});

describe('Authentication Integration Tests', () => {
    let authToken: string;
    let refreshToken: string;
    let sessionId: string;

    beforeAll(async () => {
        // Clean up any leftover test data
        await User.deleteMany({ email: TEST_EMAIL });
        await Session.deleteMany({});

        // Create a test user with all required Teacher fields
        await User.create({
            email: TEST_EMAIL,
            password: TEST_PASSWORD,
            fullName: 'Integration Test Teacher',
            role: 'teacher',
            teacherId: 'T-INT-001',
            qualification: 'M.Sc',
            specialization: ['Science'],
            subjects: ['Physics'],
            joiningDate: new Date(),
            employmentType: 'permanent',
            experience: 3,
            address: '456 Integration Ave',
            city: 'TestCity',
            state: 'TestState',
            pincode: '654321',
            emergencyContact: '8888888888',
            isActive: true,
            isEmailVerified: false,
        });
    });

    it('SHOULD login successfully and create a session', async () => {
        const res = await request(server)
            .post('/api/auth/login')
            .send({
                email: TEST_EMAIL,
                password: TEST_PASSWORD,
            });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.token).toBeDefined();
        expect(res.body.data.refreshToken).toBeDefined();

        authToken = res.body.data.token;
        refreshToken = res.body.data.refreshToken;

        // Verify session was created in DB
        const session = await Session.findOne({ user: res.body.data.user.id });
        expect(session).toBeDefined();
        expect(session?.isValid).toBe(true);
        sessionId = session?._id.toString() || '';
    });

    it('SHOULD list active sessions', async () => {
        const res = await request(server)
            .get('/api/auth/sessions')
            .set('Authorization', `Bearer ${authToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
        expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('SHOULD refresh token successfully', async () => {
        const res2 = await request(server)
            .post('/api/auth/refresh-token')
            .set('Authorization', `Bearer ${authToken}`)
            .send({ refreshToken });

        expect(res2.status).toBe(200);
        expect(res2.body.success).toBe(true);
        expect(res2.body.data.token).toBeDefined();
    });

    it('SHOULD revoke a session', async () => {
        const res = await request(server)
            .delete(`/api/auth/sessions/${sessionId}`)
            .set('Authorization', `Bearer ${authToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);

        // Verify in DB
        const session = await Session.findById(sessionId);
        expect(session?.isValid).toBe(false);
    });

    it('SHOULD fail refresh after session revocation', async () => {
        const res = await request(server)
            .post('/api/auth/refresh-token')
            .set('Authorization', `Bearer ${authToken}`)
            .send({ refreshToken });

        // After session revocation, refreshToken should fail
        // because refreshToken now checks Session validity
        expect(res.status).toBeGreaterThanOrEqual(400);
    });
});
