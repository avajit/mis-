import { Request, Response } from 'express';
import { AcademicService } from '../services/academic.service';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';

export class AcademicController {
    /**
     * ASSIGNMENTS
     */
    static createAssignment = asyncHandler(async (req: Request, res: Response) => {
        const assignment = await AcademicService.createAssignment(req.body, req);
        res.status(201).json({
            success: true,
            statusCode: 201,
            data: assignment,
            message: 'Assignment created successfully',
            timestamp: new Date().toISOString(),
        });
    });

    static getAssignments = asyncHandler(async (req: Request, res: Response) => {
        const { classId, section, teacherId } = req.query;

        if (teacherId) {
            const assignments = await AcademicService.getTeacherAssignments(teacherId as string);
            return res.status(200).json({
                success: true,
                statusCode: 200,
                data: assignments,
                timestamp: new Date().toISOString(),
            });
        }

        if (classId) {
            const assignments = await AcademicService.getStudentAssignments(classId as string, (section as string) || '');
            return res.status(200).json({
                success: true,
                statusCode: 200,
                data: assignments,
                timestamp: new Date().toISOString(),
            });
        }

        // Fallback to current user if teacher
        const assignments = await AcademicService.getTeacherAssignments((req as any).user._id);
        return res.status(200).json({
            success: true,
            statusCode: 200,
            data: assignments,
            timestamp: new Date().toISOString(),
        });
    });

    static updateAssignment = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const assignment = await AcademicService.updateAssignment(id, (req as any).user._id, req.body, req);
        res.status(200).json({
            success: true,
            statusCode: 200,
            data: assignment,
            message: 'Assignment updated successfully',
            timestamp: new Date().toISOString(),
        });
    });

    static deleteAssignment = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await AcademicService.deleteAssignment(id, (req as any).user._id);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: 'Assignment deleted successfully',
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * RESULTS
     */
    static createResult = asyncHandler(async (req: Request, res: Response) => {
        const result = await AcademicService.createResult(req.body);
        res.status(201).json({
            success: true,
            statusCode: 201,
            data: result,
            message: 'Result published successfully',
            timestamp: new Date().toISOString(),
        });
    });

    static bulkCreateResults = asyncHandler(async (req: Request, res: Response) => {
        const results = await AcademicService.bulkCreateResults(req.body, req);
        res.status(201).json({
            success: true,
            statusCode: 201,
            data: results,
            message: `${results.length} results created successfully`,
            timestamp: new Date().toISOString(),
        });
    });

    static getResults = asyncHandler(async (req: Request, res: Response) => {
        const { studentId } = req.params;
        const results = await AcademicService.getStudentResults(studentId);
        res.status(200).json({
            success: true,
            statusCode: 200,
            data: results,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * TIMETABLE
     */
    static updateTimetable = asyncHandler(async (req: Request, res: Response) => {
        const timetable = await AcademicService.updateTimetable(req.body, req);
        res.status(200).json({
            success: true,
            statusCode: 200,
            data: timetable,
            message: 'Timetable updated successfully',
            timestamp: new Date().toISOString(),
        });
    });

    static getTimetable = asyncHandler(async (req: Request, res: Response) => {
        const { classId, section } = req.query;
        if (!classId || !section) {
            throw new ApiError(400, 'Class ID and section are required');
        }
        const timetable = await AcademicService.getStudentTimetable(classId as string, section as string);
        res.status(200).json({
            success: true,
            statusCode: 200,
            data: timetable,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * MATERIALS
     */
    static uploadMaterial = asyncHandler(async (req: Request, res: Response) => {
        const material = await AcademicService.uploadMaterial(req.body, req);
        res.status(201).json({
            success: true,
            statusCode: 201,
            data: material,
            message: 'Study material uploaded successfully',
            timestamp: new Date().toISOString(),
        });
    });

    static getMaterials = asyncHandler(async (req: Request, res: Response) => {
        const { classId, subject } = req.query;
        // If no classId provided, return teacher's own materials
        if (!classId) {
            const materials = await AcademicService.getTeacherMaterials((req as any).user._id);
            return res.status(200).json({
                success: true,
                statusCode: 200,
                data: materials,
                timestamp: new Date().toISOString(),
            });
        }
        const materials = await AcademicService.getStudentMaterials(classId as string, subject as string);
        return res.status(200).json({
            success: true,
            statusCode: 200,
            data: materials,
            timestamp: new Date().toISOString(),
        });
    });

    static deleteMaterial = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await AcademicService.deleteMaterial(id, (req as any).user._id);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: 'Material deleted successfully',
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * CALENDAR / EVENTS
     */
    static createEvent = asyncHandler(async (req: Request, res: Response) => {
        const event = await AcademicService.createEvent(req.body, req);
        res.status(201).json({
            success: true,
            statusCode: 201,
            data: event,
            message: 'Event created successfully',
            timestamp: new Date().toISOString(),
        });
    });

    static getEvents = asyncHandler(async (req: Request, res: Response) => {
        const { academicYear } = req.query;
        const events = await AcademicService.getEvents(academicYear as string);
        res.status(200).json({
            success: true,
            statusCode: 200,
            data: events,
            timestamp: new Date().toISOString(),
        });
    });

    static deleteEvent = asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await AcademicService.deleteEvent(id);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: 'Event deleted successfully',
            timestamp: new Date().toISOString(),
        });
    });
}
