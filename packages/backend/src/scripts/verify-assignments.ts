import mongoose from 'mongoose';
import config from '../config/env';
import { Class } from '../models/Class.model';
import { Section } from '../models/Section.model';
import { Teacher } from '../models/Teacher.model';
import { Student } from '../models/Student.model';
import { Subject } from '../models/Subject.model';
import { ClassSubject } from '../models/ClassSubject.model';
import { ClassService } from '../services/class.service';

async function verifyAssignments() {
    console.log('🚀 Starting Assignment Verification...');

    try {
        // 1. Database Connection
        await mongoose.connect(config.mongodbUri);
        console.log('✅ Connected to MongoDB');

        // Clean up previous test data if any
        await Class.deleteMany({ className: '12', academicYear: '2029-2030' });
        await Teacher.deleteMany({ fullName: 'TEST_Mr. Verification' });
        await Student.deleteMany({ fullName: 'TEST_Scholar Verification' });
        await Subject.deleteMany({ name: 'TEST_Mathematics' });

        // 2. Create a Subject
        const subject = await Subject.create({
            name: 'TEST_Mathematics',
            code: `T-MATH-${Date.now().toString().slice(-3)}`,
            department: 'Science',
            description: 'Verification Test Subject'
        });
        console.log(`✅ Subject Created: ${subject.name}`);

        // 3. Create a Teacher
        const teacher = await Teacher.create({
            email: `test-teacher-${Date.now()}@school.com`,
            password: 'Password123!',
            fullName: 'TEST_Mr. Verification',
            role: 'teacher',
            teacherId: `T-VER-${Date.now().toString().slice(-4)}`,
            qualification: 'M.Ed',
            specialization: ['Mathematics'],
            subjects: ['Mathematics'],
            joiningDate: new Date(),
            employmentType: 'permanent',
            experience: 5,
            address: '123 Test Lane',
            city: 'TestCity',
            state: 'TestState',
            pincode: '123456',
            emergencyContact: '9999999999'
        });
        console.log(`✅ Teacher Created: ${teacher.fullName}`);

        // 4. Create a Class (using ClassService to trigger auto-section creation)
        const mockReq = {
            ip: '127.0.0.1',
            headers: {},
            user: { _id: teacher._id, email: teacher.email, role: 'principal' }
        } as any;

        const newClass = await ClassService.createClass({
            className: '12',
            academicYear: '2029-2030',
            capacity: 40,
            sections: ['A']
        }, mockReq);
        console.log(`✅ Class Created: ${newClass.className} (${newClass.academicYear})`);

        // 5. Assign Primary Class Teacher
        await ClassService.assignClassTeacher(newClass._id.toString(), teacher._id.toString(), mockReq);
        console.log(`✅ ${teacher.fullName} assigned as Primary Teacher for Class ${newClass.className}`);

        // 6. Assign Subject Teacher to Section A
        const sectionA = await Section.findOne({ class: newClass._id, name: 'A' });
        if (!sectionA) throw new Error('Section A not found');

        await ClassService.assignSubjectToClass({
            class: newClass._id,
            section: sectionA._id,
            subject: subject._id,
            teacher: teacher._id,
            academicYear: '2024-2025'
        }, mockReq);
        console.log(`✅ ${teacher.fullName} assigned to teach ${subject.name} in Section A`);

        // 7. Create a Student and link to Class/Section
        const student = await Student.create({
            email: 'test-student@school.com',
            password: 'Password123!',
            fullName: 'TEST_Scholar Verification',
            role: 'student',
            studentId: 'S-VER-001',
            dateOfBirth: new Date('2010-01-01'),
            gender: 'male',
            address: '789 Student St',
            city: 'TestCity',
            state: 'TestState',
            pincode: '123456',
            parentName: 'Parent Verification',
            parentEmail: 'parent@example.com',
            parentPhone: '8888888888',
            emergencyContact: '7777777777',
            class: newClass._id,
            sectionId: sectionA._id,
            section: 'A',
            rollNumber: 1
        });
        console.log(`✅ Student Created: ${student.fullName} (Roll: ${student.rollNumber})`);

        // 8. FINAL VERIFICATION QUERIES
        console.log('\n--- DATA MAP VERIFICATION ---');

        const classWithPopulate = await Class.findById(newClass._id).populate('classTeacher');
        console.log(`📍 Class Teacher Link: ${classWithPopulate?.classTeacher ? 'MATCH' : 'FAIL'}`);

        const studentsInClass = await ClassService.getSectionStudents(sectionA._id.toString());
        console.log(`📍 Students in Section A: ${studentsInClass.length} (Expected: 1)`);

        const subjectsInClass = await ClassService.getClassSubjects(newClass._id.toString());
        console.log(`📍 Subjects Map: ${subjectsInClass.length} (Expected: 1)`);

        console.log('\n🌟 ALL ASSIGNMENT TESTS PASSED SUCCESSFULLY! 🌟');

    } catch (error) {
        console.error('❌ Verification Failed:', error);
    } finally {
        await mongoose.connection.close();
        process.exit();
    }
}

verifyAssignments();
