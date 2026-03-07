export enum UserRole {
  PRINCIPAL = 'principal',
  TEACHER = 'teacher',
  STUDENT = 'student',
}

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  LATE = 'late',
  LEAVE = 'leave',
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

export interface User {
  id: string;
  _id?: string;
  email: string;
  role: UserRole;
  fullName?: string;
  profilePicture?: string;
  phone?: string;
}

export interface Student extends User {
  studentId: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  parentOccupation?: string;
  emergencyContact?: string;
  bloodGroup?: string;
  medicalConditions?: string;
  class: string;
  className?: string;
  section: string;
  rollNumber: number;
  admissionDate: string;
  previousSchool?: string;
  transportRequired?: boolean;
  busRoute?: string;
  isActive?: boolean;
}

export interface Teacher extends User {
  teacherId: string;
  qualification: string;
  specialization?: string[];
  subjects: string[];
  assignedClasses: Array<{
    class: string;
    section: string;
    subject?: string;
    className?: string;
  }>;
  joiningDate: string;
  employmentType?: 'permanent' | 'contract' | 'temporary';
  experience?: number;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  emergencyContact?: string;
  previousSchool?: string;
  bankAccount?: string;
  panCard?: string;
  isActive?: boolean;
}

export interface Section {
  _id: string;
  class: string;
  name: string;
  roomNumber?: string;
  capacity: number;
  academicYear: string;
  studentCount?: number;
}

export interface ClassSubject {
  _id: string;
  class: string;
  section?: string;
  subject: string | { _id: string; name: string; code: string };
  teacher: string | { _id: string; fullName: string };
  academicYear: string;
}

export interface Class {
  _id: string;
  className: string;
  classTeacher: string | Teacher;
  academicYear: string;
  roomNumber?: string;
  capacity?: number;
  totalStudents?: number;
  sectionList?: Section[];
  subjectList?: ClassSubject[];
}

export interface Attendance {
  _id: string;
  student: Student | string;
  class: string;
  section: string;
  date: string;
  status: AttendanceStatus;
  markedBy: string;
  remarks?: string;
  lateMinutes?: number;
}

export interface DisciplineRecord {
  _id: string;
  student: Student | string;
  teacher: Teacher | string;
  date: string;
  type: DisciplineType;
  description: string;
  severity: SeverityLevel;
  actionTaken?: string;
  actionBy?: string;
  actionDate?: string;
  resolved: boolean;
  resolvedDate?: string;
  resolvedBy?: string | { fullName: string };
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  recipient: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  readAt?: string;
  priority: 'low' | 'medium' | 'high';
  metadata?: Record<string, any>;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Assignment {
  _id: string;
  title: string;
  description: string;
  class: string;
  className?: string;
  section: string;
  subject: string;
  teacher: string | { _id: string; fullName: string };
  dueDate: string;
  attachments: string[];
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface Result {
  _id: string;
  student: string;
  subject: string;
  examName: string;
  marksObtained: number;
  totalMarks: number;
  grade: string;
  academicYear: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Timetable {
  _id: string;
  class: string;
  className?: string;
  section: string;
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';
  periods: Array<{
    time: string;
    subject: string;
    teacher: string | { _id: string; fullName: string };
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface Material {
  _id: string;
  title: string;
  description: string;
  fileUrl: string;
  class: string;
  className?: string;
  subject: string;
  teacher: string | { _id: string; fullName: string };
  uploadDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  _id: string;
  title: string;
  description?: string;
  type: 'holiday' | 'exam' | 'event' | 'vacation';
  startDate: string;
  endDate: string;
  isAllDay: boolean;
  academicYear: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode?: number;
  message?: string;
  data?: T;
  error?: string;
  count?: number;
  total?: number;
  totalPages?: number;
  currentPage?: number;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    hasNext?: boolean;
    hasPrev?: boolean;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  token: string;
  password: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface RefreshTokenResponse {
  success: boolean;
  token: string;
}

export interface Session {
  _id: string;
  deviceInfo?: string;
  ipAddress?: string;
  lastActive: string;
  expiresAt: string;
  isValid: boolean;
}

export interface TwoFactorData {
  secret?: string;
  code?: string;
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

export interface FeeStructure {
  _id: string;
  name: string;
  amount: number;
  class: string | Class;
  academicYear: string;
  frequency: FeeFrequency;
  dueDay?: number;
  isOptional: boolean;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FeePayment {
  _id: string;
  student: string | Student;
  feeStructure: string | FeeStructure;
  amount: number;
  paidAmount: number;
  dueDate: string;
  paidDate?: string;
  status: FeePaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  receiptNumber?: string;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
}