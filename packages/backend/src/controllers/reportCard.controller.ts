import { Request, Response } from 'express';
import { ReportCardService } from '../services/reportCard.service';
import { ReportCard } from '../models/ReportCard.model';
import { ApiError } from '../utils/ApiError';

export class ReportCardController {
    /**
     * GENERATE REPORT CARD
     */
    static async generate(req: Request, res: Response) {
        const { studentId, examName, academicYear, term } = req.body;

        if (!studentId || !examName || !academicYear || !term) {
            throw new ApiError(400, 'All fields are required');
        }

        const report = await ReportCardService.generateReportCard(studentId, examName, academicYear, term);

        res.status(201).json({
            success: true,
            message: 'Report card generated successfully',
            data: report
        });
    }

    /**
     * GET STUDENT REPORT CARDS
     */
    static async getStudentReports(req: Request, res: Response) {
        const { studentId } = req.params;
        const { academicYear } = req.query;

        const query: any = { student: studentId };
        if (academicYear) query.academicYear = academicYear;

        // Students can only see published reports
        if (req.user?.role === 'student') {
            query.status = 'published';
        }

        const reports = await ReportCard.find(query).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: reports
        });
    }

    /**
     * DOWNLOAD PDF
     */
    static async downloadPDF(req: Request, res: Response) {
        const { id } = req.params;

        const report = await ReportCard.findById(id);
        if (!report) throw new ApiError(404, 'Report card not found');

        if (req.user?.role === 'student' && report.status !== 'published') {
            throw new ApiError(403, 'Report card is not yet published');
        }

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=ReportCard_${id}.pdf`);

        await ReportCardService.generatePDF(id, res);
    }

    /**
     * UPDATE STATUS (Draft/Published)
     */
    static async updateStatus(req: Request, res: Response) {
        const { id } = req.params;
        const { status, teacherRemarks } = req.body;

        const report = await ReportCard.findByIdAndUpdate(
            id,
            {
                status,
                teacherRemarks,
                publishedAt: status === 'published' ? new Date() : undefined
            },
            { new: true }
        );

        if (!report) throw new ApiError(404, 'Report card not found');

        res.status(200).json({
            success: true,
            message: `Report card ${status} successfully`,
            data: report
        });
    }
}
