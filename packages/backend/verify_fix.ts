
import mongoose from 'mongoose';
import connectDB from './src/config/database';
import { Attendance } from './src/models/Attendance.model';
import { User } from './src/models/User.model';

async function verifyFix() {
    await connectDB();

    // Find a sample student
    const student = await User.findOne({ role: 'student' });
    if (!student) {
        console.error('No student found in database');
        process.exit(1);
    }

    const studentId = student._id.toString();
    console.log('Testing aggregation for student:', studentId);

    // The problematic aggregation from AttendanceController.getAttendanceStats
    const aggregation = await Attendance.aggregate([
        { $match: { student: new mongoose.Types.ObjectId(studentId) } },
        {
            $group: {
                _id: null,
                totalDays: { $sum: 1 },
                presentDays: {
                    $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] },
                },
                absentDays: {
                    $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] },
                },
                lateDays: {
                    $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] },
                },
                leaveDays: {
                    $sum: { $cond: [{ $eq: ['$status', 'leave'] }, 1, 0] },
                },
            },
        },
    ]);

    console.log('Aggregation result:', JSON.stringify(aggregation, null, 2));

    if (aggregation.length > 0 || (await Attendance.countDocuments({ student: studentId })) === 0) {
        console.log('✅ Fix verified: Aggregation returned results (or student has 0 records, but match worked).');
    } else {
        console.error('❌ Fix failed: Aggregation returned empty array despite student having attendance records.');
    }

    process.exit(0);
}

verifyFix();
