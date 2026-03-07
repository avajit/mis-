import mongoose from 'mongoose';

// ====================
// ENUMS
// ====================

export enum UserRole {
  PRINCIPAL = 'principal',
  TEACHER = 'teacher',
  STUDENT = 'student',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  LATE = 'late',
  LEAVE = 'leave',
  HALF_DAY = 'half-day',
}

export enum LeaveStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export enum LeaveType {
  SICK = 'sick',
  CASUAL = 'casual',
  MATERNITY = 'maternity',
  PATERNITY = 'paternity',
  BEREAVEMENT = 'bereavement',
  OTHER = 'other',
}

export enum DisciplineType {
  ACHIEVEMENT = 'achievement',
  WARNING = 'warning',
  COMPLAINT = 'complaint',
  SUSPENSION = 'suspension',
  EXPULSION = 'expulsion',
}

export enum SeverityLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum NotificationType {
  ATTENDANCE = 'attendance',
  DISCIPLINE = 'discipline',
  ANNOUNCEMENT = 'announcement',
  ACADEMIC = 'academic',
  SYSTEM = 'system',
}

export enum EventType {
  LOGIN = 'login',
  LOGOUT = 'logout',
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  VIEW = 'view',
  // Calendar Event Types
  HOLIDAY = 'holiday',
  EXAM = 'exam',
  EVENT = 'event',
  VACATION = 'vacation',
}

export enum FeeFrequency {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  ANNUALLY = 'annually',
  ONE_TIME = 'one-time',
}

export enum FeePaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  PARTIAL = 'partial',
  OVERDUE = 'overdue',
}

export enum PaymentMethod {
  CASH = 'cash',
  ONLINE = 'online',
  CHEQUE = 'cheque',
  BANK_TRANSFER = 'bank-transfer',
}

export enum ExamTerm {
  FIRST_TERM = 'first-term',
  SECOND_TERM = 'second-term',
  MID_TERM = 'mid-term',
  FINAL = 'final',
}

export enum ExamType {
  PERIODIC = 'periodic',
  HALF_YEARLY = 'half-yearly',
  FINAL = 'final',
  COMPETITIVE = 'competitive',
  OTHER = 'other',
}

export enum ExamStatus {
  SCHEDULED = 'scheduled',
  ONGOING = 'ongoing',
  COMPLETED = 'completed',
  RESULTS_DECLARED = 'results-declared',
}

// ====================
// INTERFACES
// ====================

export interface IUser {
  email: string;
  password: string;
  role: UserRole;
  profilePicture?: string;
  phone?: string;
  isActive: boolean;
  lastLogin?: Date;
  lastActive?: Date;
  loginAttempts?: number;
  lockUntil?: Date;
  passwordChangedAt?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  isTwoFactorEnabled: boolean;
  twoFactorSecret?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStudent extends IUser {
  studentId: string;
  fullName: string;
  dateOfBirth: Date;
  gender: Gender;
  address: string;
  city: string;
  state: string;
  pincode: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  parentOccupation?: string;
  emergencyContact: string;
  bloodGroup?: string;
  medicalConditions?: string;
  class: mongoose.Types.ObjectId; // Class ID
  className?: string; // Virtual
  section: string;
  sectionId?: mongoose.Types.ObjectId;
  rollNumber: number;
  admissionDate: Date;
  previousSchool?: string;
  transportRequired?: boolean;
  busRoute?: string;
  subjects?: string[];
  documents?: Array<{
    name: string;
    url: string;
    type: string;
    uploadedAt: Date;
  }>;
}

export interface ITeacher extends IUser {
  teacherId: string;
  fullName: string;
  qualification: string;
  specialization: string[];
  subjects: string[];
  assignedClasses: Array<{
    class: mongoose.Types.ObjectId;
    className?: string; // Virtual
    section: string;
    subject: string;
  }>;
  joiningDate: Date;
  employmentType: 'permanent' | 'contract' | 'temporary';
  experience: number;
  previousSchool?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  emergencyContact: string;
  bankAccount?: string;
  panCard?: string;
}

export interface IClass {
  className: string; // 'Nursery', 'KG', '1', '2', ..., '12'
  classTeacher: mongoose.Types.ObjectId; // Teacher ID
  classTeacherName?: string; // Virtual
  academicYear: string; // '2024-2025'
  totalStudents?: number; // Virtual
  sections?: any[]; // Virtual from Section model
  subjects?: any[]; // Virtual from ClassSubject model
  roomNumber?: string;
  capacity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAttendance {
  student: mongoose.Types.ObjectId; // Student ID
  studentName?: string; // Virtual
  studentRoll?: number; // Virtual
  class: mongoose.Types.ObjectId; // Class ID
  className?: string; // Virtual
  section: string;
  date: Date;
  status: AttendanceStatus;
  markedBy: mongoose.Types.ObjectId; // Teacher ID
  markedByName?: string; // Virtual
  remarks?: string;
  lateMinutes?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IDisciplineRecord {
  student: mongoose.Types.ObjectId; // Student ID
  studentName?: string; // Virtual
  teacher: mongoose.Types.ObjectId; // Teacher ID
  teacherName?: string; // Virtual
  date: Date;
  type: DisciplineType;
  description: string;
  severity: SeverityLevel;
  actionTaken?: string;
  actionBy?: mongoose.Types.ObjectId;
  actionDate?: Date;
  resolved: boolean;
  resolvedDate?: Date;
  resolvedBy?: mongoose.Types.ObjectId;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface INotification {
  recipient: mongoose.Types.ObjectId; // User ID
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  readAt?: Date;
  priority: 'low' | 'medium' | 'high';
  metadata?: Record<string, any>;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAssignment {
  title: string;
  description: string;
  class: mongoose.Types.ObjectId;
  className?: string;
  section: string;
  subject: string;
  teacher: mongoose.Types.ObjectId;
  teacherName?: string;
  dueDate: Date;
  attachments: string[];
  status: 'active' | 'archived';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IResult {
  student: mongoose.Types.ObjectId;
  studentName?: string;
  subject: string;
  examName: string;
  marksObtained: number;
  totalMarks: number;
  grade: string;
  academicYear: string;
  remarks?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ITimetable {
  class: mongoose.Types.ObjectId;
  className?: string;
  section: string;
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';
  periods: Array<{
    time: string;
    subject: string;
    teacher: mongoose.Types.ObjectId;
    teacherName?: string;
  }>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IMaterial {
  title: string;
  description: string;
  fileUrl: string;
  class: mongoose.Types.ObjectId;
  className?: string;
  subject: string;
  teacher: mongoose.Types.ObjectId;
  teacherName?: string;
  uploadDate: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IEvent {
  title: string;
  description?: string;
  type: string; // holiday, exam, event, vacation
  startDate: Date;
  endDate: Date;
  isAllDay: boolean;
  createdBy: mongoose.Types.ObjectId;
  academicYear: string;
  updatedAt?: Date;
}

export interface ILeave {
  teacher: mongoose.Types.ObjectId;
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  reason: string;
  status: LeaveStatus;
  appliedAt: Date;
  approvedBy?: mongoose.Types.ObjectId;
  approvedAt?: Date;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStaffAttendance {
  teacher: mongoose.Types.ObjectId;
  date: Date;
  status: AttendanceStatus;
  checkIn?: string; // HH:mm
  checkOut?: string; // HH:mm
  markedBy: mongoose.Types.ObjectId;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRemark {
  student: mongoose.Types.ObjectId;
  teacher: mongoose.Types.ObjectId;
  content: string;
  category: 'academic' | 'behavioral' | 'personal' | 'other';
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAuditLog {
  user: mongoose.Types.ObjectId;
  userEmail: string;
  userRole: UserRole;
  event: EventType;
  resource: string;
  resourceId?: string;
  changes?: Record<string, any>;
  ip: string;
  userAgent: string;
  timestamp: Date;
  createdAt: Date;
}

export interface IFeeStructure {
  name: string;
  amount: number;
  class: mongoose.Types.ObjectId;
  academicYear: string;
  frequency: FeeFrequency;
  dueDay?: number;
  isOptional: boolean;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IFeePayment {
  student: mongoose.Types.ObjectId;
  feeStructure: mongoose.Types.ObjectId;
  amount: number;
  paidAmount: number;
  dueDate: Date;
  paidDate?: Date;
  status: FeePaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  receiptNumber?: string;
  remarks?: string;
  collectedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReportCard {
  student: mongoose.Types.ObjectId;
  class: mongoose.Types.ObjectId;
  academicYear: string;
  examName: string;
  term: ExamTerm;
  results: Array<{
    subject: string;
    marksObtained: number;
    totalMarks: number;
    grade: string;
    remarks?: string;
  }>;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  overallGrade: string;
  attendanceDays?: number;
  totalAttendanceDays?: number;
  teacherRemarks?: string;
  status: 'draft' | 'published';
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IExam {
  name: string;
  type: ExamType;
  academicYear: string;
  term: ExamTerm;
  startDate: Date;
  endDate: Date;
  description?: string;
  status: ExamStatus;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IExamSchedule {
  exam: mongoose.Types.ObjectId;
  class: mongoose.Types.ObjectId;
  subject: string;
  date: Date;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  roomNumber?: string;
  maxMarks: number;
  passingMarks: number;
  invigilator?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ====================
// REQUEST/RESPONSE TYPES
// ====================

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  refreshToken?: string;
  expiresIn: number;
  user: {
    id: string;
    email: string;
    role: UserRole;
    fullName: string;
    profilePicture?: string;
    studentId?: string; // For students
    teacherId?: string; // For teachers
    class?: string | mongoose.Types.ObjectId; // For students
    section?: string; // For students
    rollNumber?: number; // For students
    subjects?: string[]; // For teachers
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  statusCode: number;
  message?: string;
  data?: T;
  error?: string;
  errors?: any[];
  timestamp: string;
  path?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    hasNext?: boolean;
    hasPrev?: boolean;
  };
}

// ====================
// DASHBOARD TYPES
// ====================

export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  todayAttendance: {
    present: number;
    absent: number;
    late: number;
    leave: number;
    total: number;
    percentage: number;
  };
  recentActivities: Array<{
    id: string;
    type: string;
    description: string;
    timestamp: Date;
    user?: string;
  }>;
  upcomingEvents?: Array<{
    id: string;
    title: string;
    date: Date;
    type: string;
  }>;
}

export interface StudentDashboardData {
  student: IStudent;
  attendanceStats: {
    totalDays: number;
    presentDays: number;
    absentDays: number;
    lateDays: number;
    leaveDays: number;
    attendancePercentage: number;
    monthlyData: Array<{
      month: string;
      percentage: number;
    }>;
  };
  recentAttendance: IAttendance[];
  disciplineRecords: IDisciplineRecord[];
  notifications: INotification[];
  timetable?: any;
  upcomingExams?: any[];
}

export interface TeacherDashboardData {
  teacher: ITeacher;
  assignedClasses: Array<{
    class: IClass;
    section: string;
    subject: string;
    studentCount: number;
  }>;
  todaySchedule: Array<{
    period: number;
    class: string;
    section: string;
    subject: string;
    time: string;
  }>;
  recentAttendance: IAttendance[];
  pendingTasks: number;
  notifications: INotification[];
}

export interface PrincipalDashboardData {
  stats: DashboardStats;
  classWiseStats: Array<{
    className: string;
    totalStudents: number;
    attendancePercentage: number;
  }>;
  recentActivities: IAuditLog[];
  lowAttendanceAlert: IStudent[];
  pendingApprovals: number;
}

// ====================
// FILTER & QUERY TYPES
// ====================

export interface StudentFilter {
  class?: string;
  section?: string;
  gender?: Gender;
  bloodGroup?: string;
  transportRequired?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface AttendanceFilter {
  classId?: string;
  section?: string;
  studentId?: string;
  startDate?: Date;
  endDate?: Date;
  status?: AttendanceStatus;
  page?: number;
  limit?: number;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

// ====================
// NOTIFICATION TYPES
// ====================

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  attachments?: Array<{
    filename: string;
    content: any;
    contentType?: string;
  }>;
}

export interface SMSOptions {
  to: string | string[];
  message: string;
}

export interface PushNotification {
  title: string;
  body: string;
  data?: Record<string, any>;
  icon?: string;
  click_action?: string;
}

// ====================
// ERROR TYPES
// ====================

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export interface ErrorResponse {
  success: false;
  statusCode: number;
  error: string;
  message: string;
  errors?: ValidationError[];
  timestamp: string;
  path?: string;
  stack?: string;
}
