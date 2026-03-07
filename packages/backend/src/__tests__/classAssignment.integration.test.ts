import request from 'supertest';
import mongoose from 'mongoose';
import App from '../app';
import { Class } from '../models/Class.model';
import { Section } from '../models/Section.model';
import { Teacher } from '../models/Teacher.model';
import { Student } from '../models/Student.model';
import { Subject } from '../models/Subject.model';

let appInstance: App;
let server: any;

const TEST_PRINCIPAL_AUTH = { email: 'principal@school.com', password: 'password123' };

beforeAll(async () => {
    appInstance = new App();
    server = appInstance.app;

    // Give time for DB and bootstrap
    let retries = 10;
    while (mongoose.connection.readyState !== 1 && retries > 0) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        retries--;
    }
});

afterAll(async () => {
    // Cleanup using regex
    await Class.deleteMany({ className: { $regex: '^TEST_' } });
    await Teacher.deleteMany({ fullName: { $regex: '^TEST_' } });
    await Student.deleteMany({ fullName: { $regex: '^TEST_' } });
    await Subject.deleteMany({ name: { $regex: '^TEST_' } });
    await mongoose.connection.close();
});

describe('Class & Teacher Assignment Logic', () => {
    let authToken: string;
    let testTeacherId: string;
    let testClassId: string;
    let testSectionId: string;
    let testSubjectId: string;

    beforeAll(async () => {
        // Login as Principal to get token
        const res = await request(server)
            .post('/api/auth/login')
            .send(TEST_PRINCIPAL_AUTH);

        authToken = res.body.data.token;

        // Cleanup any leftover from failed runs
        await Class.deleteMany({ className: 'TEST_12' });
    });

    it('SHOULD create a teacher successfully', async () => {
        const res = await request(server)
            .post('/api/users/teachers')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                email: 'jest-teacher@example.com',
                password: 'Password123!',
                fullName: 'TEST_Jest Teacher',
                teacherId: 'T-JEST-001',
                qualification: 'PhD',
                specialization: ['Science'],
                subjects: ['Physics'],
                joiningDate: new Date(),
                employmentType: 'permanent',
                experience: 10,
                address: '123 Jest St',
                city: 'TestCity',
                state: 'TestState',
                pincode: '123456',
                emergencyContact: '9999999999'
            });

        expect(res.status).toBe(201);
        testTeacherId = res.body.data._id;
    });

    it('SHOULD create a class with auto-sections', async () => {
        const res = await request(server)
            .post('/api/classes')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                className: '12',
                academicYear: '2025-2026',
                sections: ['A', 'B'],
                capacity: 30
            });

        expect(res.status).toBe(201);
        testClassId = res.body.data._id;

        // Verify sections created in DB
        const sections = await Section.find({ class: testClassId });
        expect(sections.length).toBe(2);
        testSectionId = sections.find(s => s.name === 'A')?._id.toString() || '';
    });

    it('SHOULD assign a primary teacher to class', async () => {
        const res = await request(server)
            .post(`/api/classes/${testClassId}/assign-class-teacher`)
            .set('Authorization', `Bearer ${authToken}`)
            .send({ teacherId: testTeacherId });

        expect(res.status).toBe(200);

        // Verify via class fetch
        const classRes = await request(server)
            .get(`/api/classes/${testClassId}`)
            .set('Authorization', `Bearer ${authToken}`);

        expect(classRes.body.data.classTeacher._id).toBe(testTeacherId);
    });

    it('SHOULD map a teacher to a subject', async () => {
        // Create subject first
        const sub = await Subject.create({
            name: 'TEST_Physics',
            code: 'T-PHY-101',
            department: 'Science'
        });
        testSubjectId = sub._id.toString();

        const res = await request(server)
            .post('/api/class-subjects')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                class: testClassId,
                section: testSectionId,
                subject: testSubjectId,
                teacher: testTeacherId,
                academicYear: '2025-2026'
            });

        expect(res.status).toBe(201);
    });

    it('SHOULD fetch all subjects with teachers for a class', async () => {
        const res = await request(server)
            .get(`/api/classes/${testClassId}/subjects`)
            .set('Authorization', `Bearer ${authToken}`);

        expect(res.status).toBe(200);
        expect(res.body.data.length).toBeGreaterThanOrEqual(1);
        expect(res.body.data[0].teacher.fullName).toBe('TEST_Jest Teacher');
    });

    it('SHOULD create and assign a student', async () => {
        const res = await request(server)
            .post('/api/users/students')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                email: 'jest-student@example.com',
                password: 'Password123!',
                fullName: 'TEST_Jest Student',
                studentId: 'S-JEST-001',
                dateOfBirth: '2010-01-01',
                gender: 'female',
                address: '456 Jest Ln',
                city: 'TestCity',
                state: 'TestState',
                pincode: '123456',
                parentName: 'Jest Parent',
                parentEmail: 'parent@jest.com',
                parentPhone: '8888888888',
                emergencyContact: '7777777777',
                class: testClassId,
                section: 'A',
                rollNumber: 10
            });

        expect(res.status).toBe(201);
    });

    it('SHOULD fetch students by class/section', async () => {
        const res = await request(server)
            .get(`/api/classes/${testClassId}/students`) // Using the route we verified earlier
            .set('Authorization', `Bearer ${authToken}`);

        expect(res.status).toBe(200);
        expect(res.body.data.some((s: any) => s.fullName === 'TEST_Jest Student')).toBe(true);
    });
});
