import { Request, Response } from 'express';
import { Class } from '../models/Class.model';
import { Section } from '../models/Section.model';
import { ClassSubject } from '../models/ClassSubject.model';
import { Teacher } from '../models/Teacher.model';
import { Student } from '../models/Student.model';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';

export class ClassController {
  static createClass = asyncHandler(async (req: Request, res: Response) => {
    const { className, academicYear, classTeacher, roomNumber, capacity } = req.body;

    // Check if class already exists for this academic year
    const existingClass = await Class.findOne({ className, academicYear });
    if (existingClass) {
      throw new ApiError(400, `Class ${className} already exists for academic year ${academicYear}`);
    }

    const teacher = await Teacher.findById(classTeacher);
    if (!teacher) {
      throw new ApiError(404, 'Teacher not found');
    }

    const newClass = await Class.create({
      className,
      academicYear,
      classTeacher,
      roomNumber,
      capacity: capacity || 40,
    });

    res.status(201).json({
      success: true,
      statusCode: 201,
      data: newClass,
      timestamp: new Date().toISOString(),
    });
  });

  static getAllClasses = asyncHandler(async (req: Request, res: Response) => {
    const { academicYear } = req.query;

    const filter: any = {};
    if (academicYear) filter.academicYear = academicYear;

    const classes = await Class.find(filter)
      .populate('classTeacher', 'fullName teacherId email')
      .populate('sectionList')
      .sort({ className: 1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      count: classes.length,
      data: classes,
      timestamp: new Date().toISOString(),
    });
  });

  static getClassById = asyncHandler(async (req: Request, res: Response) => {
    const classData = await Class.findById(req.params.id)
      .populate('classTeacher', 'fullName email')
      .populate('sectionList')
      .populate({
        path: 'subjectList',
        populate: { path: 'teacher', select: 'fullName' }
      });

    if (!classData) throw new ApiError(404, 'Class not found');

    res.status(200).json({
      success: true,
      statusCode: 200,
      data: classData,
      timestamp: new Date().toISOString(),
    });
  });

  static updateClass = asyncHandler(async (req: Request, res: Response) => {
    const updates = req.body;
    if (updates.academicYear) delete updates.academicYear;

    const classData = await Class.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('classTeacher', 'fullName');

    if (!classData) throw new ApiError(404, 'Class not found');

    res.status(200).json({
      success: true,
      statusCode: 200,
      data: classData,
      timestamp: new Date().toISOString(),
    });
  });

  static deleteClass = asyncHandler(async (req: Request, res: Response) => {
    const classData = await Class.findByIdAndDelete(req.params.id);
    if (!classData) throw new ApiError(404, 'Class not found');

    // Remove class from teacher's assigned classes
    await Teacher.updateOne(
      { _id: classData.classTeacher },
      { $pull: { assignedClasses: { class: classData._id } } }
    );

    // Also delete sections and class-subjects
    await Section.deleteMany({ class: classData._id });
    await ClassSubject.deleteMany({ class: classData._id });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Class and its associations deleted successfully',
      timestamp: new Date().toISOString(),
    });
  });

  static getClassesForDropdown = asyncHandler(async (_req: Request, res: Response) => {
    const classes = await Class.find({})
      .select('className academicYear')
      .sort({ className: 1 });

    const formattedClasses = classes.map(cls => ({
      _id: cls._id,
      label: `Class ${cls.className} (${cls.academicYear})`,
      className: cls.className,
      academicYear: cls.academicYear,
    }));

    res.status(200).json({
      success: true,
      statusCode: 200,
      data: formattedClasses,
      timestamp: new Date().toISOString(),
    });
  });

  // Section Management
  static createSection = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params; // Class ID
    const { name, roomNumber, capacity, academicYear } = req.body;

    const classData = await Class.findById(id);
    if (!classData) throw new ApiError(404, 'Class not found');

    const section = await Section.create({
      class: id as any,
      name,
      roomNumber,
      capacity,
      academicYear: academicYear || classData.academicYear,
    });

    res.status(201).json({
      success: true,
      statusCode: 201,
      data: section,
      timestamp: new Date().toISOString(),
    });
  });

  static getSections = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params; // Class ID
    const sections = await Section.find({ class: id }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      count: sections.length,
      data: sections,
      timestamp: new Date().toISOString(),
    });
  });

  static updateSection = asyncHandler(async (req: Request, res: Response) => {
    const { sectionId } = req.params;
    const section = await Section.findByIdAndUpdate(
      sectionId,
      req.body,
      { new: true, runValidators: true }
    );
    if (!section) throw new ApiError(404, 'Section not found');

    res.status(200).json({
      success: true,
      statusCode: 200,
      data: section,
      timestamp: new Date().toISOString(),
    });
  });

  static deleteSection = asyncHandler(async (req: Request, res: Response) => {
    const { sectionId } = req.params;
    const section = await Section.findByIdAndDelete(sectionId);
    if (!section) throw new ApiError(404, 'Section not found');

    // Remove from students
    await Student.updateMany({ sectionId }, { $unset: { sectionId: 1 } });
    // Remove class-subjects
    await ClassSubject.deleteMany({ section: sectionId });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Section deleted successfully',
      timestamp: new Date().toISOString(),
    });
  });

  // Teacher Assignment
  static assignClassTeacher = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params; // Class ID
    const { teacherId } = req.body;

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) throw new ApiError(404, 'Teacher not found');

    const classData = await Class.findByIdAndUpdate(
      id,
      { classTeacher: teacherId },
      { new: true }
    ).populate('classTeacher', 'fullName');

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Class teacher assigned successfully',
      data: classData,
      timestamp: new Date().toISOString(),
    });
  });

  static removeClassTeacher = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    await Class.findByIdAndUpdate(id, { $unset: { classTeacher: 1 } });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Class teacher removed successfully',
      timestamp: new Date().toISOString(),
    });
  });

  static getClassTeacher = asyncHandler(async (req: Request, res: Response) => {
    const classData = await Class.findById(req.params.id)
      .populate('classTeacher', 'fullName email teacherId specialization');
    if (!classData) throw new ApiError(404, 'Class not found');

    res.status(200).json({
      success: true,
      statusCode: 200,
      data: classData.classTeacher,
      timestamp: new Date().toISOString(),
    });
  });

  // Subject Mapping
  static getClassSubjects = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const subjects = await ClassSubject.find({ class: id })
      .populate('subject', 'name code')
      .populate('teacher', 'fullName');

    res.status(200).json({
      success: true,
      statusCode: 200,
      data: subjects,
      timestamp: new Date().toISOString(),
    });
  });

  static assignSubjectToClass = asyncHandler(async (req: Request, res: Response) => {
    const { classId, sectionId, subjectId, teacherId, academicYear } = req.body;

    const classData = await Class.findById(classId);
    if (!classData) throw new ApiError(404, 'Class not found');

    const classSubject = await ClassSubject.create({
      class: classId,
      section: sectionId,
      subject: subjectId,
      teacher: teacherId,
      academicYear: academicYear || classData.academicYear,
    });

    res.status(201).json({
      success: true,
      statusCode: 201,
      data: classSubject,
      timestamp: new Date().toISOString(),
    });
  });

  static removeSubject = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params; // ClassSubject ID
    const result = await ClassSubject.findByIdAndDelete(id);
    if (!result) throw new ApiError(404, 'Subject mapping not found');

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Subject mapping removed successfully',
      timestamp: new Date().toISOString(),
    });
  });

  // Students & Stats
  static getSectionStudents = asyncHandler(async (req: Request, res: Response) => {
    const { sectionId } = req.params;
    const students = await Student.find({ sectionId, isActive: true })
      .select('fullName rollNumber studentId email')
      .sort({ rollNumber: 1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      count: students.length,
      data: students,
      timestamp: new Date().toISOString(),
    });
  });

  static getClassStudents = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params; // Class ID
    const students = await Student.find({ class: id, isActive: true })
      .select('fullName rollNumber studentId section email')
      .sort({ section: 1, rollNumber: 1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      count: students.length,
      data: students,
      timestamp: new Date().toISOString(),
    });
  });

  static getClassStats = asyncHandler(async (req: Request, res: Response) => {
    const classId = req.params.id;

    const [totalStudents, sectionCount, subjectCount] = await Promise.all([
      Student.countDocuments({ class: classId, isActive: true }),
      Section.countDocuments({ class: classId }),
      ClassSubject.countDocuments({ class: classId })
    ]);

    const classData = await Class.findById(classId).populate('classTeacher', 'fullName');

    res.status(200).json({
      success: true,
      statusCode: 200,
      data: {
        totalStudents,
        sectionCount,
        subjectCount,
        classTeacher: classData?.classTeacher,
        attendancePercentage: 85, // Placeholder or calculate if possible
      },
      timestamp: new Date().toISOString(),
    });
  });
}

export default ClassController;