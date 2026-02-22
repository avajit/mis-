import PDFDocument from 'pdfkit';
import { IAttendance, IStudent } from '../types';
import { format } from 'date-fns';

export class ReportService {
    static async generateAttendanceReport(
        student: IStudent,
        attendance: IAttendance[],
        academicYear: string
    ): Promise<Buffer> {
        return new Promise((resolve, reject) => {
            const doc = new PDFDocument({ margin: 50 });
            const chunks: Buffer[] = [];

            doc.on('data', (chunk) => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', (err) => reject(err));

            // Header
            doc.fontSize(20).text('Attendance Report', { align: 'center' });
            doc.moveDown();
            doc.fontSize(12).text(`Academic Year: ${academicYear}`, { align: 'center' });
            doc.moveDown(2);

            // Student Info
            doc.fontSize(14).text('Student Details', { underline: true });
            doc.moveDown();
            doc.fontSize(11).text(`Name: ${student.fullName}`);
            doc.text(`Student ID: ${student.studentId}`);
            doc.text(`Class: ${student.className || 'N/A'}`);
            doc.text(`Section: ${student.section}`);
            doc.moveDown(2);

            // Stats Summary
            const present = attendance.filter(a => a.status === 'present').length;
            const absent = attendance.filter(a => a.status === 'absent').length;
            const late = attendance.filter(a => a.status === 'late').length;
            const leave = attendance.filter(a => a.status === 'leave').length;
            const total = attendance.length;
            const percentage = total > 0 ? ((present / total) * 100).toFixed(2) : '0';

            doc.fontSize(14).text('Attendance Summary', { underline: true });
            doc.moveDown();
            doc.fontSize(11).text(`Total Working Days: ${total}`);
            doc.text(`Present: ${present}`);
            doc.text(`Absent: ${absent}`);
            doc.text(`Late: ${late}`);
            doc.text(`Leave: ${leave}`);
            doc.text(`Attendance Percentage: ${percentage}%`);
            doc.moveDown(2);

            // Attendance Table
            doc.fontSize(14).text('Detailed Records', { underline: true });
            doc.moveDown();

            // Table Header
            const tableTop = doc.y;
            const col1 = 50;
            const col2 = 150;
            const col3 = 250;
            const col4 = 350;

            doc.fontSize(10).font('Helvetica-Bold');
            doc.text('Date', col1, tableTop);
            doc.text('Status', col2, tableTop);
            doc.text('Late (Min)', col3, tableTop);
            doc.text('Remarks', col4, tableTop);

            doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();
            doc.font('Helvetica');

            let currentY = tableTop + 25;
            attendance.forEach((record) => {
                // Simple page management
                if (currentY > 700) {
                    doc.addPage();
                    currentY = 50;
                }

                doc.text(format(new Date(record.date), 'yyyy-MM-dd'), col1, currentY);
                doc.text(record.status.toUpperCase(), col2, currentY);
                doc.text(record.lateMinutes?.toString() || '-', col3, currentY);
                doc.text(record.remarks || '-', col4, currentY, { width: 200 });

                currentY += 20;
            });

            doc.end();
        });
    }
}
