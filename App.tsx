
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Users, Wallet, BarChart3, Bell, ScanLine, MessageSquare, UserCircle, Menu, X, Plus, 
  ArrowUpRight, TrendingUp, History, Calendar, ShieldCheck, LogOut, Key, Trash2, 
  UserPlus, Edit2, Lock, Search, CheckCircle2, AlertCircle, MoreVertical, Activity, 
  ArrowLeft, Save, Loader2, Smartphone, Download, Clock, UserCheck, AlertTriangle,
  Settings, Megaphone, Eye, EyeOff, TrendingDown, DollarSign
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { 
  UserRole, FinanceCategory, ServiceType, Member, FinanceRecord, Announcement, 
  UserAccount, AuditLog, AttendanceRecord, AppNotification 
} from './types';
import { getAIPastorResponse, ChurchStats } from './geminiService';

// --- MOCK DATABASE SERVICE ---
const useChurchDB = () => {
  const [members, setMembers] = useState<Member[]>([
    { id: 'm1', fullName: 'Moses Tarnue', phoneNumber: '+231 777 555 444', department: 'Music', role: UserRole.MEMBER, qrCode: 'MEM-MT-1', joinedAt: '2023-05-10', attendanceStatus: 'absent' },
    { id: 'm2', fullName: 'Comfort Brown', phoneNumber: '+231 886 999 000', department: 'Ushers', role: UserRole.MEMBER, qrCode: 'MEM-CB-2', joinedAt: '2023-11-22', attendanceStatus: 'absent' },
    { id: 'm3', fullName: 'John Flomo', phoneNumber: '+231 770 123 456', department: 'Media', role: UserRole.MEMBER, qrCode: 'MEM-JF-3', joinedAt: '2024-01-15', attendanceStatus: 'absent' },
  ]);
  
  const [finances, setFinances] = useState<FinanceRecord[]>([
    { id: 'f1', amount: 50000, currency: 'LRD', category: FinanceCategory.TITHE, serviceType: ServiceType.SUNDAY_SERVICE, date: '2024-05-19', recordedBy: 'Admin', memberName: 'Joseph Flomo' },
    { id: 'f2', amount: 12000, currency: 'LRD', category: FinanceCategory.OFFERING, serviceType: ServiceType.SUNDAY_SERVICE, date: '2024-05-19', recordedBy: 'Admin' },
    { id: 'f3', amount: 15000, currency: 'LRD', category: FinanceCategory.EXPENSE, serviceType: ServiceType.SUNDAY_SERVICE, date: '2024-05-20', recordedBy: 'Admin' },
    { id: 'f4', amount: 45000, currency: 'LRD', category: FinanceCategory.TITHE, serviceType: ServiceType.SUNDAY_SERVICE, date: '2024-04-12', recordedBy: 'Admin' },
    { id: 'f5', amount: 10000, currency: 'LRD', category: FinanceCategory.EXPENSE, serviceType: ServiceType.SUNDAY_SERVICE, date: '2024-04-15', recordedBy: 'Admin' },
    { id: 'f6', amount: 38000, currency: 'LRD', category: FinanceCategory.OFFERING, serviceType: ServiceType.SUNDAY_SERVICE, date: '2024-03-05', recordedBy: 'Admin' },
    { id: 'f7', amount: 20000, currency: 'LRD', category: FinanceCategory.EXPENSE, serviceType: ServiceType.SUNDAY_SERVICE, date: '2024-03-10', recordedBy: 'Admin' },
  ]);

  const [announcements, setAnnouncements] = useState<Announcement[]>([
    { id: 'a1', title: 'Grand Revival 2024', content: 'Join us for a 3-day powerful revival session.', date: '2024-06-05', type: 'event', eventDate: '2024-06-05', notified: true },
    { id: 'a2', title: 'Youth Meeting', content: 'All youth leaders to meet after service.', date: '2024-05-20', type: 'announcement', notified: false },
  ]);
  const [users, setUsers] = useState<UserAccount[]>([
    { id: 'u1', email: 'pastor@gracecenter.lr', fullName: 'Pastor John Kolleh', role: UserRole.PASTOR, department: 'Leadership', phoneNumber: '+231 886 123 456', status: 'active', lastLogin: '2024-05-20 08:30' },
    { id: 'u2', email: 'admin@gracecenter.lr', fullName: 'Sarah Benson', role: UserRole.SUPER_ADMIN, department: 'Administration', phoneNumber: '+231 777 111 222', status: 'active', lastLogin: '2024-05-20 09:00' },
  ]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceRecord[]>([
    { id: 'at1', memberId: 'm1', serviceType: ServiceType.SUNDAY_SERVICE, date: new Date().toISOString().split('T')[0], timestamp: '08:15 AM', status: 'on-time' },
    { id: 'at-v1', isVisitor: true, visitorName: 'Grace Weah', visitorPhone: '+231 777 222 333', serviceType: ServiceType.SUNDAY_SERVICE, date: new Date().toISOString().split('T')[0], timestamp: '08:45 AM', status: 'on-time' },
  ]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const addLog = useCallback((action: string, details: string, user?: UserAccount) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userId: user?.id || 'sys',
      userName: user?.fullName || 'System',
      action,
      details,
      timestamp: new Date().toLocaleString()
    };
    setAuditLogs(prev => [newLog, ...prev]);
  }, []);

  const pushNotify = useCallback((title: string, message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const n: AppNotification = { id: `n-${Date.now()}`, title, message, type, timestamp: new Date().toLocaleTimeString(), read: false };
    setNotifications(prev => [n, ...prev]);
  }, []);

  return { 
    members, setMembers, finances, setFinances, announcements, setAnnouncements, 
    users, setUsers, auditLogs, setAuditLogs, addLog, attendanceLogs, setAttendanceLogs,
    notifications, setNotifications, pushNotify
  };
};

// --- REUSABLE COMPONENTS ---

const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; size?: 'sm' | 'md' | 'lg' }> = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;
  const sizeClass = size === 'sm' ? 'max-w-sm' : size === 'lg' ? 'max-w-3xl' : 'max-w-xl';
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className={`bg-white w-full ${sizeClass} rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 flex flex-col max-h-[95vh]`}>
        <div className="p-8 border-b border-gray-100 flex items-center justify-between flex-shrink-0 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
          <h3 className="text-2xl font-black text-gray-900 tracking-tight">{title}</h3>
          <button onClick={onClose} className="p-3 hover:bg-gray-100 rounded-full transition-all group active:scale-90"><X className="w-6 h-6 text-gray-400 group-hover:text-gray-900" /></button>
        </div>
        <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">{children}</div>
      </div>
    </div>
  );
};

const Toast: React.FC<{ message: string; type: 'success' | 'error'; onClose: () => void }> = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`fixed top-8 right-8 z-[100] p-5 rounded-3xl shadow-2xl flex items-center space-x-4 border-2 animate-in slide-in-from-right-full duration-500 ${type === 'success' ? 'bg-white border-green-500 text-green-800' : 'bg-white border-red-500 text-red-800'}`}>
      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
        {type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
      </div>
      <div className="flex flex-col">
        <span className="font-black text-sm uppercase tracking-wider">{type === 'success' ? 'Success' : 'Error'}</span>
        <span className="font-medium text-xs text-gray-500">{message}</span>
      </div>
    </div>
  );
};

// Fixed: Added missing SidebarLink component
const SidebarLink: React.FC<{ icon: React.ReactNode; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-4 px-5 py-4 rounded-[2rem] transition-all group active:scale-95 ${
      active ? 'bg-blue-600 text-white shadow-xl shadow-blue-100' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'
    }`}
  >
    <div className={`transition-transform duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>{icon}</div>
    <span className="text-sm font-black uppercase tracking-wider">{label}</span>
  </button>
);

// Fixed: Added missing DashboardCard component
const DashboardCard: React.FC<{ title: string; value: string; icon: React.ReactNode; color: string; trend?: 'up' | 'down' }> = ({ title, value, icon, color, trend }) => {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
  };
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-100/30 group hover:border-blue-100 transition-all">
      <div className="flex items-center justify-between mb-6">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${colorMap[color] || colorMap.blue}`}>
          {icon}
        </div>
        {trend && (
          <div className={`px-3 py-1 rounded-full flex items-center space-x-1 ${trend === 'up' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
            {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span className="text-[10px] font-black uppercase tracking-widest text-current opacity-70">12%</span>
          </div>
        )}
      </div>
      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">{title}</h4>
      <div className="text-3xl font-black text-gray-900 tracking-tight">{value}</div>
    </div>
  );
};

// Fixed: Added missing Header component
const Header: React.FC<{ title: string; user: UserAccount; toggleSidebar: () => void }> = ({ title, user, toggleSidebar }) => (
  <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100 p-8 flex items-center justify-between">
    <div className="flex items-center space-x-6">
      <button onClick={toggleSidebar} className="lg:hidden p-3 hover:bg-gray-100 rounded-2xl transition-all">
        <Menu className="w-6 h-6 text-gray-900" />
      </button>
      <h1 className="text-sm font-black uppercase tracking-[0.3em] text-gray-400">{title}</h1>
    </div>
    <div className="flex items-center space-x-6">
      <button className="p-3 bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all relative">
        <Bell className="w-6 h-6" />
        <span className="absolute top-3 right-3 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
      </button>
      <div className="h-10 w-[1px] bg-gray-100 mx-2"></div>
      <div className="flex items-center space-x-4">
        <div className="text-right hidden sm:block">
          <div className="text-sm font-black text-gray-900">{user.fullName}</div>
          <div className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{user.role}</div>
        </div>
        <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-100">
          {user.fullName.charAt(0)}
        </div>
      </div>
    </div>
  </header>
);

// Fixed: Added missing LoginForm component
const LoginForm: React.FC<{ onLogin: (user: UserAccount) => void }> = ({ onLogin }) => {
  const [email, setEmail] = useState('pastor@gracecenter.lr');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({
      id: 'u1',
      email: email,
      fullName: email.includes('pastor') ? 'Pastor John Kolleh' : 'Sarah Benson',
      role: email.includes('pastor') ? UserRole.PASTOR : UserRole.SUPER_ADMIN,
      department: 'Leadership',
      phoneNumber: '+231 886 123 456',
      status: 'active',
      lastLogin: new Date().toLocaleString()
    });
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-50 rounded-full blur-[120px] opacity-50"></div>
      <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-50 rounded-full blur-[120px] opacity-50"></div>
      
      <div className="max-w-md w-full relative">
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-blue-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-blue-200 mx-auto mb-8">
            <ShieldCheck className="text-white w-12 h-12" />
          </div>
          <h1 className="text-5xl font-black text-gray-900 tracking-tighter mb-4">GRACE CENTER</h1>
          <p className="text-gray-400 font-medium">Ecclesiastical Management System • Liberia</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-6">Access Email</label>
            <div className="relative">
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white p-6 rounded-[2rem] outline-none transition-all font-bold text-gray-900"
              />
              <UserCircle className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 w-6 h-6" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-6">Secure Key</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 border-2 border-transparent focus:border-blue-600 focus:bg-white p-6 rounded-[2rem] outline-none transition-all font-bold text-gray-900"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 hover:text-blue-600 transition-colors"
              >
                {showPassword ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
              </button>
            </div>
          </div>

          <button type="submit" className="w-full bg-blue-600 text-white p-6 rounded-[2rem] font-black shadow-2xl shadow-blue-100 hover:scale-[1.02] active:scale-95 transition-all text-lg tracking-tight flex items-center justify-center space-x-3 mt-4">
            <span>Enter Sanctuary</span>
            <ArrowUpRight className="w-6 h-6" />
          </button>
        </form>

        <div className="mt-12 text-center">
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Secured by Ministry Intelligence v2.5</p>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APPLICATION ---

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');

  const db = useChurchDB();

  const [modalType, setModalType] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string, type: string, name?: string } | null>(null);

  const [aiInput, setAiInput] = useState('');
  const [aiChat, setAiChat] = useState<{role: 'user' | 'bot', text: string}[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const filteredMembers = useMemo(() => {
    return db.members.filter(m => 
      m.fullName.toLowerCase().includes(memberSearch.toLowerCase()) || 
      m.phoneNumber.includes(memberSearch)
    );
  }, [db.members, memberSearch]);

  const financialChartData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    const dataMap = months.map((month, idx) => {
      const monthIncome = db.finances
        .filter(f => {
          const d = new Date(f.date);
          return d.getMonth() === idx && d.getFullYear() === currentYear && f.category !== FinanceCategory.EXPENSE;
        })
        .reduce((sum, f) => sum + f.amount, 0);

      const monthExpense = db.finances
        .filter(f => {
          const d = new Date(f.date);
          return d.getMonth() === idx && d.getFullYear() === currentYear && f.category === FinanceCategory.EXPENSE;
        })
        .reduce((sum, f) => sum + f.amount, 0);

      return {
        name: month,
        income: monthIncome / 100,
        expense: monthExpense / 100,
      };
    });

    const currentMonthIdx = new Date().getMonth();
    return dataMap.slice(Math.max(0, currentMonthIdx - 5), currentMonthIdx + 1);
  }, [db.finances]);

  const stats = useMemo(() => {
    const todayLogs = db.attendanceLogs.filter(l => l.date === todayStr);
    const memberAttendance = todayLogs.filter(l => !l.isVisitor).length;
    const visitorAttendance = todayLogs.filter(l => l.isVisitor).length;
    
    const monthlyIncome = db.finances
      .filter(f => f.category !== FinanceCategory.EXPENSE)
      .reduce((acc, curr) => acc + curr.amount, 0);

    return {
      memberCount: db.members.length,
      memberAttendanceToday: memberAttendance,
      visitorAttendanceToday: visitorAttendance,
      totalAttendanceToday: memberAttendance + visitorAttendance,
      financeMonthlyTotal: monthlyIncome,
      recentTrends: `${db.members.length} members, ${visitorAttendance} visitors today.`
    };
  }, [db.members, db.finances, db.attendanceLogs, todayStr]);

  const notify = useCallback((msg: string, type: 'success' | 'error' = 'success') => setToast({ msg, type }), []);

  const handleAiAsk = async () => {
    if (!aiInput.trim()) return;
    const userMsg = aiInput;
    setAiInput('');
    setAiChat(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsAiLoading(true);
    const response = await getAIPastorResponse(userMsg, stats);
    setAiChat(prev => [...prev, { role: 'bot', text: response }]);
    setIsAiLoading(false);
  };

  const checkInMember = useCallback((id: string) => {
    const member = db.members.find(m => m.id === id);
    if (!member) return;
    if (db.attendanceLogs.find(l => l.memberId === id && l.date === todayStr)) {
      notify("Already checked in today", "error");
      return;
    }
    const newLog: AttendanceRecord = {
      id: `at-${Date.now()}`,
      memberId: id,
      serviceType: ServiceType.SUNDAY_SERVICE,
      date: todayStr,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'on-time'
    };
    db.setAttendanceLogs(prev => [newLog, ...prev]);
    db.addLog('ATTENDANCE', `Checked in ${member.fullName}`, currentUser!);
    db.pushNotify("Attendance Sync", `${member.fullName} marked present.`, 'success');
    notify(`${member.fullName} checked in!`);
  }, [db, todayStr, currentUser, notify]);

  const performDelete = async () => {
    if (!deleteConfirm) return;
    setLoading(true);
    try {
      const { id, type, name } = deleteConfirm;
      if (type === 'member') db.setMembers(p => p.filter(m => m.id !== id));
      else if (type === 'finance') db.setFinances(p => p.filter(f => f.id !== id));
      else if (type === 'announcement') db.setAnnouncements(p => p.filter(a => a.id !== id));
      else if (type === 'user') db.setUsers(p => p.filter(u => u.id !== id));
      else if (type === 'attendance') db.setAttendanceLogs(p => p.filter(l => l.id !== id));

      db.addLog('DELETE', `Permanent deletion of ${type}: ${name || id}`, currentUser!);
      notify("Record erased.");
      setDeleteConfirm(null);
    } catch (e) {
      notify("System was unable to delete record.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return <LoginForm onLogin={(u) => { setCurrentUser(u); db.addLog('LOGIN', 'Authenticated session', u); }} />;

  const isAdmin = currentUser.role === UserRole.SUPER_ADMIN || currentUser.role === UserRole.PASTOR;

  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-0 lg:pl-72 transition-all duration-500 overflow-x-hidden">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Confirm Deletion" size="sm">
        <div className="text-center p-2">
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-10 h-10" />
          </div>
          <h4 className="text-xl font-black text-gray-900 tracking-tight">Erase Permanently?</h4>
          <p className="text-gray-500 text-sm mt-3 px-4 leading-relaxed">
            Removing <span className="font-bold text-red-600">"{deleteConfirm?.name}"</span> will remove all associated history.
          </p>
          <div className="mt-10 flex flex-col space-y-3">
            <button onClick={performDelete} className="w-full bg-red-600 text-white py-4 rounded-3xl font-black shadow-xl">
              {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Erase Record"}
            </button>
            <button onClick={() => setDeleteConfirm(null)} className="w-full py-4 text-gray-400 font-bold hover:text-gray-900 transition-colors">Cancel</button>
          </div>
        </div>
      </Modal>

      <aside className={`fixed inset-y-0 left-0 w-72 bg-white border-r border-gray-100 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-all duration-500 z-50`}>
        <div className="p-8 flex flex-col h-full">
          <div className="flex items-center space-x-3 mb-12">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-100">
              <ShieldCheck className="text-white w-7 h-7" />
            </div>
            <div className="leading-tight">
               <span className="text-2xl font-black tracking-tighter text-gray-900 block uppercase">Grace</span>
               <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] block -mt-1">Liberia CMS</span>
            </div>
          </div>
          <nav className="space-y-2 flex-1 no-scrollbar overflow-y-auto">
            <SidebarLink icon={<BarChart3 className="w-6 h-6" />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <SidebarLink icon={<Users className="w-6 h-6" />} label="Registry" active={activeTab === 'members'} onClick={() => setActiveTab('members')} />
            <SidebarLink icon={<ScanLine className="w-6 h-6" />} label="Attendance" active={activeTab === 'attendance'} onClick={() => setActiveTab('attendance')} />
            <SidebarLink icon={<Wallet className="w-6 h-6" />} label="Finances" active={activeTab === 'finance'} onClick={() => setActiveTab('finance')} />
            <SidebarLink icon={<Megaphone className="w-6 h-6" />} label="Broadcasts" active={activeTab === 'announcements'} onClick={() => setActiveTab('announcements')} />
            <SidebarLink icon={<MessageSquare className="w-6 h-6" />} label="Pastor AI" active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} />
            {isAdmin && <SidebarLink icon={<Settings className="w-6 h-6" />} label="Admin Hub" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />}
          </nav>
          <div className="mt-8 pt-8 border-t border-gray-100">
            <button onClick={() => setCurrentUser(null)} className="w-full flex items-center space-x-4 px-5 py-4 text-red-500 hover:bg-red-50 rounded-[2rem] transition-all group active:scale-95">
              <LogOut className="w-6 h-6" />
              <span className="text-sm font-black uppercase tracking-wider">End Session</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="max-w-7xl mx-auto min-h-screen relative">
        <Header 
          title={activeTab.toUpperCase()} 
          user={currentUser} 
          toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} 
        />

        <div className="p-8 lg:p-12 space-y-10 animate-fade-in">
          {activeTab === 'dashboard' && (
            <div className="space-y-12">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h2 className="text-4xl font-black text-gray-900 tracking-tight leading-none">Hello, {currentUser.fullName.split(' ')[0]}</h2>
                  <p className="text-gray-400 mt-3 font-medium">Real-time ministry analytics from across the church.</p>
                </div>
                <button onClick={() => setModalType('add_member')} className="bg-blue-600 text-white px-10 py-5 rounded-[2.5rem] font-black shadow-2xl shadow-blue-100 transition-all hover:scale-[1.02] active:scale-95">
                  Register New Soul
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardCard title="Registry" value={stats.memberCount.toString()} icon={<Users className="w-7 h-7" />} color="blue" />
                <DashboardCard title="Attendance" value={stats.totalAttendanceToday.toString()} icon={<UserCheck className="w-7 h-7" />} color="green" />
                <DashboardCard title="Visitors" value={stats.visitorAttendanceToday.toString()} icon={<UserPlus className="w-7 h-7" />} color="orange" />
                <DashboardCard title="Funds (LRD)" value={`${(stats.financeMonthlyTotal).toLocaleString()}`} icon={<Wallet className="w-7 h-7" />} color="purple" trend="up" />
              </div>

              <div className="bg-white rounded-[3rem] p-12 border border-gray-100 shadow-xl shadow-gray-100/30">
                  <div className="flex items-center justify-between mb-12">
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">Financial Trends</h3>
                  </div>
                  <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={financialChartData}>
                        <defs>
                          <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Area type="monotone" dataKey="income" stroke="#2563eb" fillOpacity={1} fill="url(#colorIncome)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="bg-white rounded-[3rem] p-8 border border-gray-100 shadow-xl flex flex-col h-[600px]">
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                  {aiChat.map((chat, idx) => (
                    <div key={idx} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-6 rounded-[2rem] font-medium ${chat.role === 'user' ? 'bg-blue-600 text-white shadow-lg shadow-blue-50' : 'bg-gray-50 text-gray-900 border border-gray-100'}`}>
                        {chat.text}
                      </div>
                    </div>
                  ))}
                  {isAiLoading && <div className="text-gray-400 font-black italic animate-pulse">Assistant is thinking...</div>}
                </div>
                <div className="mt-6 flex space-x-4">
                  <input 
                    type="text" 
                    value={aiInput} 
                    onChange={(e) => setAiInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAiAsk()}
                    placeholder="Ask for sermon points, admin summaries, or insights..."
                    className="flex-1 bg-gray-50 p-6 rounded-[2rem] outline-none font-bold text-gray-900"
                  />
                  <button onClick={handleAiAsk} className="bg-blue-600 text-white p-6 rounded-[2rem] shadow-xl hover:scale-105 active:scale-95 transition-all">
                    <ArrowUpRight className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="space-y-8">
              <div className="flex items-center space-x-4 bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
                <Search className="text-gray-400 w-6 h-6" />
                <input 
                  type="text" placeholder="Search members by name or phone..." 
                  value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)}
                  className="flex-1 outline-none font-bold text-gray-900 text-lg"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMembers.map(m => (
                  <div key={m.id} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl hover:border-blue-100 transition-all">
                    <div className="flex items-center justify-between mb-6">
                       <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center font-black text-2xl text-gray-400 uppercase">
                         {m.fullName.charAt(0)}
                       </div>
                       <div className="text-right">
                          <div className="text-xs font-black uppercase text-blue-600 tracking-wider">{m.department}</div>
                          <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{m.qrCode}</div>
                       </div>
                    </div>
                    <h4 className="text-xl font-black text-gray-900 tracking-tight">{m.fullName}</h4>
                    <p className="text-gray-400 font-medium mb-6">{m.phoneNumber}</p>
                    <div className="flex space-x-2">
                       <button onClick={() => checkInMember(m.id)} className="flex-1 bg-blue-50 text-blue-600 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all">Mark Present</button>
                       <button onClick={() => setDeleteConfirm({id: m.id, type: 'member', name: m.fullName})} className="p-4 text-red-400 hover:bg-red-50 rounded-2xl transition-all"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
