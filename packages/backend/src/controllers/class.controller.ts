import { Request, Response } from 'express';
import { ClassService } from '../services/class.service';
import { asyncHandler } from '../utils/asyncHandler';

export class ClassController {
  /**
   * CORE CLASS MANAGEMENT
   */
  static createClass = asyncHandler(async (req: Request, res: Response) => {
    const newClass = await ClassService.createClass(req.body, req);
    res.status(201).json({
      success: true,
      statusCode: 201,
      data: newClass,
      timestamp: new Date().toISOString(),
    });
  });

  static getAllClasses = asyncHandler(async (req: Request, res: Response) => {
    const classes = await ClassService.getAllClasses(req.query);
    res.status(200).json({
      success: true,
      statusCode: 200,
      count: classes.length,
      data: classes,
      timestamp: new Date().toISOString(),
    });
  });

  static getClassById = asyncHandler(async (req: Request, res: Response) => {
    const classData = await ClassService.getClassById(req.params.id);
    res.status(200).json({
      success: true,
      statusCode: 200,
      data: classData,
      timestamp: new Date().toISOString(),
    });
  });

  static updateClass = asyncHandler(async (req: Request, res: Response) => {
    const classData = await ClassService.updateClass(req.params.id, req.body, req);
    res.status(200).json({
      success: true,
      statusCode: 200,
      data: classData,
      timestamp: new Date().toISOString(),
    });
  });

  static deleteClass = asyncHandler(async (req: Request, res: Response) => {
    await ClassService.deleteClass(req.params.id, req);
    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Class and its associations deleted successfully',
      timestamp: new Date().toISOString(),
    });
  });

  static getClassesForDropdown = asyncHandler(async (_req: Request, res: Response) => {
    const classes = await ClassService.getClassesForDropdown();
    res.status(200).json({
      success: true,
      statusCode: 200,
      data: classes,
      timestamp: new Date().toISOString(),
    });
  });

  /**
   * SECTION MANAGEMENT
   */
  static createSection = asyncHandler(async (req: Request, res: Response) => {
    const section = await ClassService.createSection(req.params.id, req.body, req);
    res.status(201).json({
      success: true,
      statusCode: 201,
      data: section,
      timestamp: new Date().toISOString(),
    });
  });

  static getSections = asyncHandler(async (req: Request, res: Response) => {
    const sections = await ClassService.getSectionsByClass(req.params.id);
    res.status(200).json({
      success: true,
      statusCode: 200,
      count: sections.length,
      data: sections,
      timestamp: new Date().toISOString(),
    });
  });

  static updateSection = asyncHandler(async (req: Request, res: Response) => {
    const section = await ClassService.updateSection(req.params.sectionId, req.body, req);
    res.status(200).json({
      success: true,
      statusCode: 200,
      data: section,
      timestamp: new Date().toISOString(),
    });
  });

  static deleteSection = asyncHandler(async (req: Request, res: Response) => {
    await ClassService.deleteSection(req.params.sectionId, req);
    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Section deleted successfully',
      timestamp: new Date().toISOString(),
    });
  });

  /**
   * TEACHER ASSIGNMENT
   */
  static assignClassTeacher = asyncHandler(async (req: Request, res: Response) => {
    const classData = await ClassService.assignClassTeacher(req.params.id, req.body.teacherId, req);
    res.status(200).json({
      success: true,
      statusCode: 200,
      data: classData,
      timestamp: new Date().toISOString(),
    });
  });

  static removeClassTeacher = asyncHandler(async (req: Request, res: Response) => {
    await ClassService.removeClassTeacher(req.params.id, req);
    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Class teacher removed successfully',
      timestamp: new Date().toISOString(),
    });
  });

  static getClassTeacher = asyncHandler(async (req: Request, res: Response) => {
    const classData = await ClassService.getClassById(req.params.id);
    res.status(200).json({
      success: true,
      statusCode: 200,
      data: classData.classTeacher,
      timestamp: new Date().toISOString(),
    });
  });

  /**
   * SUBJECT MAPPING
   */
  static getClassSubjects = asyncHandler(async (req: Request, res: Response) => {
    const subjects = await ClassService.getClassSubjects(req.params.id);
    res.status(200).json({
      success: true,
      statusCode: 200,
      data: subjects,
      timestamp: new Date().toISOString(),
    });
  });

  static assignSubjectToClass = asyncHandler(async (req: Request, res: Response) => {
    const classSubject = await ClassService.assignSubjectToClass(req.body, req);
    res.status(201).json({
      success: true,
      statusCode: 201,
      data: classSubject,
      timestamp: new Date().toISOString(),
    });
  });

  static removeSubject = asyncHandler(async (req: Request, res: Response) => {
    await ClassService.removeSubjectMapping(req.params.id, req);
    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Subject mapping removed successfully',
      timestamp: new Date().toISOString(),
    });
  });

  /**
   * STUDENTS & STATS
   */
  static getSectionStudents = asyncHandler(async (req: Request, res: Response) => {
    const students = await ClassService.getSectionStudents(req.params.sectionId);
    res.status(200).json({
      success: true,
      statusCode: 200,
      count: students.length,
      data: students,
      timestamp: new Date().toISOString(),
    });
  });

  static getClassStudents = asyncHandler(async (req: Request, res: Response) => {
    const students = await ClassService.getClassStudents(req.params.id);
    res.status(200).json({
      success: true,
      statusCode: 200,
      count: students.length,
      data: students,
      timestamp: new Date().toISOString(),
    });
  });

  static getClassStats = asyncHandler(async (req: Request, res: Response) => {
    const stats = await ClassService.getClassStats(req.params.id);
    res.status(200).json({
      success: true,
      statusCode: 200,
      data: stats,
      timestamp: new Date().toISOString(),
    });
  });
}

export default ClassController;

