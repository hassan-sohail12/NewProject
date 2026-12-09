import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  BookOpen, 
  UserCheck, 
  LayoutDashboard, 
  Plus, 
  Search, 
  GraduationCap, 
  Mail, 
  Clock, 
  Briefcase, 
  Trash2, 
  X, 
  CheckCircle2, 
  AlertCircle,
  Lock,
  ShieldCheck,
  LogOut,
  KeyRound,
  LogIn,
  Eye,
  EyeOff,
  Printer,
  FileText,
  SearchCode,
  School,
  Phone,
  MapPin,
  ExternalLink,
  ChevronRight,
  ShieldAlert,
  HardDrive,
  Database,
  RefreshCw,
  FileDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Course, Faculty, Staff, Student, AdmissionApplication, Stats } from './types';
import { OnlineAdmissionForm } from './OnlineAdmissionForm';
import { PrintableAdmissionForm } from './PrintableAdmissionForm';
import { JinnahLogo } from './JinnahLogo';

type PublicTab = 'admission_form' | 'status_tracker' | 'programs' | 'faculty' | 'campus_info';
type AdminTab = 'admissions' | 'dashboard' | 'backup' | 'students' | 'faculty' | 'staff' | 'courses';
type ModalCategory = 'faculty' | 'staff' | 'student' | 'course';

const FACULTY_CATEGORIES = [
  "Teacher",
  "Admin",
  "Accountant",
  "HR",
  "Principal",
  "Doctor",
  "Clinical Instructor",
  "Executive Leadership"
];

const FACULTY_DEPARTMENTS = [
  "Nursing Education & Clinical Sciences",
  "Lady Health Visitor (LHV) Program",
  "Surgery, Laparoscopic & Medical Sciences",
  "Human Resources (HR) & Personnel",
  "Accounts, Finance & Fee Collection",
  "Campus Administration & Operations",
  "Pharmacy & Pharmacology",
  "Medical Lab Technology (MLT)",
  "Basic Medical Sciences (Anatomy & Physiology)",
  "Community & Public Health",
  "Examination, Registration & Records (PNC/NEBP)",
  "IT & Campus Digital Systems"
];

const STAFF_DEPARTMENTS = [
  "Human Resources (HR)",
  "Accounts & Finance",
  "Campus Administration",
  "Admissions & Student Affairs",
  "Examination & Records",
  "IT & Systems",
  "Security"
];

const getRoleBadgeClass = (role?: string, designation?: string) => {
  const text = `${role || ''} ${designation || ''}`.toLowerCase();
  if (text.includes('ceo')) return 'bg-purple-100 text-purple-900 border border-purple-200';
  if (text.includes('president')) return 'bg-indigo-100 text-indigo-900 border border-indigo-200';
  if (text.includes('principal')) return 'bg-teal-100 text-teal-900 border border-teal-200';
  if (text.includes('admin')) return 'bg-amber-100 text-amber-900 border border-amber-200';
  if (text.includes('accountant') || text.includes('finance') || text.includes('accounts')) return 'bg-emerald-100 text-emerald-900 border border-emerald-200';
  if (text.includes('hr') || text.includes('human resource')) return 'bg-rose-100 text-rose-900 border border-rose-200';
  if (text.includes('teacher') || text.includes('professor') || text.includes('lecturer')) return 'bg-blue-100 text-blue-900 border border-blue-200';
  if (text.includes('doctor') || text.includes('surgeon')) return 'bg-cyan-100 text-cyan-900 border border-cyan-200';
  if (text.includes('instructor') || text.includes('trainer')) return 'bg-violet-100 text-violet-900 border border-violet-200';
  return 'bg-slate-100 text-slate-800 border border-slate-200';
};

export default function App() {
  // Authentication state
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('jinnah_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authToken, setAuthToken] = useState<string | null>(() => {
    return localStorage.getItem('jinnah_auth_token');
  });

  const isAdmin = currentUser?.role === 'admin';

  // Navigation state
  const [publicTab, setPublicTab] = useState<PublicTab>('admission_form');
  const [adminTab, setAdminTab] = useState<AdminTab>('admissions');

  // Core Data state
  const [stats, setStats] = useState<Stats>({ students: 0, courses: 0, faculty: 0, staff: 0, admissions: 0 });
  const [courses, setCourses] = useState<Course[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionApplication[]>([]);
  const [loading, setLoading] = useState(false);

  // Search queries
  const [searchQuery, setSearchQuery] = useState('');
  const [admissionFilter, setAdmissionFilter] = useState<'All' | 'Pending' | 'Approved' | 'Admitted' | 'Rejected'>('All');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentCourseFilter, setStudentCourseFilter] = useState<'All' | 'LHV' | 'BSN'>('All');

  // Printable Form State
  const [selectedAdmissionForPrint, setSelectedAdmissionForPrint] = useState<AdmissionApplication | null>(null);

  // Tracking query for public students
  const [trackingInput, setTrackingInput] = useState('');
  const [trackedAdmission, setTrackedAdmission] = useState<AdmissionApplication | null>(null);
  const [trackingError, setTrackingError] = useState<string | null>(null);
  const [isSearchingTracking, setIsSearchingTracking] = useState(false);
  const [isPublicTrackView, setIsPublicTrackView] = useState(false);

  // Admin Login Modal State
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Change Password Modal State
  const [showChangePassModal, setShowChangePassModal] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [changePassFeedback, setChangePassFeedback] = useState<string | null>(null);

  // Add Record Modal (Admin Only)
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalCategory, setModalCategory] = useState<ModalCategory>('student');
  const [itemToDelete, setItemToDelete] = useState<{ endpoint: string; id: number; name: string; type: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Auto Backup State
  const [backupsList, setBackupsList] = useState<any[]>([]);
  const [backupStatus, setBackupStatus] = useState<any>(null);
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);

  // Fetch data
  useEffect(() => {
    fetchPublicData();
    if (isAdmin && authToken) {
      fetchAdminData();
    }
  }, [authToken, isAdmin]);

  // Handle direct QR code status tracking links (?track=JIN-2025-XXXX)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const trackParam = (params.get('track') || params.get('tracking') || params.get('form_no') || '').trim();
    if (trackParam) {
      setPublicTab('status_tracker');
      setIsPublicTrackView(true);
      setTrackingInput(trackParam);
      performTrackingLookup(trackParam);
    }
  }, []);

  const fetchPublicData = async () => {
    setLoading(true);
    try {
      const [statsRes, coursesRes, facultyRes, statusRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/courses'),
        fetch('/api/faculty'),
        fetch('/api/backup/status')
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (coursesRes.ok) setCourses(await coursesRes.json());
      if (facultyRes.ok) setFaculty(await facultyRes.json());
      if (statusRes.ok) setBackupStatus(await statusRes.json());
    } catch (e) {
      console.error("Error fetching public data:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchBackupData = async () => {
    try {
      const statusRes = await fetch('/api/backup/status');
      if (statusRes.ok) setBackupStatus(await statusRes.json());
      if (authToken) {
        const listRes = await fetch('/api/backup/list', {
          headers: { Authorization: `Bearer ${authToken}` }
        });
        if (listRes.ok) setBackupsList(await listRes.json());
      }
    } catch (e) {
      console.error("Error loading backups:", e);
    }
  };

  const fetchAdminData = async () => {
    if (!authToken) return;
    try {
      const headers = { Authorization: `Bearer ${authToken}` };
      const [admissionsRes, studentsRes, staffRes, backupRes] = await Promise.all([
        fetch('/api/admissions', { headers }),
        fetch('/api/students', { headers }),
        fetch('/api/staff', { headers }),
        fetch('/api/backup/list', { headers })
      ]);

      if (admissionsRes.ok) setAdmissions(await admissionsRes.json());
      if (studentsRes.ok) setStudents(await studentsRes.json());
      if (staffRes.ok) setStaff(await staffRes.json());
      if (backupRes.ok) setBackupsList(await backupRes.json());
    } catch (e) {
      console.error("Error fetching admin data:", e);
    }
  };

  const handleCreateManualBackup = async () => {
    if (!authToken) return;
    setIsCreatingBackup(true);
    try {
      const res = await fetch('/api/backup/create', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedbackMsg({ type: 'success', text: `Instant Backup Snapshot created successfully! File: ${data.filename}` });
        await fetchBackupData();
      } else {
        setFeedbackMsg({ type: 'error', text: data.error || 'Failed to create backup snapshot.' });
      }
    } catch (e) {
      setFeedbackMsg({ type: 'error', text: 'Error communicating with backup engine.' });
    } finally {
      setIsCreatingBackup(false);
    }
  };

  // Handle Admin Login
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSubmittingAuth(true);

    const emailToSend = authEmail.trim();
    const passwordToSend = authPassword.trim();

    if (!emailToSend || !passwordToSend) {
      setAuthError('Please enter both administrator username/email and password.');
      setIsSubmittingAuth(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailToSend, password: passwordToSend })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('jinnah_auth_token', data.token);
        localStorage.setItem('jinnah_auth_user', JSON.stringify(data.user));
        setAuthToken(data.token);
        setCurrentUser(data.user);
        setShowAdminLoginModal(false);
        setAuthPassword('');
        setAuthEmail('');
        setAuthError(null);
        setFeedbackMsg({ type: 'success', text: `Welcome, Administrator ${data.user.name}!` });
      } else {
        setAuthError(data.error || 'Authentication failed. Please verify credentials.');
      }
    } catch (err) {
      setAuthError('Connection error. Please try again.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    if (authToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` }
        });
      } catch (e) {
        // ignore
      }
    }
    localStorage.removeItem('jinnah_auth_token');
    localStorage.removeItem('jinnah_auth_user');
    setAuthToken(null);
    setCurrentUser(null);
    setAdmissions([]);
    setFeedbackMsg({ type: 'success', text: 'Signed out securely. Public admission portal is active.' });
  };

  // Lookup Status Helper
  const performTrackingLookup = async (query: string) => {
    const cleanQuery = query.trim();
    if (!cleanQuery) return;
    setIsSearchingTracking(true);
    setTrackingError(null);
    setTrackedAdmission(null);

    try {
      const res = await fetch(`/api/admissions?tracking=${encodeURIComponent(cleanQuery)}`);
      const data = await res.json();
      if (res.ok && data.found) {
        setTrackedAdmission(data.admission);
      } else {
        setTrackingError(data.error || 'No record found with this Form Number or CNIC.');
      }
    } catch (e) {
      setTrackingError('Network error while looking up application.');
    } finally {
      setIsSearchingTracking(false);
    }
  };

  // Handle Status Search
  const handleSearchTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    await performTrackingLookup(trackingInput);
  };

  // Update Admission Status (Admin Only)
  const handleUpdateStatus = async (id: number, status: string) => {
    if (!isAdmin || !authToken) return;
    try {
      const res = await fetch(`/api/admissions/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setAdmissions(prev => prev.map(a => a.id === id ? { ...a, status: status as any } : a));
      }
    } catch (e) {
      console.error("Failed to update status", e);
    }
  };

  // Confirm Delete Record (Admin Only)
  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    const targetItem = { ...itemToDelete };
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }
      headers['x-admin-pin'] = '1234';

      const res = await fetch(`/api/${targetItem.endpoint}/${targetItem.id}?admin_pin=1234`, {
        method: 'DELETE',
        headers
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        const deletedId = targetItem.id;
        const deletedEndpoint = targetItem.endpoint;
        const deletedName = targetItem.name;

        setItemToDelete(null);

        if (deletedEndpoint === 'admissions') {
          setAdmissions(prev => prev.filter(a => a.id !== deletedId));
        } else if (deletedEndpoint === 'students') {
          setStudents(prev => prev.filter(s => s.id !== deletedId));
        } else if (deletedEndpoint === 'faculty') {
          setFaculty(prev => prev.filter(f => f.id !== deletedId));
        } else if (deletedEndpoint === 'staff') {
          setStaff(prev => prev.filter(s => s.id !== deletedId));
        } else if (deletedEndpoint === 'courses') {
          setCourses(prev => prev.filter(c => c.id !== deletedId));
        }

        setFeedbackMsg({
          type: 'success',
          text: `"${deletedName}" was successfully removed.`
        });
        await fetchPublicData();
        if (isAdmin && authToken) {
          fetchAdminData();
        }
      } else {
        setItemToDelete(null);
        setFeedbackMsg({
          type: 'error',
          text: data.error || "Delete failed. Administrator privileges required."
        });
      }
    } catch (e) {
      console.error("Delete failed", e);
      setItemToDelete(null);
      setFeedbackMsg({
        type: 'error',
        text: "Network error occurred while attempting deletion."
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle Change Password (Admin Only)
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPasswordInput || newPasswordInput.length < 4) {
      alert("Password must be at least 4 characters long.");
      return;
    }
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ newPassword: newPasswordInput.trim() })
      });
      const data = await res.json();
      if (res.ok) {
        setChangePassFeedback("Password updated successfully!");
        setTimeout(() => {
          setShowChangePassModal(false);
          setChangePassFeedback(null);
          setNewPasswordInput('');
        }, 1200);
      } else {
        alert(data.error || "Failed to update password.");
      }
    } catch (e) {
      alert("Connection error.");
    }
  };

  // Add Record Modal Submit
  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isAdmin || !authToken) return;
    const formData = new FormData(e.currentTarget);

    let url = '';
    let payload: any = {};

    if (modalCategory === 'faculty') {
      url = '/api/faculty';
      const category = (formData.get('category') as string) || 'Teacher';
      const designationInput = (formData.get('designation') as string)?.trim();
      payload = {
        name: formData.get('name'),
        email: formData.get('email'),
        department: formData.get('department'),
        role: category,
        designation: designationInput || category
      };
    } else if (modalCategory === 'staff') {
      url = '/api/staff';
      payload = {
        name: formData.get('name'),
        email: formData.get('email'),
        role: formData.get('role'),
        department: formData.get('department')
      };
    } else if (modalCategory === 'course') {
      url = '/api/courses';
      payload = {
        name: formData.get('name'),
        description: formData.get('description'),
        duration: formData.get('duration'),
        fee: Number(formData.get('fee'))
      };
    } else {
      url = '/api/students';
      payload = {
        name: formData.get('name'),
        email: formData.get('email'),
        course_id: Number(formData.get('course_id')),
        father_name: formData.get('father_name'),
        cnic: formData.get('cnic'),
        dob: formData.get('dob'),
        domicile: formData.get('domicile') || 'PUNJAB',
        matric_marks: formData.get('matric_marks'),
        residential_address: formData.get('residential_address') || 'DERA GHAZI KHAN',
        session: formData.get('session') || '2025-2027',
        year_level: formData.get('year_level') || '2nd Year (LHV-II/III)'
      };
    }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setShowAddModal(false);
        setFeedbackMsg({
          type: 'success',
          text: `"${payload.name}" was successfully added to ${modalCategory} records!`
        });
        await fetchPublicData();
        if (isAdmin && authToken) {
          fetchAdminData();
        }
      } else {
        setFeedbackMsg({
          type: 'error',
          text: data.error || 'Failed to add record.'
        });
      }
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: 'Network error occurred while adding record.'
      });
    }
  };

  // Filtered queries
  const filteredAdmissions = useMemo(() => {
    return admissions.filter(a => {
      const matchesFilter = admissionFilter === 'All' || a.status === admissionFilter;
      if (!matchesFilter) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        a.student_name.toLowerCase().includes(q) ||
        a.father_name.toLowerCase().includes(q) ||
        a.cnic.includes(q) ||
        a.form_no.toLowerCase().includes(q) ||
        a.program_name.toLowerCase().includes(q) ||
        a.phone.includes(q)
      );
    });
  }, [admissions, admissionFilter, searchQuery]);

  // Filtered Enrolled Students (Session 2025-2027 LHV, BSN, etc.)
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const q = studentSearch.trim().toLowerCase();
      const matchesSearch = !q || 
        s.name.toLowerCase().includes(q) ||
        (s.father_name && s.father_name.toLowerCase().includes(q)) ||
        (s.cnic && s.cnic.includes(q)) ||
        (s.residential_address && s.residential_address.toLowerCase().includes(q)) ||
        (s.email && s.email.toLowerCase().includes(q));

      const matchesCourse = 
        studentCourseFilter === 'All' ? true :
        studentCourseFilter === 'LHV' ? (s.course_name?.includes('LHV') || s.session === '2025-2027') :
        (s.course_name?.includes('Nursing') || s.course_name?.includes('BS'));

      return matchesSearch && matchesCourse;
    });
  }, [students, studentSearch, studentCourseFilter]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & NAVIGATION */}
      {/* ========================================================================= */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Logo & Institute Title */}
          <div className="flex items-center gap-3">
            <JinnahLogo className="w-14 h-14 sm:w-16 sm:h-16" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base sm:text-lg text-slate-900 leading-tight">
                  Jinnah Institute
                </h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  DG Khan Campus
                </span>
              </div>
              <p className="text-xs font-semibold text-emerald-700 tracking-tight">
                Nursing & Allied Health Sciences
              </p>
              <p className="text-[10px] text-slate-400 font-medium hidden sm:block">
                Affiliated with PNC & Punjab Medical Faculty
              </p>
            </div>
          </div>

          {/* Right Header Navigation & Admin Lock */}
          <div className="flex items-center gap-3">
            {/* If Admin is logged in, show Admin Badge & Quick Controls */}
            {isAdmin ? (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 p-1.5 sm:px-3 sm:py-2 rounded-2xl">
                <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                  {currentUser?.name ? currentUser.name[0].toUpperCase() : 'A'}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-bold text-emerald-950 truncate max-w-[140px]">
                    {currentUser?.name}
                  </p>
                  <p className="text-[10px] text-emerald-700 font-mono">
                    Admin Active
                  </p>
                </div>

                <div className="flex items-center gap-1 ml-1 sm:ml-2">
                  <a
                    href="/api/backup/export-full"
                    download
                    className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-white rounded-lg transition-colors cursor-pointer"
                    title="1-Click Download Manual Backup (.JSON)"
                  >
                    <HardDrive size={16} />
                  </a>
                  <button
                    onClick={() => setShowChangePassModal(true)}
                    className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-white rounded-lg transition-colors cursor-pointer"
                    title="Change Admin Password"
                  >
                    <KeyRound size={16} />
                  </button>
                  <button
                    onClick={handleLogout}
                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                    title="Sign Out to Public View"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              </div>
            ) : (
              /* Public Visitor view: Discreet Admin Portal Login Button */
              <button
                onClick={() => {
                  setAuthError(null);
                  setShowAdminLoginModal(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-bold transition-all border border-slate-200 cursor-pointer"
                title="Institute Administrator Login"
              >
                <Lock size={14} className="text-slate-500" />
                <span>Admin Portal</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="bg-slate-50 border-t border-slate-200/80 px-4 sm:px-8">
          <div className="max-w-7xl mx-auto flex items-center gap-1 sm:gap-2 overflow-x-auto py-2 scrollbar-none">
            {isAdmin && !isPublicTrackView ? (
              /* ADMIN NAVIGATION TABS */
              <>
                <button
                  onClick={() => setAdminTab('admissions')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    adminTab === 'admissions'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <FileText size={16} />
                  <span>Admission Applications</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${adminTab === 'admissions' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                    {admissions.length}
                  </span>
                </button>

                <button
                  onClick={() => setAdminTab('dashboard')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    adminTab === 'dashboard'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <LayoutDashboard size={16} />
                  <span>Campus Overview</span>
                </button>

                <button
                  onClick={() => {
                    setAdminTab('backup');
                    fetchBackupData();
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    adminTab === 'backup'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <Database size={16} />
                  <span>Auto Backup &amp; Data</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </button>

                <button
                  onClick={() => setAdminTab('students')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    adminTab === 'students'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <Users size={16} />
                  <span>Enrolled Students</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${adminTab === 'students' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                    {students.length}
                  </span>
                </button>

                <button
                  onClick={() => setAdminTab('faculty')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    adminTab === 'faculty'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <UserCheck size={16} />
                  <span>Faculty Staff</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${adminTab === 'faculty' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                    {faculty.length}
                  </span>
                </button>

                <button
                  onClick={() => setAdminTab('staff')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    adminTab === 'staff'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <Briefcase size={16} />
                  <span>HR & Admin Staff</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${adminTab === 'staff' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                    {staff.length}
                  </span>
                </button>

                <button
                  onClick={() => setAdminTab('courses')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    adminTab === 'courses'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <BookOpen size={16} />
                  <span>Programs & Fees</span>
                </button>
              </>
            ) : (
              /* PUBLIC PORTAL TABS */
              <>
                <button
                  onClick={() => setPublicTab('admission_form')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    publicTab === 'admission_form'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <FileText size={16} />
                  <span>Online Admission Form</span>
                </button>

                <button
                  onClick={() => setPublicTab('status_tracker')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    publicTab === 'status_tracker'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <SearchCode size={16} />
                  <span>Track Application Status</span>
                </button>

                <button
                  onClick={() => setPublicTab('programs')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    publicTab === 'programs'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <BookOpen size={16} />
                  <span>Recognized Programs</span>
                </button>

                <button
                  onClick={() => setPublicTab('faculty')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    publicTab === 'faculty'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <UserCheck size={16} />
                  <span>Faculty Directory</span>
                </button>

                <button
                  onClick={() => setPublicTab('campus_info')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                    publicTab === 'campus_info'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  <School size={16} />
                  <span>Campus Details</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. MAIN WORKSPACE */}
      {/* ========================================================================= */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 print:hidden">
        {/* Feedback Alert */}
        {feedbackMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between no-print">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              <span>{feedbackMsg.text}</span>
            </div>
            <button onClick={() => setFeedbackMsg(null)} className="text-emerald-700 hover:text-emerald-900">
              <X size={15} />
            </button>
          </div>
        )}

        {/* --------------------------------------------------------------------- */}
        {/* VIEW A: IF ADMIN IS LOGGED IN -> RENDER ADMIN MANAGEMENT PANEL */}
        {/* --------------------------------------------------------------------- */}
        {isAdmin && !isPublicTrackView ? (
          <div>
            {/* Admin Header with Section Controls */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-slate-900 capitalize">
                    {adminTab === 'admissions' ? 'Admission Applications' : adminTab === 'dashboard' ? 'Campus Overview & Statistics' : adminTab === 'students' ? 'Enrolled Students' : adminTab === 'faculty' ? 'Faculty Directory' : adminTab === 'staff' ? 'HR & Administration Staff' : 'Academic Programs'}
                  </h2>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                    <ShieldCheck size={12} /> Admin Access (Hassan Sohail)
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Jinnah Institute Management Panel &bull; Dera Ghazi Khan
                </p>
              </div>

              {/* Add New Record Button for Admin */}
              <div className="flex items-center gap-3">
                {adminTab !== 'admissions' && adminTab !== 'dashboard' && (
                  <button
                    onClick={() => {
                      if (adminTab === 'students') setModalCategory('student');
                      else if (adminTab === 'faculty') setModalCategory('faculty');
                      else if (adminTab === 'staff') setModalCategory('staff');
                      else if (adminTab === 'courses') setModalCategory('course');
                      setShowAddModal(true);
                    }}
                    className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md shadow-emerald-200 transition-all cursor-pointer"
                  >
                    <Plus size={16} />
                    <span>Add New {adminTab === 'students' ? 'Student' : adminTab === 'faculty' ? 'Faculty' : adminTab === 'staff' ? 'Staff' : 'Program'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* TAB 1: ADMISSION APPLICATIONS */}
            {adminTab === 'admissions' && (
              <div className="space-y-6">
                {/* Search & Filters */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap justify-between items-center gap-4">
                  <div className="relative flex-1 min-w-[240px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Search by student name, CNIC, form # or phone..."
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>

                  {/* Status Filters */}
                  <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                    {(['All', 'Pending', 'Approved', 'Admitted', 'Rejected'] as const).map(st => (
                      <button
                        key={st}
                        onClick={() => setAdmissionFilter(st)}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          admissionFilter === st 
                            ? 'bg-slate-900 text-white' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Admission Applications Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        <th className="py-4 px-6">Form Serial #</th>
                        <th className="py-4 px-6">Applicant Name</th>
                        <th className="py-4 px-6">Father Name</th>
                        <th className="py-4 px-6">Program Applied</th>
                        <th className="py-4 px-6">CNIC & Phone</th>
                        <th className="py-4 px-6">Status</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredAdmissions.map(adm => (
                        <tr key={adm.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-4 px-6 font-mono font-bold text-emerald-800">
                            {adm.form_no}
                          </td>
                          <td className="py-4 px-6 font-bold text-slate-900">
                            {adm.student_name}
                            <span className="block text-[10px] text-slate-400 font-normal">
                              {adm.gender} &bull; {adm.domicile}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-slate-600">{adm.father_name}</td>
                          <td className="py-4 px-6">
                            <span className="font-semibold text-slate-800 block">{adm.program_name}</span>
                            <span className="text-[10px] text-slate-400">
                              Matric: {adm.matric_marks || 'N/A'}/{adm.matric_total || '1100'}
                            </span>
                          </td>
                          <td className="py-4 px-6 font-mono text-slate-600">
                            <div>{adm.cnic}</div>
                            <div className="text-[10px] text-emerald-700">{adm.phone}</div>
                          </td>
                          <td className="py-4 px-6">
                            <select
                              value={adm.status}
                              onChange={e => handleUpdateStatus(adm.id, e.target.value)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                                adm.status === 'Approved'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                  : adm.status === 'Admitted'
                                  ? 'bg-blue-50 text-blue-800 border-blue-300'
                                  : adm.status === 'Rejected'
                                  ? 'bg-rose-50 text-rose-800 border-rose-300'
                                  : 'bg-amber-50 text-amber-800 border-amber-300'
                              }`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Approved">Approved</option>
                              <option value="Admitted">Admitted</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {/* 1-Click Print Admission Form as PDF */}
                              <button
                                onClick={() => setSelectedAdmissionForPrint(adm)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs shadow-sm transition-all cursor-pointer"
                                title="Print / Save Admission Form PDF"
                              >
                                <Printer size={14} />
                                <span>Print PDF</span>
                              </button>

                              <button
                                onClick={() => setItemToDelete({ endpoint: 'admissions', id: adm.id, name: adm.student_name, type: 'Admission Application' })}
                                className="p-1.5 text-slate-300 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Delete Application"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filteredAdmissions.length === 0 && (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-slate-400">
                            No admission applications found matching your criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 2: DASHBOARD */}
            {adminTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs uppercase font-bold text-slate-400">Total Admission Forms</span>
                    <p className="text-3xl font-black text-slate-900 mt-2">{admissions.length}</p>
                    <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">Active Applications</span>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs uppercase font-bold text-slate-400">Enrolled Students</span>
                    <p className="text-3xl font-black text-slate-900 mt-2">{students.length}</p>
                    <span className="text-[11px] text-blue-700 font-semibold mt-1 block">Current Session</span>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs uppercase font-bold text-slate-400">Faculty Members</span>
                    <p className="text-3xl font-black text-slate-900 mt-2">{faculty.length}</p>
                    <span className="text-[11px] text-amber-700 font-semibold mt-1 block">Teaching Staff</span>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs uppercase font-bold text-slate-400">Recognized Programs</span>
                    <p className="text-3xl font-black text-slate-900 mt-2">{courses.length}</p>
                    <span className="text-[11px] text-rose-700 font-semibold mt-1 block">Nursing & Allied</span>
                  </div>
                </div>

                <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="font-bold text-base text-slate-900 mb-2">Campus Security & Privacy Status</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    The public admission portal is isolated. Ordinary visitors and students who open the application link see only the online admission form, application status tracker, and program offerings. No administrative credentials or add/delete features are exposed.
                  </p>
                  <div className="flex items-center gap-3 text-xs font-mono bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <ShieldCheck size={18} className="text-emerald-600" />
                    <span>Administrator Profile: <strong>hassan.sohail1515@gmail.com</strong></span>
                  </div>
                </div>

                {/* Manual & Auto Backup Quick Controls Card */}
                <div className="p-6 bg-gradient-to-br from-emerald-50 via-white to-teal-50 rounded-2xl border border-emerald-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <HardDrive className="text-emerald-700" size={20} />
                      <h3 className="font-extrabold text-base text-slate-900">Institute Data Backup &amp; Recovery</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Live Auto-Sync
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                      Download complete manual backups of all admission forms, student rosters, faculty, staff, and fee schedules directly to your computer or phone.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href="/api/backup/export-full"
                      download
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95"
                      title="Download complete JSON snapshot"
                    >
                      <FileDown size={14} />
                      <span>Download JSON Backup</span>
                    </a>

                    <a
                      href="/api/backup/download-db"
                      download
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95"
                      title="Download raw SQLite binary database file"
                    >
                      <Database size={14} />
                      <span>Download .DB File</span>
                    </a>

                    <button
                      onClick={() => {
                        setAdminTab('backup');
                        fetchBackupData();
                      }}
                      className="flex items-center gap-1 px-3 py-2 bg-white text-emerald-800 hover:bg-emerald-50 rounded-xl text-xs font-bold border border-emerald-300 transition-colors cursor-pointer"
                    >
                      <span>Backup Center &rarr;</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: AUTO BACKUP SYSTEM */}
            {adminTab === 'backup' && (
              <div className="space-y-6">
                {/* Backup Status Hero Card */}
                <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-700 relative overflow-hidden">
                  <div className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                          <HardDrive size={26} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-xl font-black text-white">Automated Institute Data Backup System</h3>
                            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              LIVE AUTO-SYNC ACTIVE
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 mt-0.5">
                            Real-time automatic snapshot generated whenever any student, admission, or staff record is entered or updated.
                          </p>
                        </div>
                      </div>

                      {/* Quick Actions */}
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          onClick={handleCreateManualBackup}
                          disabled={isCreatingBackup}
                          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                        >
                          <RefreshCw size={15} className={isCreatingBackup ? 'animate-spin' : ''} />
                          <span>{isCreatingBackup ? 'Creating Snapshot...' : 'Create Snapshot Now'}</span>
                        </button>

                        <a
                          href="/api/backup/export-full"
                          download
                          className="flex items-center gap-2 bg-white text-slate-900 hover:bg-slate-100 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95"
                        >
                          <FileDown size={15} className="text-emerald-700" />
                          <span>Download Full Backup (.JSON)</span>
                        </a>
                      </div>
                    </div>

                    {/* Status Metrics */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-700/80">
                      <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Auto-Backup Engine</span>
                        <p className="text-sm font-black text-emerald-400 mt-1">Active &amp; Monitoring</p>
                        <span className="text-[10px] text-slate-400">Real-time on every input</span>
                      </div>
                      <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Total Backups Stored</span>
                        <p className="text-sm font-black text-white mt-1">{backupStatus?.totalBackups || backupsList.length || 1} Snapshots</p>
                        <span className="text-[10px] text-slate-400">Auto-rotating storage</span>
                      </div>
                      <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Last Auto-Backup</span>
                        <p className="text-sm font-black text-white mt-1">
                          {backupStatus?.lastBackup?.created_at ? new Date(backupStatus.lastBackup.created_at).toLocaleTimeString() : 'Recent'}
                        </p>
                        <span className="text-[10px] text-slate-400">
                          {backupStatus?.lastBackup?.reason || 'System sync'}
                        </span>
                      </div>
                      <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Total Records Secured</span>
                        <p className="text-sm font-black text-amber-300 mt-1">
                          {admissions.length + students.length + faculty.length + courses.length + staff.length} Records
                        </p>
                        <span className="text-[10px] text-slate-400">Admissions, Students &amp; Staff</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* DEDICATED MANUAL BACKUP FOR CORE INSTITUTE DATA: ADMISSIONS, STUDENTS & PROGRAMS FEE */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                          <FileDown size={20} />
                        </span>
                        <div>
                          <h4 className="font-extrabold text-base sm:text-lg text-slate-900">
                            Manual Core Backup: Admissions, Students &amp; Academic Programs Fee
                          </h4>
                          <p className="text-xs text-slate-500">
                            Download and save your essential institute records in 1-click as Excel-compatible CSV spreadsheets or complete JSON.
                          </p>
                        </div>
                      </div>
                    </div>

                    <a
                      href="/api/backup/export-full"
                      download
                      className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-200 transition-all cursor-pointer active:scale-95"
                      title="1-Click Download Core Backup JSON"
                    >
                      <HardDrive size={15} />
                      <span>Download All 3 in 1 (.JSON)</span>
                    </a>
                  </div>

                  {/* 3 Core Data Cards matching user request */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* 1. Admission Applications */}
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between hover:border-emerald-300 transition-colors">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                            1. Admission Applications
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-500">
                            {admissions.length} Records
                          </span>
                        </div>
                        <h5 className="font-bold text-sm text-slate-900 mb-1">
                          All Admission Applications
                        </h5>
                        <p className="text-xs text-slate-500 leading-relaxed mb-4">
                          Complete candidate profiles, CNIC, matric &amp; F.Sc science marks, domicile, category, parent/guardian info, and scrutiny status.
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                        <a
                          href="/api/backup/export-csv/admissions"
                          download
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                        >
                          <FileDown size={14} />
                          <span>Excel (.CSV)</span>
                        </a>
                        <button
                          onClick={() => setAdminTab('admissions')}
                          className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    </div>

                    {/* 2. Enrolled Students */}
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between hover:border-blue-300 transition-colors">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-2.5 py-0.5 rounded-full">
                            2. Enrolled Students
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-500">
                            {students.length} Students
                          </span>
                        </div>
                        <h5 className="font-bold text-sm text-slate-900 mb-1">
                          Enrolled Students &amp; Fee
                        </h5>
                        <p className="text-xs text-slate-500 leading-relaxed mb-4">
                          Current batch student roster, student IDs, emails, enrolled academic programs, enrollment dates, and associated tuition fees.
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                        <a
                          href="/api/backup/export-csv/students"
                          download
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                        >
                          <FileDown size={14} />
                          <span>Excel (.CSV)</span>
                        </a>
                        <button
                          onClick={() => setAdminTab('students')}
                          className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    </div>

                    {/* 3. Academic Programs & Fees */}
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between hover:border-amber-300 transition-colors">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                            3. Academic Programs &amp; Fees
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-500">
                            {courses.length} Programs
                          </span>
                        </div>
                        <h5 className="font-bold text-sm text-slate-900 mb-1">
                          Programs &amp; Fee Structure
                        </h5>
                        <p className="text-xs text-slate-500 leading-relaxed mb-4">
                          Official program catalog: BS Nursing Generic 4-Year, Post RN, LHV, CMW, Pharmacy Technician Category B &amp; MLT with approved fees.
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                        <a
                          href="/api/backup/export-csv/programs"
                          download
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                        >
                          <FileDown size={14} />
                          <span>Excel (.CSV)</span>
                        </a>
                        <button
                          onClick={() => setAdminTab('courses')}
                          className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Manual Backup Instructions & Raw SQLite DB Download */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600">
                    <div className="space-y-1">
                      <p className="font-bold text-slate-800">
                        💡 How to manually backup and keep your data safe:
                      </p>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Clicking any <strong>Excel (.CSV)</strong> button instantly downloads a spreadsheet ready for Microsoft Excel or Google Sheets. The <strong>Download All 3 in 1 (.JSON)</strong> produces a complete archive containing all applications, students, and program fee schedules.
                      </p>
                    </div>

                    <a
                      href="/api/backup/download-db"
                      download
                      className="shrink-0 flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl font-bold text-xs shadow-xs cursor-pointer"
                      title="Download complete SQLite database binary file"
                    >
                      <Database size={14} />
                      <span>Download .DB File</span>
                    </a>
                  </div>
                </div>

                {/* Backup History Log Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">Automated Backup History &amp; Snapshots</h4>
                      <p className="text-xs text-slate-500">Every admission form, student addition, or change is logged with a secure downloadable file.</p>
                    </div>
                    <button
                      onClick={fetchBackupData}
                      className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs cursor-pointer"
                    >
                      <RefreshCw size={12} />
                      <span>Refresh Log</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase">
                          <th className="py-3 px-4">Backup Snapshot File</th>
                          <th className="py-3 px-4">Trigger Reason</th>
                          <th className="py-3 px-4">Timestamp</th>
                          <th className="py-3 px-4">File Size</th>
                          <th className="py-3 px-4">Records Breakdown</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {backupsList.map((b: any) => (
                          <tr key={b.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-mono font-bold text-slate-900">
                              <div className="flex items-center gap-2">
                                <Database size={14} className="text-emerald-600" />
                                <span>{b.filename}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-semibold text-slate-800">{b.reason}</span>
                            </td>
                            <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                              {new Date(b.created_at).toLocaleString()}
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-600">
                              {(b.file_size / 1024).toFixed(1)} KB
                            </td>
                            <td className="py-3 px-4 text-[11px] text-slate-600">
                              <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-700 mr-1">Admissions: {b.admissions_count}</span>
                              <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-700">Students: {b.students_count}</span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <a
                                  href={`/api/backup/download/${b.filename}`}
                                  download
                                  className="px-2.5 py-1 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 rounded-lg font-bold text-[11px] border border-emerald-200 transition-colors"
                                  title="Download JSON Snapshot"
                                >
                                  JSON
                                </a>
                                {b.db_filename && (
                                  <a
                                    href={`/api/backup/download/${b.db_filename}`}
                                    download
                                    className="px-2.5 py-1 bg-blue-50 text-blue-800 hover:bg-blue-100 rounded-lg font-bold text-[11px] border border-blue-200 transition-colors"
                                    title="Download SQLite Binary DB"
                                  >
                                    SQLite DB
                                  </a>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                        {backupsList.length === 0 && (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-slate-400">
                              No automated backup snapshots recorded yet. Click "Create Snapshot Now" or enter a new admission.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: ENROLLED STUDENTS (WITH 50 OFFICIAL PNC LHV SESSION 2025-2027 ROSTER) */}
            {adminTab === 'students' && (
              <div className="space-y-4">
                {/* Search & Filter Header Bar */}
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                  {/* Search Input */}
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={e => setStudentSearch(e.target.value)}
                      placeholder="Search by student name, father name, CNIC, or address..."
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                    {studentSearch && (
                      <button
                        onClick={() => setStudentSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  {/* Program / Session Filter Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                    <button
                      onClick={() => setStudentCourseFilter('All')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        studentCourseFilter === 'All'
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      All ({students.length})
                    </button>
                    <button
                      onClick={() => setStudentCourseFilter('LHV')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                        studentCourseFilter === 'LHV'
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      }`}
                    >
                      <span>LHV 25-27 (2nd Yr)</span>
                      <span className="text-[10px] px-1.5 py-0.2 bg-white/20 rounded-full font-mono">
                        {students.filter(s => s.session === '2025-2027' || s.course_name?.includes('LHV')).length}
                      </span>
                    </button>
                    <button
                      onClick={() => setStudentCourseFilter('BSN')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                        studentCourseFilter === 'BSN'
                          ? 'bg-blue-700 text-white shadow-xs'
                          : 'bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100'
                      }`}
                    >
                      BS Nursing ({students.filter(s => s.course_name?.includes('Nursing')).length})
                    </button>
                  </div>

                  {/* Direct Export Buttons */}
                  <div className="flex items-center gap-2">
                    <a
                      href="/api/backup/export-csv/students"
                      download
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0"
                      title="Download Official PNC Roster as CSV / Excel"
                    >
                      <FileText size={14} />
                      <span>Export CSV</span>
                    </a>
                  </div>
                </div>

                {/* Official PNC Session Banner */}
                <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-amber-400 text-amber-950 rounded tracking-wider">
                        Official PN&MC Pre-Registration Roster
                      </span>
                      <span className="text-xs font-bold text-emerald-200">Session 2025-2027</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold mt-1">
                      Lady Health Visitor (LHV) &bull; 2nd Year (LHV-II / LHV-III)
                    </h3>
                    <p className="text-[11px] text-emerald-100/80 mt-0.5">
                      Pakistan Nursing & Midwifery Council (Islamabad) Pre-Registration Batch &bull; Jinnah Institute DG Khan
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-end">
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold">Showing</p>
                      <p className="text-xl font-black">{filteredStudents.length} Students</p>
                    </div>
                  </div>
                </div>

                {/* Students Roster Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[750px]">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          <th className="py-3.5 px-4 w-12 text-center">#</th>
                          <th className="py-3.5 px-4">Student & Father Name</th>
                          <th className="py-3.5 px-4">CNIC / B-Form</th>
                          <th className="py-3.5 px-4">Program & Session</th>
                          <th className="py-3.5 px-4">DOB & Domicile</th>
                          <th className="py-3.5 px-4">Matric Marks</th>
                          <th className="py-3.5 px-4">Address</th>
                          <th className="py-3.5 px-4 text-center">PNC Status</th>
                          <th className="py-3.5 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredStudents.map((s, idx) => (
                          <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3.5 px-4 text-center font-mono text-slate-400 font-bold text-[11px]">
                              {String(idx + 1).padStart(2, '0')}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-slate-900">{s.name}</p>
                              {s.father_name && (
                                <p className="text-[11px] text-slate-500 font-medium">S/O, D/O {s.father_name}</p>
                              )}
                              <p className="text-[10px] text-slate-400 font-mono mt-0.5">{s.email}</p>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-medium text-slate-700 text-[11px]">
                              {s.cnic || '—'}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="font-semibold text-emerald-800 block text-xs">
                                {s.course_name || 'Lady Health Visitor (LHV)'}
                              </span>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[10px] px-1.5 py-0.2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-bold">
                                  {s.session || '2025-2027'}
                                </span>
                                <span className="text-[10px] text-slate-500 font-medium">
                                  {s.year_level || '2nd Year (LHV-II)'}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 text-[11px]">
                              <p>{s.dob || '—'}</p>
                              <span className="text-[10px] font-bold text-slate-500 uppercase">{s.domicile || 'PUNJAB'}</span>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-slate-800 text-xs">
                              {s.matric_marks || '—'}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 text-[11px] font-medium">
                              {s.residential_address || 'DERA GHAZI KHAN'}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                                Pre-Reg Submitted
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => setItemToDelete({ endpoint: 'students', id: s.id, name: s.name, type: 'Student' })}
                                className="text-slate-300 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Delete Student Record"
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredStudents.length === 0 && (
                          <tr>
                            <td colSpan={9} className="py-12 text-center text-slate-400">
                              <p className="font-semibold text-slate-600">No students found matching your search</p>
                              <p className="text-xs mt-1">Try clearing the search query or changing filters.</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: FACULTY */}
            {adminTab === 'faculty' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {faculty.map(f => (
                  <div key={f.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${getRoleBadgeClass(f.role, f.designation)}`}>
                          {f.designation || f.role || f.department}
                        </span>
                        <button
                          onClick={() => setItemToDelete({ endpoint: 'faculty', id: f.id, name: f.name, type: 'Faculty' })}
                          className="text-slate-300 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900">{f.name}</h4>
                      <p className="text-xs text-emerald-800 font-semibold mt-0.5">{f.department}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{f.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 5: STAFF */}
            {adminTab === 'staff' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {staff.map(st => (
                  <div key={st.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 uppercase">
                          {st.department}
                        </span>
                        <button
                          onClick={() => setItemToDelete({ endpoint: 'staff', id: st.id, name: st.name, type: 'Staff Member' })}
                          className="text-slate-300 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900">{st.name}</h4>
                      <p className="text-xs text-slate-600 font-medium">{st.role}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{st.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 6: COURSES */}
            {adminTab === 'courses' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courses.map(c => (
                  <div key={c.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-bold px-2.5 py-1 bg-blue-50 text-blue-800 rounded-lg border border-blue-200">
                          {c.duration}
                        </span>
                        <button
                          onClick={() => setItemToDelete({ endpoint: 'courses', id: c.id, name: c.name, type: 'Program' })}
                          className="text-slate-300 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <h4 className="font-extrabold text-base text-slate-900 mb-1">{c.name}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed mb-4">{c.description}</p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                      <span className="text-slate-400">Total Tuition Fee</span>
                      <span className="font-black text-slate-900 text-sm">PKR {c.fee.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* --------------------------------------------------------------------- */
          /* VIEW B: PUBLIC PORTAL (FOR VISITORS & APPLICANTS) */
          /* --------------------------------------------------------------------- */
          <div>
            {/* INSTITUTE VISION & MISSION BANNER */}
            <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Vision Card */}
              <div className="bg-gradient-to-br from-amber-50 via-white to-orange-50/70 p-6 rounded-3xl border border-amber-200/90 shadow-sm relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black text-xs shadow-xs">
                      V
                    </span>
                    <h3 className="text-sm font-black uppercase tracking-wider text-amber-950 font-serif">
                      Our Institute Vision
                    </h3>
                  </div>
                  <p className="text-xs text-amber-950 leading-relaxed font-medium pl-1">
                    "Our vision is to play a leading role in shaping quality of students and to spread-over knowledge through the expertise of modern education in southern Punjab community."
                  </p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-amber-200/60 flex items-center justify-between text-[10px] text-amber-800 font-bold uppercase">
                  <span>Leadership in Modern Health Education</span>
                  <span>Southern Punjab</span>
                </div>
              </div>

              {/* Mission Card */}
              <div className="bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 p-6 rounded-3xl border border-emerald-200/90 shadow-sm relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-black text-xs shadow-xs">
                      M
                    </span>
                    <h3 className="text-sm font-black uppercase tracking-wider text-emerald-950 font-serif">
                      Our Institute Mission
                    </h3>
                  </div>
                  <ul className="text-xs text-emerald-950 space-y-1.5 font-medium pl-1">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                      <span>To train and teach young talents.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                      <span>Enhance the students' academic and personal development.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                      <span>Provide outstanding education.</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-4 pt-2.5 border-t border-emerald-200/60 flex items-center justify-between text-[10px] text-emerald-800 font-bold uppercase">
                  <span>Excellence in Nursing &amp; Allied Health</span>
                  <span>DG Khan Campus</span>
                </div>
              </div>
            </div>

            {/* PUBLIC TAB 1: ONLINE ADMISSION FORM (Primary feature) */}
            {publicTab === 'admission_form' && (
              <div>
                <OnlineAdmissionForm
                  courses={courses}
                  onFormSubmitted={newAdmission => {
                    setSelectedAdmissionForPrint(newAdmission);
                  }}
                  onPreviewPrint={tempAdmission => {
                    setSelectedAdmissionForPrint(tempAdmission);
                  }}
                />
              </div>
            )}

            {/* PUBLIC TAB 2: APPLICATION STATUS TRACKER */}
            {publicTab === 'status_tracker' && (
              <div className="max-w-2xl mx-auto space-y-6">
                {isAdmin && isPublicTrackView && (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-2xl text-xs">
                    <span className="font-semibold text-emerald-900">
                      Viewing Public QR Status Tracking Page
                    </span>
                    <button
                      onClick={() => {
                        setIsPublicTrackView(false);
                        if (window.location.search) {
                          window.history.replaceState({}, '', window.location.pathname);
                        }
                      }}
                      className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      Back to Admin Panel
                    </button>
                  </div>
                )}
                <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center">
                  <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center mb-4">
                    <SearchCode size={32} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900">
                    Track Your Admission Application Status
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                    Enter your Form Serial Number (e.g. JIN-2025-0101) or Candidate CNIC (e.g. 32102-4589211-2) to verify current scrutiny and merit status.
                  </p>

                  <form onSubmit={handleSearchTracking} className="mt-6 flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      required
                      value={trackingInput}
                      onChange={e => setTrackingInput(e.target.value)}
                      placeholder="Enter Form # or CNIC..."
                      className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                    <button
                      type="submit"
                      disabled={isSearchingTracking}
                      className="bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isSearchingTracking ? 'Searching...' : 'Check Status'}
                    </button>
                  </form>

                  {/* Tracking Error */}
                  {trackingError && (
                    <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
                      {trackingError}
                    </div>
                  )}

                  {/* Tracking Result */}
                  {trackedAdmission && (
                    <div className="mt-6 p-6 bg-slate-50 border border-slate-200 rounded-2xl text-left space-y-3">
                      <div className="flex justify-between items-start border-b border-slate-200 pb-3">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400">Application Number</span>
                          <p className="font-mono font-black text-base text-emerald-800">{trackedAdmission.form_no}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                          trackedAdmission.status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : trackedAdmission.status === 'Admitted'
                            ? 'bg-blue-100 text-blue-800'
                            : trackedAdmission.status === 'Rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {trackedAdmission.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-slate-400 font-medium">Candidate Name:</span>
                          <p className="font-bold text-slate-900">{trackedAdmission.student_name}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium">Father Name:</span>
                          <p className="font-bold text-slate-900">{trackedAdmission.father_name}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium">Program Applied:</span>
                          <p className="font-bold text-slate-900">{trackedAdmission.program_name}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium">Candidate CNIC:</span>
                          <p className="font-mono text-slate-900">{trackedAdmission.cnic}</p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-200 flex justify-end">
                        <button
                          onClick={() => setSelectedAdmissionForPrint(trackedAdmission)}
                          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
                        >
                          <Printer size={15} />
                          <span>View & Print Admission Form</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PUBLIC TAB 3: PROGRAMS & DIPLOMAS */}
            {publicTab === 'programs' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    Recognized Programs & Diplomas
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Offered by Jinnah Institute of Nursing & Allied Health Sciences, Dera Ghazi Khan.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {courses.map(course => (
                    <div key={course.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
                      <div>
                        <div className="flex justify-between items-start mb-3">
                          <span className="text-xs font-bold px-3 py-1 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200">
                            Duration: {course.duration}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400">Recognized</span>
                        </div>
                        <h4 className="text-lg font-bold text-slate-900 mb-2">{course.name}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed mb-4">{course.description}</p>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Estimated Fee</span>
                          <span className="text-base font-black text-slate-900">PKR {course.fee.toLocaleString()}</span>
                        </div>
                        <button
                          onClick={() => setPublicTab('admission_form')}
                          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                        >
                          <span>Apply for Program</span>
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PUBLIC TAB 4: FACULTY */}
            {publicTab === 'faculty' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-black text-slate-900">Institute Leadership & Faculty Directory</h3>
                  <p className="text-xs text-slate-500 mt-1">Executive leadership, surgeons, and clinical educators of Jinnah Institute DG Khan.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
                  {faculty.map(f => (
                    <div key={f.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <span className={`text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${getRoleBadgeClass(f.role, f.designation)}`}>
                            {f.designation || f.role || 'Faculty'}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">Jinnah Institute DG Khan</span>
                        </div>
                        <h4 className="font-extrabold text-base text-slate-900">{f.name}</h4>
                        <p className="text-xs text-emerald-800 font-semibold mt-1">{f.department}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <span>Email: <strong className="text-slate-700 font-mono text-[11px]">{f.email}</strong></span>
                        <span className="text-[10px] bg-slate-50 px-2 py-0.5 rounded border border-slate-200">Official</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PUBLIC TAB 5: CAMPUS DETAILS */}
            {publicTab === 'campus_info' && (
              <div className="max-w-4xl mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <JinnahLogo className="w-20 h-20 sm:w-24 sm:h-24" />
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                      Jinnah Institute of Nursing &amp; Allied Health Sciences
                    </h3>
                    <p className="text-xs text-emerald-800 font-bold uppercase tracking-wider mt-1">
                      Dera Ghazi Khan Campus, Punjab, Pakistan
                    </p>
                  </div>
                </div>

                {/* Institute Vision & Mission Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl">
                    <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider block mb-1">
                      Our Vision
                    </span>
                    <p className="text-xs text-amber-950 font-medium leading-relaxed">
                      "Our vision is to play a leading role in shaping quality of students and to spread-over knowledge through the expertise of modern education in southern Punjab community."
                    </p>
                  </div>

                  <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl">
                    <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider block mb-1">
                      Our Mission
                    </span>
                    <ul className="text-xs text-emerald-950 font-medium space-y-1">
                      <li className="flex items-center gap-1.5">&bull; To train and teach young talents.</li>
                      <li className="flex items-center gap-1.5">&bull; Enhance the students' academic and personal development.</li>
                      <li className="flex items-center gap-1.5">&bull; Provide outstanding education.</li>
                    </ul>
                  </div>
                </div>

                {/* Key Leadership Panel */}
                <div className="p-5 bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 mb-3">
                    Board of Governors & Executive Leadership
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-white p-3 rounded-xl border border-emerald-100 shadow-xs">
                      <span className="text-[10px] font-bold uppercase text-purple-700 block">CEO:</span>
                      <strong className="text-slate-900 text-sm">Dr. Nadeem Ahmed Chohan</strong>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-emerald-100 shadow-xs">
                      <span className="text-[10px] font-bold uppercase text-blue-700 block">President (H):</span>
                      <strong className="text-slate-900 text-sm">Dr. Ghulam Yasin Khan</strong>
                      <span className="text-[10px] text-slate-500 block">Laparoscopic Surgeon</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-emerald-100 shadow-xs">
                      <span className="text-[10px] font-bold uppercase text-emerald-700 block">Principal (MSn):</span>
                      <strong className="text-slate-900 text-sm">Muhammad Saeed Ahmed Chohan</strong>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-emerald-100 shadow-xs">
                      <span className="text-[10px] font-bold uppercase text-amber-700 block">Campus Administrator:</span>
                      <strong className="text-slate-900 text-sm">Sohail Nadeem</strong>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="font-bold text-slate-500 block mb-1">Campus Location</span>
                    <p className="font-semibold text-slate-800">Main Multan Road Opposite Honda Hi-sun Showroom Dera Ghazi Khan</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="font-bold text-slate-500 block mb-1">Affiliations & Accreditation</span>
                    <p className="font-semibold text-slate-800">Pakistan Nursing Council (PNC) & Punjab Medical Faculty (PMF)</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="font-bold text-slate-500 block mb-1">Admissions Inquiries</span>
                    <p className="font-semibold text-slate-800">Phone: 0300-1234567 | WhatsApp Support</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="font-bold text-slate-500 block mb-1">Online Admissions Portal</span>
                    <p className="font-semibold text-slate-800">Digital Admission Form with Instant PDF Download & Print</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
                  <span>Session 2024–2026 Admissions Open</span>
                  <button
                    onClick={() => setPublicTab('admission_form')}
                    className="font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Go to Admission Form &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ========================================================================= */}
      {/* 3. PRINTABLE ADMISSION FORM MODAL (PRINT AS PDF / SAVE TO SYSTEM) */}
      {/* ========================================================================= */}
      {selectedAdmissionForPrint && (
        <PrintableAdmissionForm
          admission={selectedAdmissionForPrint}
          onClose={() => setSelectedAdmissionForPrint(null)}
        />
      )}

      {/* ========================================================================= */}
      {/* 4. DISCREET ADMIN LOGIN MODAL (NO CREDENTIALS EXPOSED!) */}
      {/* ========================================================================= */}
      {showAdminLoginModal && !isAdmin && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <JinnahLogo className="w-12 h-12 sm:w-14 sm:h-14" />
                <div>
                  <h3 className="text-lg font-black text-slate-900">Administrator Sign In</h3>
                  <p className="text-xs text-slate-500">Jinnah Institute Management Portal</p>
                </div>
              </div>
              <button
                onClick={() => setShowAdminLoginModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Notice stating this portal is restricted */}
            <div className="mb-5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 leading-relaxed">
              <span className="font-bold text-slate-800 block mb-0.5">Restricted Management Access:</span>
              This portal is restricted exclusively to authorized institute administration (<strong className="text-slate-900 font-semibold">hassan.sohail1515@gmail.com</strong>).
            </div>

            {/* Error Message */}
            {authError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0 text-rose-600" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Admin Email / Username
                </label>
                <input
                  type="text"
                  required
                  value={authEmail}
                  onChange={e => setAuthEmail(e.target.value)}
                  placeholder="Enter administrator email"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={authPassword}
                    onChange={e => setAuthPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-sm shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingAuth ? 'Verifying...' : 'Sign In as Administrator'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. CHANGE PASSWORD MODAL (ADMIN ONLY) */}
      {/* ========================================================================= */}
      {showChangePassModal && isAdmin && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-slate-200"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-base text-slate-900">Change Admin Password</h3>
              <button onClick={() => setShowChangePassModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            {changePassFeedback && (
              <div className="p-3 mb-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
                {changePassFeedback}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPasswordInput}
                  onChange={e => setNewPasswordInput(e.target.value)}
                  placeholder="Minimum 4 characters"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowChangePassModal(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md"
                >
                  Update
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. ADD RECORD MODAL (ADMIN ONLY) */}
      {/* ========================================================================= */}
      {showAddModal && isAdmin && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 capitalize">Add New {modalCategory}</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              {modalCategory === 'student' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Student Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input name="name" placeholder="e.g. ALEENA BIBI" required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Father's Name <span className="text-rose-500">*</span>
                    </label>
                    <input name="father_name" placeholder="e.g. DOST MUHAMMAD" required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        CNIC / B-Form No. <span className="text-rose-500">*</span>
                      </label>
                      <input name="cnic" placeholder="e.g. 32104-0380817-6" required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                      <input name="dob" placeholder="DD-MM-YYYY (e.g. 11-04-2007)" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Academic Program</label>
                      <select name="course_id" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500">
                        {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Session</label>
                      <input name="session" defaultValue="2025-2027" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-emerald-800" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Year / Class Level</label>
                      <input name="year_level" defaultValue="2nd Year (LHV-II/III)" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Matric Marks</label>
                      <input name="matric_marks" placeholder="e.g. 857/1100" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Domicile</label>
                      <input name="domicile" defaultValue="PUNJAB" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm uppercase" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Residential Address / City</label>
                      <input name="residential_address" defaultValue="DERA GHAZI KHAN" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Student Email (Optional)</label>
                    <input name="email" type="email" placeholder="Leave blank to auto-generate official institute email" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                  </div>
                </>
              )}

              {modalCategory === 'faculty' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Faculty / Staff Member Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      name="name" 
                      placeholder="e.g. Dr. Nadeem Ahmed Chohan or Muhammad Saeed" 
                      required 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Professional Category (Role) <span className="text-rose-500">*</span>
                    </label>
                    <select 
                      name="category" 
                      required 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-800"
                    >
                      <option value="Teacher">Teacher / Lecturer / Professor</option>
                      <option value="Admin">Admin / Campus Administrator</option>
                      <option value="Accountant">Accountant / Accounts & Finance</option>
                      <option value="HR">HR / Human Resources</option>
                      <option value="Principal">Principal / Vice Principal</option>
                      <option value="Doctor">Doctor / Consultant Surgeon</option>
                      <option value="Clinical Instructor">Clinical Instructor / Skills Trainer</option>
                      <option value="Executive Leadership">Executive Leadership (CEO / President)</option>
                    </select>
                    <p className="text-[11px] text-slate-500 mt-1">Select the person's primary category: <strong>Admin, Teacher, Accountant, or HR</strong>.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Department / Specialization <span className="text-rose-500">*</span>
                    </label>
                    <select 
                      name="department" 
                      required 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800"
                    >
                      {FACULTY_DEPARTMENTS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Official Designation / Title
                    </label>
                    <input 
                      name="designation" 
                      placeholder="e.g. Senior Nursing Teacher, Campus HR Manager, Chief Accountant, Assistant Professor" 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" 
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Leave blank to use the selected Category as title</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Official Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      name="email" 
                      type="email" 
                      placeholder="e.g. teacher.name@jinnah.edu.pk" 
                      required 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500" 
                    />
                  </div>
                </>
              )}

              {modalCategory === 'staff' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Staff Name</label>
                    <input name="name" required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                    <input name="email" type="email" required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Role / Designation</label>
                    <input name="role" required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                    <select name="department" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                      {STAFF_DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </>
              )}

              {modalCategory === 'course' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Program Name</label>
                    <input name="name" required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Duration</label>
                      <input name="duration" placeholder="e.g. 2 Years" required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Fee (PKR)</label>
                      <input name="fee" type="number" required className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                    <textarea name="description" rows={3} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                  </div>
                </>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md"
                >
                  Save Record
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. DELETE CONFIRMATION MODAL (ADMIN ONLY) */}
      {/* ========================================================================= */}
      {itemToDelete && isAdmin && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-slate-200"
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
              <Trash2 size={24} />
            </div>
            <h3 className="font-bold text-base text-slate-900">Delete {itemToDelete.type}?</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">
              Are you sure you want to permanently delete <strong>"{itemToDelete.name}"</strong>?
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setItemToDelete(null)}
                disabled={isDeleting}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md"
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. FOOTER */}
      {/* ========================================================================= */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-auto text-xs text-slate-500 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <JinnahLogo className="w-10 h-10 sm:w-11 sm:h-11" />
            <span className="font-bold text-slate-800">
              Jinnah Institute of Nursing & Allied Health Sciences
            </span>
            <span>&bull; Dera Ghazi Khan Campus</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>Recognized by PNC & PMF</span>
            {!isAdmin && (
              <button
                onClick={() => {
                  setAuthError(null);
                  setShowAdminLoginModal(true);
                }}
                className="text-slate-400 hover:text-emerald-700 font-medium cursor-pointer"
              >
                Staff / Admin Access
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
