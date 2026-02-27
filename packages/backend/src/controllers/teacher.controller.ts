import { Request, Response } from 'express';
import { TeacherService } from '../services/teacher.service';
import { asyncHandler } from '../utils/asyncHandler';

export class TeacherController {
  static createTeacher = asyncHandler(async (req: Request, res: Response) => {
    const teacher = await TeacherService.create(req.body, req);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Teacher created successfully',
      data: {
        id: teacher._id,
        email: teacher.email,
        fullName: teacher.fullName,
        teacherId: (teacher as any).teacherId,
      },
      timestamp: new Date().toISOString(),
    });
  });

  static getAllTeachers = asyncHandler(async (_req: Request, res: Response) => {
    const teachers = await TeacherService.getAll();

    res.status(200).json({
      success: true,
      statusCode: 200,
      count: teachers.length,
      data: teachers,
      timestamp: new Date().toISOString(),
    });
  });

  static getTeacherById = asyncHandler(async (req: Request, res: Response) => {
    const teacher = await TeacherService.getById(req.params.id);

    res.status(200).json({
      success: true,
      statusCode: 200,
      data: teacher,
      timestamp: new Date().toISOString(),
    });
  });

  static updateTeacher = asyncHandler(async (req: Request, res: Response) => {
    const teacher = await TeacherService.update(req.params.id, req.body, req);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Teacher updated successfully',
      data: teacher,
      timestamp: new Date().toISOString(),
    });
  });

  static deleteTeacher = asyncHandler(async (req: Request, res: Response) => {
    await TeacherService.delete(req.params.id, req);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Teacher deactivated successfully',
      timestamp: new Date().toISOString(),
    });
  });

  static getTeacherClasses = asyncHandler(async (req: Request, res: Response) => {
    const assignedClasses = await TeacherService.getClasses(req.params.id);

    res.status(200).json({
      success: true,
      statusCode: 200,
      data: assignedClasses,
      timestamp: new Date().toISOString(),
    });
  });

  static assignClass = asyncHandler(async (req: Request, res: Response) => {
    const { classId, section, subject } = req.body;
    const assignedClasses = await TeacherService.assignClass(
      req.params.id,
      classId,
      section,
      subject,
      req
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Class assigned successfully',
      data: assignedClasses,
      timestamp: new Date().toISOString(),
    });
  });

  static removeClass = asyncHandler(async (req: Request, res: Response) => {
    const { classId, section } = req.params;
    const assignedClasses = await TeacherService.removeClass(
      req.params.id,
      classId,
      section,
      req
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Class removed successfully',
      data: assignedClasses,
      timestamp: new Date().toISOString(),
    });
  });

  static updateStatus = asyncHandler(async (req: Request, res: Response) => {
    const teacher = await TeacherService.updateStatus(req.params.id, req.body.isActive, req);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: `Teacher ${req.body.isActive ? 'activated' : 'deactivated'} successfully`,
      data: teacher,
      timestamp: new Date().toISOString(),
    });
  });

  static getFreeSlots = asyncHandler(async (req: Request, res: Response) => {
    const slots = await TeacherService.getFreeSlots(req.params.id);

    res.status(200).json({
      success: true,
      statusCode: 200,
      data: slots,
      timestamp: new Date().toISOString(),
    });
  });

  static getDashboardSummary = asyncHandler(async (req: Request, res: Response) => {
    const summary = await TeacherService.getDashboardSummary(req.params.id);

    res.status(200).json({
      success: true,
      statusCode: 200,
      data: summary,
      timestamp: new Date().toISOString(),
    });
  });
}

export default TeacherController;
