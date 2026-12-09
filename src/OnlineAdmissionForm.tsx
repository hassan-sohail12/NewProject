import React, { useState } from 'react';
import { 
  FileText, 
  Send, 
  Printer, 
  CheckCircle2, 
  AlertCircle, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  GraduationCap, 
  Sparkles,
  Calendar,
  CreditCard,
  HeartHandshake,
  Download,
  Palette
} from 'lucide-react';
import { Course, AdmissionApplication } from './types';

interface Props {
  courses: Course[];
  onFormSubmitted: (admission: AdmissionApplication) => void;
  onPreviewPrint: (tempAdmission: AdmissionApplication) => void;
}

export const OnlineAdmissionForm: React.FC<Props> = ({ courses, onFormSubmitted, onPreviewPrint }) => {
  const [theme, setTheme] = useState<'gold' | 'cyan'>('gold');

  const [formData, setFormData] = useState({
    student_name: '',
    father_name: '',
    father_occupation: 'Agriculture / Business',
    guardian_name: '',
    guardian_occupation: 'Govt. / Private Service',
    gender: 'Female',
    dob: '2005-04-12',
    religion: 'Islam',
    nationality: 'Pakistani',
    blood_group: 'B+',
    phone: '',
    student_mobile: '',
    father_mobile: '',
    email: '',
    cnic: '',
    father_cnic: '',
    address: 'Chowk Churhatta, Taunsa Road, Dera Ghazi Khan',
    postal_address: 'Chowk Churhatta, Taunsa Road, Dera Ghazi Khan',
    domicile: 'Dera Ghazi Khan',
    category: 'BSN',
    program_id: courses[0]?.id || 1,
    program_name: courses[0]?.name || 'BS Nursing (Generic) - 4 Years',
    // Emergency contact
    emergency_name: '',
    emergency_occupation: 'Brother / Guardian',
    emergency_contact: '',
    // Academic record
    matric_year: '2021',
    matric_marks: '945',
    matric_total: '1100',
    matric_grade: 'A+',
    matric_board: 'BISE D.G. Khan',
    fsc_year: '2023',
    fsc_marks: '890',
    fsc_total: '1100',
    fsc_grade: 'A',
    fsc_board: 'BISE D.G. Khan',
    // Science marks
    science_matric_physics: '135',
    science_matric_chemistry: '138',
    science_matric_biology: '142',
    science_fsc_physics: '140',
    science_fsc_chemistry: '142',
    science_fsc_biology: '145',
    // Documents
    docs_matric: true,
    docs_fsc: true,
    docs_cnic: true,
    docs_bform: true,
    docs_domicile: true,
    docs_picture: true,
    docs_district: 'Dera Ghazi Khan',
    termsAccepted: true
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string; formNo?: string; admission?: AdmissionApplication } | null>(null);

  const colors = theme === 'gold' 
    ? {
        bannerBg: '#F2DC87', // Golden Yellow
        bannerBorder: '#D8BE64',
        labelBg: '#F8EBB4',
        accentText: '#9E1B22',
        instituteTitle: 'JINNAH INSTITUTE OF NURSING & ALLIED HEALTH SCIENCES',
        primaryButton: 'bg-[#9E1B22] hover:bg-[#85161C] text-white',
        categories: ['LHV', 'CMW', 'CNA', 'BSN', 'Post RN BSN']
      }
    : {
        bannerBg: '#41C4F2', // Sky Blue
        bannerBorder: '#27A5D1',
        labelBg: '#D5F3FD',
        accentText: '#E62429',
        instituteTitle: "DOCTOR'S INSTITUTE OF PARAMEDICAL & PHARMACEUTICAL SCIENCES",
        primaryButton: 'bg-[#0A85B5] hover:bg-[#086B91] text-white',
        categories: ['DISPENSER', 'MLT', 'DENTAL', 'OTT', 'B-CAT', 'RADIOGRAPHY', 'ANESTHESIA', 'OPHTHALMIC', 'ENDOSCOPY TECH.']
      };

  const handleAutoFillSample = () => {
    setFormData({
      student_name: 'Ayesha Siddiqa',
      father_name: 'Muhammad Tariq Mahmood',
      father_occupation: 'Govt. Officer',
      guardian_name: 'Muhammad Tariq Mahmood',
      guardian_occupation: 'Govt. Officer',
      gender: 'Female',
      dob: '2005-03-18',
      religion: 'Islam',
      nationality: 'Pakistani',
      blood_group: 'O+',
      phone: '0334-6719461',
      student_mobile: '0334-6719461',
      father_mobile: '0330-5678786',
      email: 'ayesha.siddiqa@gmail.com',
      cnic: '32102-8765432-4',
      father_cnic: '32102-1234567-1',
      address: 'House #22, Block 14, Taunsa Road, Dera Ghazi Khan',
      postal_address: 'House #22, Block 14, Taunsa Road, Dera Ghazi Khan',
      domicile: 'Dera Ghazi Khan',
      category: 'BSN',
      program_id: courses[0]?.id || 1,
      program_name: 'BS Nursing (Generic) - 4 Years',
      emergency_name: 'Muhammad Tariq Mahmood',
      emergency_occupation: 'Father / Guardian',
      emergency_contact: '0330-5678786',
      matric_year: '2021',
      matric_marks: '985',
      matric_total: '1100',
      matric_grade: 'A+',
      matric_board: 'BISE D.G. Khan',
      fsc_year: '2023',
      fsc_marks: '920',
      fsc_total: '1100',
      fsc_grade: 'A+',
      fsc_board: 'BISE D.G. Khan',
      science_matric_physics: '142',
      science_matric_chemistry: '144',
      science_matric_biology: '148',
      science_fsc_physics: '145',
      science_fsc_chemistry: '146',
      science_fsc_biology: '148',
      docs_matric: true,
      docs_fsc: true,
      docs_cnic: true,
      docs_bform: true,
      docs_domicile: true,
      docs_picture: true,
      docs_district: 'Dera Ghazi Khan',
      termsAccepted: true
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.student_name || !formData.father_name || !formData.cnic || !formData.phone) {
      setFeedback({ type: 'error', message: 'Please complete required fields (Student Name, Father Name, CNIC, and Phone Number).' });
      return;
    }

    if (!formData.termsAccepted) {
      setFeedback({ type: 'error', message: 'Please confirm that the entered particulars are true and correct.' });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          theme_color: theme
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({
          type: 'success',
          message: `Application submitted successfully! Official Serial No: ${data.form_no}. You can now save your completed official admission form as a PDF to your computer or print it.`,
          formNo: data.form_no,
          admission: data.admission
        });
        onFormSubmitted(data.admission);
      } else {
        setFeedback({
          type: 'error',
          message: data.error || 'Failed to submit admission application. Please try again.'
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: 'Network connection error. Please verify server connection and try again.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenPrintPreview = () => {
    const temp: AdmissionApplication = {
      id: 9999,
      form_no: feedback?.formNo || 'JIN-2025-0101',
      student_name: formData.student_name || 'Candidate Name',
      father_name: formData.father_name || 'Father Name',
      father_occupation: formData.father_occupation,
      guardian_name: formData.guardian_name || formData.father_name,
      guardian_occupation: formData.guardian_occupation,
      gender: formData.gender,
      dob: formData.dob,
      religion: formData.religion,
      nationality: formData.nationality,
      blood_group: formData.blood_group,
      phone: formData.phone || '0334-6719461',
      student_mobile: formData.student_mobile || formData.phone,
      father_mobile: formData.father_mobile,
      email: formData.email,
      cnic: formData.cnic || '32102-1234567-1',
      father_cnic: formData.father_cnic,
      address: formData.address || 'Dera Ghazi Khan',
      postal_address: formData.postal_address || formData.address,
      domicile: formData.domicile,
      category: formData.category,
      program_id: formData.program_id,
      program_name: formData.program_name,
      emergency_name: formData.emergency_name,
      emergency_occupation: formData.emergency_occupation,
      emergency_contact: formData.emergency_contact,
      matric_year: formData.matric_year,
      matric_marks: formData.matric_marks,
      matric_total: formData.matric_total,
      matric_grade: formData.matric_grade,
      matric_board: formData.matric_board,
      fsc_year: formData.fsc_year,
      fsc_marks: formData.fsc_marks,
      fsc_total: formData.fsc_total,
      fsc_grade: formData.fsc_grade,
      fsc_board: formData.fsc_board,
      science_matric_physics: formData.science_matric_physics,
      science_matric_chemistry: formData.science_matric_chemistry,
      science_matric_biology: formData.science_matric_biology,
      science_fsc_physics: formData.science_fsc_physics,
      science_fsc_chemistry: formData.science_fsc_chemistry,
      science_fsc_biology: formData.science_fsc_biology,
      docs_matric: formData.docs_matric,
      docs_fsc: formData.docs_fsc,
      docs_cnic: formData.docs_cnic,
      docs_bform: formData.docs_bform,
      docs_domicile: formData.docs_domicile,
      docs_picture: formData.docs_picture,
      docs_district: formData.docs_district,
      theme_color: theme,
      status: 'Pending',
      created_at: new Date().toISOString()
    };
    onPreviewPrint(temp);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-300 shadow-2xl overflow-hidden max-w-4xl mx-auto">
      {/* Top Banner with Scheme Toggle & Auto Fill */}
      <div className="bg-slate-900 text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-800">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white p-1.5 shadow-md shrink-0 flex items-center justify-center border border-amber-400/60">
            <img 
              src="/assets/aistudio/jinah-logo_ea4808df.jpeg" 
              alt="Jinnah Institute of Nursing & Allied Health Sciences DG Khan Official Logo" 
              className="w-full h-full object-contain select-none" 
              draggable={false}
            />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black uppercase tracking-wide text-white leading-tight">
              Official Admission Application Form
            </h3>
            <p className="text-xs text-amber-300 font-semibold mt-0.5">
              Jinnah Institute of Nursing &amp; Allied Health Sciences &bull; Dera Ghazi Khan
            </p>
            <p className="text-[10px] text-slate-300 font-medium hidden sm:block">
              Affiliated with PNC &amp; Punjab Medical Faculty
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Color Scheme Picker */}
          <div className="flex items-center bg-slate-800 p-1 rounded-xl text-xs font-bold border border-slate-700">
            <Palette size={13} className="text-amber-400 mx-1.5" />
            <button
              type="button"
              onClick={() => setTheme('gold')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                theme === 'gold' ? 'bg-[#F2DC87] text-slate-950 font-black shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Golden Yellow
            </button>
            <button
              type="button"
              onClick={() => setTheme('cyan')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                theme === 'cyan' ? 'bg-[#41C4F2] text-slate-950 font-black shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sky Blue
            </button>
          </div>

          {/* Quick Auto-Fill Button */}
          <button
            type="button"
            onClick={handleAutoFillSample}
            className="flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 px-3 py-1.5 rounded-xl font-black text-xs shadow-md transition-all cursor-pointer active:scale-95"
            title="Auto-fill sample data to test and print quickly"
          >
            <Sparkles size={14} />
            <span>Fill Sample Data</span>
          </button>
        </div>
      </div>

      {/* Official Form Header Simulation */}
      <div 
        className="p-4 sm:p-6 text-center border-b border-black relative"
        style={{ backgroundColor: colors.labelBg }}
      >
        <h2 
          className="text-lg sm:text-2xl font-black uppercase font-serif tracking-tight leading-snug"
          style={{ color: colors.accentText }}
        >
          {colors.instituteTitle}
        </h2>
        <div className="inline-block mt-1">
          <span className="bg-black text-white px-4 py-0.5 text-xs font-black uppercase rounded-xs">
            Dera Ghazi Khan
          </span>
        </div>
        <p className="text-xs font-bold uppercase tracking-wider text-black mt-1">
          Online Admission Form &bull; Session 2024-2026
        </p>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className={`p-4 border-b ${
          feedback.type === 'success' 
            ? 'bg-emerald-50 border-emerald-300 text-emerald-950' 
            : 'bg-rose-50 border-rose-300 text-rose-950'
        }`}>
          <div className="flex items-start gap-3">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={20} />
            ) : (
              <AlertCircle className="text-rose-600 shrink-0 mt-0.5" size={20} />
            )}
            <div className="flex-1">
              <p className="font-bold text-sm">{feedback.message}</p>
              {feedback.admission && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPreviewPrint(feedback.admission!)}
                    className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all active:scale-95"
                  >
                    <Printer size={15} />
                    <span>Print &amp; Save PDF Directly</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MAIN FORM BODY */}
      <form onSubmit={handleSubmit} className="p-4 sm:p-8 space-y-6">
        {/* ================= 1. CATEGORY APPLIED FOR ================= */}
        <div 
          className="border border-black p-3.5 rounded-xl shadow-xs"
          style={{ backgroundColor: colors.bannerBg }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-black uppercase text-black block">
                Category Applied For (Please Select One):
              </span>
              <span className="text-[11px] text-slate-800">
                PNC &amp; PMF recognized diploma &amp; degree categories
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {colors.categories.map(cat => (
                <label 
                  key={cat} 
                  className={`flex items-center gap-1 px-3 py-1.5 border border-black rounded-lg text-xs font-black cursor-pointer transition-all ${
                    formData.category === cat 
                      ? 'bg-black text-white shadow-md' 
                      : 'bg-white text-black hover:bg-slate-100'
                  }`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={cat}
                    checked={formData.category === cat}
                    onChange={(e) => {
                      setFormData(prev => ({ 
                        ...prev, 
                        category: e.target.value,
                        program_name: cat === 'BSN' ? 'BS Nursing (Generic) - 4 Years' :
                                      cat === 'LHV' ? 'Lady Health Visitor (LHV) - 2 Years' :
                                      cat === 'CNA' ? 'Certified Nursing Assistant (CNA)' :
                                      cat === 'CMW' ? 'Community Midwife (CMW)' :
                                      `${cat} Diploma Program`
                      }));
                    }}
                    className="sr-only"
                  />
                  <span>{formData.category === cat ? '✓' : ''}</span>
                  <span>{cat}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* ================= 2. APPLICANT PARTICULARS ================= */}
        <div className="border border-black rounded-2xl overflow-hidden shadow-xs">
          <div 
            className="p-2.5 font-black text-xs uppercase tracking-wider text-black border-b border-black text-center"
            style={{ backgroundColor: colors.bannerBg }}
          >
            Candidate Biographical &amp; Family Particulars
          </div>

          <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Student Name */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Candidate's Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.student_name}
                onChange={e => setFormData({ ...formData, student_name: e.target.value })}
                placeholder="e.g. Ayesha Bibi"
                className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Father's Name */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Father's Name *
              </label>
              <input
                type="text"
                required
                value={formData.father_name}
                onChange={e => setFormData({ ...formData, father_name: e.target.value })}
                placeholder="e.g. Muhammad Ramzan"
                className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Father's Occupation */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Father's Occupation
              </label>
              <input
                type="text"
                value={formData.father_occupation}
                onChange={e => setFormData({ ...formData, father_occupation: e.target.value })}
                placeholder="e.g. Govt. Officer / Business / Agriculture"
                className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Guardian Name */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Guardian's Name &amp; Occupation
              </label>
              <input
                type="text"
                value={formData.guardian_name}
                onChange={e => setFormData({ ...formData, guardian_name: e.target.value })}
                placeholder="Guardian name (if different from father)"
                className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            {/* CNIC / B-Form */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Candidate C.N.I.C / B-Form No. * (13 Digits)
              </label>
              <input
                type="text"
                required
                value={formData.cnic}
                onChange={e => setFormData({ ...formData, cnic: e.target.value })}
                placeholder="32102-1234567-1"
                className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-mono font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Father CNIC */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Father's C.N.I.C No.
              </label>
              <input
                type="text"
                value={formData.father_cnic}
                onChange={e => setFormData({ ...formData, father_cnic: e.target.value })}
                placeholder="32102-7654321-3"
                className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-mono font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            {/* DOB & Gender */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-800 block mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dob}
                  onChange={e => setFormData({ ...formData, dob: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-medium focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="font-bold text-slate-800 block mb-1">Gender</label>
                <select
                  value={formData.gender}
                  onChange={e => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-bold focus:bg-white focus:outline-none"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
            </div>

            {/* Religion & Blood Group */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-800 block mb-1">Religion</label>
                <input
                  type="text"
                  value={formData.religion}
                  onChange={e => setFormData({ ...formData, religion: e.target.value })}
                  placeholder="Islam"
                  className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-medium"
                />
              </div>
              <div>
                <label className="font-bold text-slate-800 block mb-1">Blood Group</label>
                <select
                  value={formData.blood_group}
                  onChange={e => setFormData({ ...formData, blood_group: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-bold"
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
            </div>

            {/* Student Mobile & Father Mobile */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Student Mobile / WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value, student_mobile: e.target.value })}
                placeholder="0334-6719461"
                className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-mono font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Father Mobile#
              </label>
              <input
                type="tel"
                value={formData.father_mobile}
                onChange={e => setFormData({ ...formData, father_mobile: e.target.value })}
                placeholder="0330-5678786"
                className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-mono font-bold"
              />
            </div>

            {/* Permanent Address */}
            <div className="md:col-span-2">
              <label className="font-bold text-slate-800 block mb-1">
                Permanent Address *
              </label>
              <input
                type="text"
                required
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                placeholder="House #, Street / Mohalla, Dera Ghazi Khan"
                className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-medium"
              />
            </div>

            {/* Postal Address */}
            <div className="md:col-span-2">
              <label className="font-bold text-slate-800 block mb-1">
                Postal Address
              </label>
              <input
                type="text"
                value={formData.postal_address}
                onChange={e => setFormData({ ...formData, postal_address: e.target.value })}
                placeholder="Postal address for correspondence"
                className="w-full p-2.5 bg-slate-50 border border-black rounded-xl font-medium"
              />
            </div>
          </div>
        </div>

        {/* ================= 3. EMERGENCY CONTACT ================= */}
        <div className="border border-black rounded-2xl overflow-hidden shadow-xs">
          <div 
            className="p-2 font-black text-xs uppercase tracking-wider text-black border-b border-black text-center"
            style={{ backgroundColor: colors.bannerBg }}
          >
            Person to Notify In case of Emergency
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Emergency Contact Name</label>
              <input
                type="text"
                value={formData.emergency_name}
                onChange={e => setFormData({ ...formData, emergency_name: e.target.value })}
                placeholder="Muhammad Ramzan"
                className="w-full p-2 bg-slate-50 border border-black rounded-xl font-medium"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Occupation / Relation</label>
              <input
                type="text"
                value={formData.emergency_occupation}
                onChange={e => setFormData({ ...formData, emergency_occupation: e.target.value })}
                placeholder="Father / Guardian"
                className="w-full p-2 bg-slate-50 border border-black rounded-xl font-medium"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Emergency Contact No.</label>
              <input
                type="tel"
                value={formData.emergency_contact}
                onChange={e => setFormData({ ...formData, emergency_contact: e.target.value })}
                placeholder="0330-5678786"
                className="w-full p-2 bg-slate-50 border border-black rounded-xl font-mono font-bold"
              />
            </div>
          </div>
        </div>

        {/* ================= 4. ACADEMIC RECORD & SCIENCE MARKS ================= */}
        <div className="border border-black rounded-2xl overflow-hidden shadow-xs">
          <div 
            className="p-2 font-black text-xs uppercase tracking-wider text-black border-b border-black text-center"
            style={{ backgroundColor: colors.bannerBg }}
          >
            Academic Record &amp; Science Subjects Marks
          </div>

          <div className="p-4 space-y-4 text-xs">
            {/* Matric Row */}
            <div className="p-3 bg-slate-50 border border-slate-300 rounded-xl space-y-2">
              <span className="font-black text-xs uppercase text-slate-900 block border-b pb-1">
                1. Matriculation (Science)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Passing Year</label>
                  <input
                    type="text"
                    value={formData.matric_year}
                    onChange={e => setFormData({ ...formData, matric_year: e.target.value })}
                    className="w-full p-1.5 border border-black rounded-lg font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Obtained Marks</label>
                  <input
                    type="text"
                    value={formData.matric_marks}
                    onChange={e => setFormData({ ...formData, matric_marks: e.target.value })}
                    placeholder="945"
                    className="w-full p-1.5 border border-black rounded-lg font-mono font-bold text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Total Marks</label>
                  <input
                    type="text"
                    value={formData.matric_total}
                    onChange={e => setFormData({ ...formData, matric_total: e.target.value })}
                    className="w-full p-1.5 border border-black rounded-lg font-mono text-xs"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-bold text-slate-600 block">Board / University</label>
                  <input
                    type="text"
                    value={formData.matric_board}
                    onChange={e => setFormData({ ...formData, matric_board: e.target.value })}
                    className="w-full p-1.5 border border-black rounded-lg font-medium text-xs"
                  />
                </div>
              </div>

              {/* Matric Science Marks */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Physics Marks</label>
                  <input
                    type="text"
                    value={formData.science_matric_physics}
                    onChange={e => setFormData({ ...formData, science_matric_physics: e.target.value })}
                    className="w-full p-1 border border-black rounded font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Chemistry Marks</label>
                  <input
                    type="text"
                    value={formData.science_matric_chemistry}
                    onChange={e => setFormData({ ...formData, science_matric_chemistry: e.target.value })}
                    className="w-full p-1 border border-black rounded font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Biology Marks</label>
                  <input
                    type="text"
                    value={formData.science_matric_biology}
                    onChange={e => setFormData({ ...formData, science_matric_biology: e.target.value })}
                    className="w-full p-1 border border-black rounded font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            {/* F.Sc Row */}
            <div className="p-3 bg-slate-50 border border-slate-300 rounded-xl space-y-2">
              <span className="font-black text-xs uppercase text-slate-900 block border-b pb-1">
                2. F.Sc (Pre-Medical / Equivalent)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Passing Year</label>
                  <input
                    type="text"
                    value={formData.fsc_year}
                    onChange={e => setFormData({ ...formData, fsc_year: e.target.value })}
                    className="w-full p-1.5 border border-black rounded-lg font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Obtained Marks</label>
                  <input
                    type="text"
                    value={formData.fsc_marks}
                    onChange={e => setFormData({ ...formData, fsc_marks: e.target.value })}
                    placeholder="890"
                    className="w-full p-1.5 border border-black rounded-lg font-mono font-bold text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Total Marks</label>
                  <input
                    type="text"
                    value={formData.fsc_total}
                    onChange={e => setFormData({ ...formData, fsc_total: e.target.value })}
                    className="w-full p-1.5 border border-black rounded-lg font-mono text-xs"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-bold text-slate-600 block">Board / University</label>
                  <input
                    type="text"
                    value={formData.fsc_board}
                    onChange={e => setFormData({ ...formData, fsc_board: e.target.value })}
                    className="w-full p-1.5 border border-black rounded-lg font-medium text-xs"
                  />
                </div>
              </div>

              {/* F.Sc Science Marks */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Physics Marks</label>
                  <input
                    type="text"
                    value={formData.science_fsc_physics}
                    onChange={e => setFormData({ ...formData, science_fsc_physics: e.target.value })}
                    className="w-full p-1 border border-black rounded font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Chemistry Marks</label>
                  <input
                    type="text"
                    value={formData.science_fsc_chemistry}
                    onChange={e => setFormData({ ...formData, science_fsc_chemistry: e.target.value })}
                    className="w-full p-1 border border-black rounded font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">Biology Marks</label>
                  <input
                    type="text"
                    value={formData.science_fsc_biology}
                    onChange={e => setFormData({ ...formData, science_fsc_biology: e.target.value })}
                    className="w-full p-1 border border-black rounded font-mono text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= 5. COMPULSORY ATTESTED DOCUMENTS ================= */}
        <div className="border border-black rounded-2xl overflow-hidden shadow-xs">
          <div 
            className="p-2 font-black text-xs uppercase tracking-wider text-black border-b border-black text-center"
            style={{ backgroundColor: colors.bannerBg }}
          >
            Attested Copies of Documents Attached
          </div>
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-semibold">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.docs_matric}
                onChange={e => setFormData({ ...formData, docs_matric: e.target.checked })}
                className="w-4 h-4 text-black rounded"
              />
              <span>Matric Certificate</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.docs_fsc}
                onChange={e => setFormData({ ...formData, docs_fsc: e.target.checked })}
                className="w-4 h-4 text-black rounded"
              />
              <span>F.Sc Certificate</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.docs_cnic}
                onChange={e => setFormData({ ...formData, docs_cnic: e.target.checked })}
                className="w-4 h-4 text-black rounded"
              />
              <span>CNIC / Identity Card</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.docs_bform}
                onChange={e => setFormData({ ...formData, docs_bform: e.target.checked })}
                className="w-4 h-4 text-black rounded"
              />
              <span>B-Form Copy</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.docs_domicile}
                onChange={e => setFormData({ ...formData, docs_domicile: e.target.checked })}
                className="w-4 h-4 text-black rounded"
              />
              <span>Domicile Certificate</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.docs_picture}
                onChange={e => setFormData({ ...formData, docs_picture: e.target.checked })}
                className="w-4 h-4 text-black rounded"
              />
              <span>Passport Photos (Attested)</span>
            </label>
          </div>
        </div>

        {/* Declaration Undertaking */}
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs flex items-start gap-2.5">
          <input
            type="checkbox"
            required
            id="termsAccepted"
            checked={formData.termsAccepted}
            onChange={e => setFormData({ ...formData, termsAccepted: e.target.checked })}
            className="mt-0.5 w-4 h-4 text-emerald-600 rounded"
          />
          <label htmlFor="termsAccepted" className="text-slate-700 leading-relaxed cursor-pointer font-medium">
            I hereby certify that all information submitted in this admission form is true and complete to the best of my knowledge. I understand that any false statement will result in immediate disqualification and forfeiture of admission at Jinnah Institute of Nursing &amp; Allied Health Sciences.
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
          <button
            type="button"
            onClick={handleOpenPrintPreview}
            className="flex items-center gap-2 px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-400 rounded-2xl font-bold text-xs transition-all cursor-pointer active:scale-95 shadow-sm"
          >
            <Printer size={16} />
            <span>Preview Official Form &amp; Print PDF</span>
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`flex items-center gap-2 px-8 py-3.5 rounded-2xl font-black text-sm shadow-xl transition-all cursor-pointer active:scale-95 disabled:opacity-60 ${colors.primaryButton}`}
          >
            <Send size={18} />
            <span>{isSubmitting ? 'Submitting Form...' : 'Submit & Generate Official Form'}</span>
          </button>
        </div>
      </form>

      {/* Official Footer Contact matching Page 1 */}
      <div className="bg-black text-white text-center py-2 px-4">
        <p className="text-[11px] sm:text-xs font-black uppercase tracking-wider">
          Main Multan Road Opposite Honda Hi-sun Showroom Dera Ghazi Khan
        </p>
        <p className="text-xs sm:text-sm font-bold font-mono text-amber-400 mt-0.5">
          Help Desk: 0330-5678-786 &bull; 0334-671-9461
        </p>
      </div>
    </div>
  );
};
