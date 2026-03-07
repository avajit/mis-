import { Admission, AdmissionStatus } from '../models/Admission.model';
import { Student } from '../models/Student.model';
import { User } from '../models/User.model';
import { UserRole } from '../types';
import { ApiError } from '../utils/ApiError';
import bcrypt from 'bcryptjs';

export class AdmissionService {
    /**
     * Create New Application
     */
    static async createApplication(data: any) {
        const count = await Admission.countDocuments();
        const applicationId = `ADM-${new Date().getFullYear()}-${(count + 1).toString().padStart(4, '0')}`;

        const admission = await Admission.create({
            ...data,
            applicationId
        });
        return admission;
    }

    /**
     * Get All Applications with filters
     */
    static async getApplications(filters: any = {}) {
        const applications = await Admission.find(filters).sort({ createdAt: -1 });
        return applications;
    }

    /**
     * Update Application Status
     */
    static async updateStatus(id: string, status: AdmissionStatus, remarks?: string) {
        const application = await Admission.findById(id);
        if (!application) throw new ApiError(404, 'Application not found');

        application.status = status;
        if (remarks) application.remarks = remarks;

        // If status is ADMITTED, automatically create a student record
        if (status === AdmissionStatus.ADMITTED && application.status !== AdmissionStatus.ADMITTED) {
            await this.convertToStudent(application);
        }

        await application.save();
        return application;
    }

    /**
     * Convert Approved Application to Student
     */
    private static async convertToStudent(application: any) {
        // Check if user already exists
        const existingUser = await User.findOne({ email: application.email });
        if (existingUser) return;

        // Create User first
        const password = Math.random().toString(36).slice(-8); // Random temporary password
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            email: application.email,
            password: hashedPassword,
            role: UserRole.STUDENT,
            fullName: application.fullName,
            isActive: true
        });

        // Create Student record
        await Student.create({
            _id: user._id,
            studentId: `STU-${application.applicationId.split('-').pop()}`,
            fullName: application.fullName,
            dateOfBirth: application.dateOfBirth,
            gender: application.gender,
            address: application.address,
            parentName: application.parentName,
            parentEmail: application.email, // Using applicant email as fallback
            parentPhone: application.parentPhone,
            class: application.gradeApplied, // Assuming gradeApplied maps to a class ID or name
            section: 'A', // Default section
            admissionDate: new Date(),
            rollNumber: 0 // To be assigned by principal
        });

        console.log(`Generated student account for ${application.fullName}. Temp Password: ${password}`);
        // In a real system, send email here
    }
}
