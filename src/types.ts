export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'faculty' | 'staff' | 'student' | 'viewer';
}

export interface Course {
  id: number;
  name: string;
  description: string;
  duration: string;
  fee: number;
}

export interface Faculty {
  id: number;
  name: string;
  email: string;
  department: string;
  role?: string;
  designation?: string;
}

export interface Staff {
  id: number;
  name: string;
  email: string;
  role: string;
  department: string;
}

export interface Student {
  id: number;
  name: string;
  email: string;
  course_id: number;
  course_name?: string;
  enrollment_date: string;
  father_name?: string;
  cnic?: string;
  dob?: string;
  domicile?: string;
  matric_marks?: string;
  pnc_reg_no?: string;
  residential_address?: string;
  session?: string;
  year_level?: string;
}

export interface AdmissionApplication {
  id: number;
  form_no: string;
  student_name: string;
  father_name: string;
  cnic: string;
  father_cnic?: string;
  guardian_name?: string;
  father_occupation?: string;
  guardian_occupation?: string;
  gender: string;
  dob: string;
  religion?: string;
  nationality?: string;
  blood_group?: string;
  phone: string;
  student_mobile?: string;
  father_mobile?: string;
  email?: string;
  student_picture?: string; // Base64 or URL of passport size photograph
  address: string;
  postal_address?: string;
  domicile: string;
  category?: string; // LHV | CMW | CNA | BSN | Post RN BSN | Dispenser | MLT | Dental | OTT | B-CAT etc.
  program_id?: number;
  program_name: string;
  emergency_name?: string;
  emergency_occupation?: string;
  emergency_contact?: string;
  matric_year?: string;
  matric_marks?: string;
  matric_total?: string;
  matric_grade?: string;
  matric_board?: string;
  fsc_year?: string;
  fsc_marks?: string;
  fsc_total?: string;
  fsc_grade?: string;
  fsc_board?: string;
  science_matric_physics?: string;
  science_matric_chemistry?: string;
  science_matric_biology?: string;
  science_fsc_physics?: string;
  science_fsc_chemistry?: string;
  science_fsc_biology?: string;
  docs_matric?: boolean;
  docs_fsc?: boolean;
  docs_cnic?: boolean;
  docs_bform?: boolean;
  docs_domicile?: boolean;
  docs_picture?: boolean;
  docs_district?: string;
  theme_color?: 'gold' | 'cyan';
  status: 'Pending' | 'Under Review' | 'Approved' | 'Admitted' | 'Rejected';
  created_at: string;
}

export interface Stats {
  students: number;
  courses: number;
  faculty: number;
  staff: number;
  admissions: number;
}

export interface BackupFile {
  filename: string;
  size: number;
  sizeFormatted: string;
  createdAt: string;
  reason: string;
  counts: {
    admissions: number;
    students: number;
    courses: number;
    faculty: number;
    staff: number;
  };
}
