
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  PASTOR = 'PASTOR',
  FINANCE_OFFICER = 'FINANCE_OFFICER',
  DEPARTMENT_HEAD = 'DEPARTMENT_HEAD',
  MEMBER = 'MEMBER'
}

export enum FinanceCategory {
  TITHE = 'Tithe',
  OFFERING = 'Offering',
  THANKSGIVING = 'Thanksgiving',
  SEED = 'Seed',
  WELFARE = 'Welfare',
  BUILDING_FUND = 'Building Fund',
  EXPENSE = 'Expense'
}

export enum ServiceType {
  SUNDAY_SERVICE = 'Sunday Service',
  MIDWEEK_SERVICE = 'Midweek Service',
  PRAYER_SERVICE = 'Prayer Service',
  REVIVAL = 'Revival',
  CONFERENCE = 'Conference'
}

export interface Member {
  id: string;
  fullName: string;
  phoneNumber: string; // Liberia format: +231 ...
  department: string;
  role: UserRole;
  photoUrl?: string;
  qrCode: string;
  joinedAt: string;
  attendanceStatus?: 'present' | 'absent';
}

export interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  department: string;
  phoneNumber: string;
  status: 'active' | 'disabled';
  lastLogin?: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}

export interface FinanceRecord {
  id: string;
  memberId?: string;
  memberName?: string;
  amount: number;
  currency: 'LRD' | 'USD';
  category: FinanceCategory;
  serviceType: ServiceType;
  date: string;
  recordedBy: string;
}

export interface AttendanceRecord {
  id: string;
  memberId?: string;
  isVisitor?: boolean;
  visitorName?: string;
  visitorPhone?: string;
  visitorNotes?: string;
  serviceType: ServiceType;
  date: string;
  timestamp: string;
  status: 'on-time' | 'late' | 'excused';
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  targetDepartment?: string;
  date: string;
  type: 'announcement' | 'event';
  eventDate?: string;
  notified?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  timestamp: string;
  read: boolean;
}
