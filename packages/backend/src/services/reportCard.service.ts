import { ReportCard } from '../models/ReportCard.model';
import { Result } from '../models/Result.model';
import { Student } from '../models/Student.model';
import { Attendance } from '../models/Attendance.model';
import { ApiError } from '../utils/ApiError';
import { ExamTerm, AttendanceStatus } from '../types';
import PDFDocument from 'pdfkit';
import { Response } from 'express';

export class ReportCardService {
    /**
     * GENERATE REPORT CARD DATA
     */
    static async generateReportCard(studentId: string, examName: string, academicYear: string, term: ExamTerm) {
        // 1. Fetch all results for this student, exam, and year
        const results = await Result.find({ student: studentId, examName, academicYear });
        if (results.length === 0) {
            throw new ApiError(404, 'No results found for this student and exam');
        }

        // 2. Fetch student and class info
        const student = await Student.findById(studentId);
        if (!student) throw new ApiError(404, 'Student not found');

        // 3. Calculate totals and grades
        let totalMarks = 0;
        let obtainedMarks = 0;
        const reportResults = results.map(r => {
            totalMarks += r.totalMarks;
            obtainedMarks += r.marksObtained;
            return {
                subject: r.subject,
                marksObtained: r.marksObtained,
                totalMarks: r.totalMarks,
                grade: r.grade,
                remarks: r.remarks
            };
        });

        const percentage = (obtainedMarks / totalMarks) * 100;
        const overallGrade = this.calculateGrade(percentage);

        // 4. Fetch attendance stats
        const attendance = await Attendance.find({
            student: studentId,
            academicYear // Assuming academicYear is in Attendance model or needs date range
            // For now, let's simplify or skip if complex
        });

        const attendanceDays = attendance.filter(a => a.status === AttendanceStatus.PRESENT).length;
        const totalAttendanceDays = attendance.length;

        // 5. Create or update ReportCard
        const reportCardData = {
            student: studentId,
            class: student.class,
            academicYear,
            examName,
            term,
            results: reportResults,
            totalMarks,
            obtainedMarks,
            percentage,
            overallGrade,
            attendanceDays,
            totalAttendanceDays,
            status: 'draft'
        };

        return await ReportCard.findOneAndUpdate(
            { student: studentId, examName, academicYear },
            reportCardData,
            { upsert: true, new: true }
        );
    }

    /**
     * GET PDF STREAM
     */
    static async generatePDF(reportId: string, res: Response) {
        const report = await ReportCard.findById(reportId)
            .populate('student', 'fullName rollNumber studentId')
            .populate('class', 'className');

        if (!report) throw new ApiError(404, 'Report card not found');

        const doc = new PDFDocument({ margin: 50 });

        // Header
        doc.fontSize(20).text('SCHOOL MANAGEMENT SYSTEM', { align: 'center' });
        doc.fontSize(16).text('OFFICIAL PROGRESS REPORT', { align: 'center' });
        doc.moveDown();

        // Student Info
        const student = report.student as any;
        const classData = report.class as any;

        doc.fontSize(12).text(`Student Name: ${student.fullName}`);
        doc.text(`Student ID: ${student.studentId}`);
        doc.text(`Class: ${classData.className}`);
        doc.text(`Exam: ${report.examName} (${report.academicYear})`);
        doc.moveDown();

        // Results Table Header
        const tableTop = 250;
        doc.font('Helvetica-Bold');
        this.generateTableRow(doc, tableTop, 'Subject', 'Marks', 'Total', 'Grade');
        this.generateHr(doc, tableTop + 20);
        doc.font('Helvetica');

        // Results Table Rows
        let rowY = tableTop + 30;
        report.results.forEach(result => {
            this.generateTableRow(doc, rowY, result.subject, result.marksObtained.toString(), result.totalMarks.toString(), result.grade);
            rowY += 20;
        });

        this.generateHr(doc, rowY);
        rowY += 10;
        doc.font('Helvetica-Bold');
        this.generateTableRow(doc, rowY, 'TOTAL', report.obtainedMarks.toString(), report.totalMarks.toString(), report.overallGrade);

        doc.moveDown(2);
        doc.fontSize(14).text(`Percentage: ${report.percentage.toFixed(2)}%`);
        doc.text(`Overall Grade: ${report.overallGrade}`);
        doc.moveDown();

        if (report.teacherRemarks) {
            doc.fontSize(12).text(`Teacher Remarks: ${report.teacherRemarks}`);
        }

        doc.end();
        doc.pipe(res);
    }

    // Helpers
    private static calculateGrade(percentage: number): string {
        if (percentage >= 90) return 'A+';
        if (percentage >= 80) return 'A';
        if (percentage >= 70) return 'B';
        if (percentage >= 60) return 'C';
        if (percentage >= 50) return 'D';
        return 'F';
    }

    private static generateTableRow(doc: any, y: number, c1: string, c2: string, c3: string, c4: string) {
        doc.text(c1, 50, y)
            .text(c2, 250, y, { width: 90, align: 'right' })
            .text(c3, 350, y, { width: 90, align: 'right' })
            .text(c4, 450, y, { width: 90, align: 'right' });
    }

    private static generateHr(doc: any, y: number) {
        doc.strokeColor('#aaaaaa')
            .lineWidth(1)
            .moveTo(50, y)
            .lineTo(550, y)
            .stroke();
    }
}
