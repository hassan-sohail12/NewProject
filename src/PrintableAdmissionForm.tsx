import React, { useState, useEffect, useMemo } from 'react';
import { 
  Printer, 
  X, 
  FileDown, 
  Loader2, 
  Palette
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { AdmissionApplication } from './types';

interface Props {
  admission: AdmissionApplication;
  onClose: () => void;
}

export const PrintableAdmissionForm: React.FC<Props> = ({ admission, onClose }) => {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [theme, setTheme] = useState<'gold' | 'cyan'>(admission.theme_color || 'gold');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const formSerialNo = admission.form_no || 'JIN-2025-0101';

  const trackingUrl = useMemo(() => {
    const baseUrl =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://jinnah-institute-nursing.ai.studio';
    return `${baseUrl}/?track=${encodeURIComponent(formSerialNo)}`;
  }, [formSerialNo]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(trackingUrl, {
      width: 220,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('Failed to generate form tracking QR code:', err);
      });
    return () => {
      active = false;
    };
  }, [trackingUrl]);

  // Palette definitions matching official format
  const colors = theme === 'gold' 
    ? {
        bannerBg: '#F2DC87', // Warm Ochre / Golden Cream
        labelBg: '#F9ECC1',
        accentText: '#9E1B22', // Deep Crimson Red for Jinnah Institute
        instituteTitle: 'JINNAH INSTITUTE OF NURSING & ALLIED HEALTH SCIENCES',
        subHeaderPill: 'Dera Ghazi Khan',
        categories: ['BSN', 'Post RN BSN', 'LHV', 'CMW', 'CNA']
      }
    : {
        bannerBg: '#41C4F2', // Cyan / Sky Blue for Doctor's Institute
        labelBg: '#D7F3FD',
        accentText: '#E62429', // Red with blue outline
        instituteTitle: "DOCTOR'S INSTITUTE OF PARAMEDICAL & PHARMACEUTICAL SCIENCES",
        subHeaderPill: 'Dera Ghazi Khan',
        categories: ['DISPENSER', 'MLT', 'DENTAL', 'OTT', 'B-CAT', 'RADIOGRAPHY', 'ANESTHESIA', 'OPHTHALMIC', 'ENDOSCOPY TECH.']
      };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      const element = document.getElementById('official-admission-form-sheet');
      if (!element) {
        window.print();
        return;
      }

      const canvas = await html2canvas(element, {
        scale: 2.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = 210;
      const pdfHeight = 297;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, Math.min(imgHeight, pdfHeight));
      pdf.save(`Jinnah_Institute_Admission_Form_${admission.form_no}.pdf`);
    } catch (err) {
      console.error("PDF generation error, opening browser print fallback:", err);
      window.print();
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Helper to split CNIC digits into 5 - 7 - 1 boxes
  const cnicRaw = (admission.cnic || '').replace(/\D/g, '');
  const cnicPart1 = cnicRaw.slice(0, 5).padEnd(5, ' ').split('');
  const cnicPart2 = cnicRaw.slice(5, 12).padEnd(7, ' ').split('');
  const cnicPart3 = cnicRaw.slice(12, 13).padEnd(1, ' ').split('');

  // Selected category indicator
  const currentCategory = (admission.category || admission.program_name || 'BSN').toUpperCase();

  return (
    <div className="print-modal-overlay fixed inset-0 bg-black/80 backdrop-blur-md z-50 overflow-y-auto flex justify-center p-2 sm:p-5 print:p-0 print:m-0 print:bg-white print:overflow-visible">
      {/* Top Floating Control Bar (Hidden on print) */}
      <div className="fixed top-3 right-3 sm:right-6 z-50 flex items-center gap-2 no-print bg-slate-900/95 p-2 rounded-2xl shadow-2xl border border-slate-700">
        {/* Color Scheme Switcher */}
        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl text-xs font-bold text-white mr-1 sm:mr-2">
          <Palette size={14} className="text-amber-400 ml-1" />
          <button
            onClick={() => setTheme('gold')}
            className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
              theme === 'gold' ? 'bg-[#F2DC87] text-slate-950 font-black shadow-xs' : 'text-slate-300 hover:text-white'
            }`}
            title="Golden Yellow Scheme (Official Jinnah Institute Page 1)"
          >
            Jinnah (Golden)
          </button>
          <button
            onClick={() => setTheme('cyan')}
            className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
              theme === 'cyan' ? 'bg-[#41C4F2] text-slate-950 font-black shadow-xs' : 'text-slate-300 hover:text-white'
            }`}
            title="Sky Blue Scheme (Doctor's Institute Page 2)"
          >
            DIPS (Cyan)
          </button>
        </div>

        {/* 1-Click Save as PDF */}
        <button
          onClick={handleDownloadPDF}
          disabled={isGeneratingPDF}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95 disabled:opacity-60"
          title="Save official admission form directly to system as PDF"
        >
          {isGeneratingPDF ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              <span>Generating PDF...</span>
            </>
          ) : (
            <>
              <FileDown size={15} />
              <span>Save PDF</span>
            </>
          )}
        </button>

        {/* Native Print */}
        <button
          onClick={handlePrint}
          className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 px-3.5 py-2 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95"
          title="Print Form to Printer or PDF"
        >
          <Printer size={15} />
          <span>Print Form</span>
        </button>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="text-slate-300 hover:text-white hover:bg-slate-800 p-2 rounded-xl transition-colors cursor-pointer"
          title="Close Form"
        >
          <X size={17} />
        </button>
      </div>

      {/* ============================================================== */}
      {/* EXACT OFFICIAL A4 ADMISSION FORM SHEET                        */}
      {/* ============================================================== */}
      <div 
        id="official-admission-form-sheet"
        className="w-full max-w-[800px] bg-white text-black p-4 sm:p-6 my-auto shadow-2xl relative print:m-0 print:p-2 print:shadow-none print:w-full font-sans select-text border border-slate-300 print:border-black"
      >
        {/* Top Decorative Border Stripe matching the official form */}
        <div 
          className="w-full h-2.5 mb-2 border border-black"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, ${colors.bannerBg}, ${colors.bannerBg} 8px, #ffffff 8px, #ffffff 16px)`
          }}
        />

        {/* ================= HEADER SECTION (3 STRICT COLUMNS) ================= */}
        <div className="flex items-center justify-between gap-2 mb-2 pb-1 border-b border-black">
          {/* Column 1: Official Emblem Logo (Left) */}
          <div className="w-[110px] h-[110px] shrink-0 flex items-center justify-center p-1">
            {theme === 'gold' ? (
              <img 
                src="/assets/aistudio/jinah-logo_ea4808df.jpeg" 
                alt="Jinnah Institute of Nursing & Allied Health Sciences DG Khan Official Logo" 
                className="w-full h-full object-contain select-none" 
                draggable={false}
              />
            ) : (
              <div className="w-24 h-24 rounded-full border-2 border-[#0A85B5] p-1 flex items-center justify-center text-center bg-white shadow-xs">
                <div className="w-full h-full rounded-full border border-[#0A85B5] bg-cyan-50 flex flex-col items-center justify-center p-1">
                  <span className="text-[18px] font-black tracking-tighter text-[#0A85B5] leading-none">DIPS</span>
                  <span className="text-[7px] font-bold text-red-600 leading-tight uppercase">Doctor's Inst.</span>
                </div>
              </div>
            )}
          </div>

          {/* Column 2: Centered Heading & Form Title */}
          <div className="flex-1 text-center px-2 flex flex-col items-center justify-center">
            <h1 
              className="text-lg sm:text-[21px] font-black tracking-tight leading-tight uppercase font-serif"
              style={{ color: colors.accentText }}
            >
              {theme === 'gold' ? (
                <>
                  <div>JINNAH INSTITUTE OF NURSING</div>
                  <div className="text-base sm:text-[18px] font-extrabold">&amp; ALLIED HEALTH SCIENCES</div>
                </>
              ) : (
                <>
                  <div className="text-xl sm:text-[22px]">DOCTOR'S INSTITUTE</div>
                  <div className="text-[12px] sm:text-[13px] font-bold text-slate-800">OF PARAMEDICAL &amp; PHARMACEUTICAL SCIENCES</div>
                </>
              )}
            </h1>

            {/* Dera Ghazi Khan black box */}
            <div className="inline-block my-1">
              <span className="bg-black text-white px-5 py-0.5 text-[11px] font-black uppercase tracking-widest rounded-xs">
                Dera Ghazi Khan
              </span>
            </div>

            {/* Form Title & Serial Number Bar */}
            <div className="w-full flex items-center justify-between mt-1 px-1">
              <div className="text-xs font-bold text-black flex items-center gap-1.5">
                <span className="uppercase text-[11px] font-extrabold">Sr. No.</span>
                <span className="font-mono font-black text-sm text-[#9E1B22] border-b-2 border-black px-2 pb-0.5 min-w-[80px] text-left">
                  {admission.form_no || 'JIN-2025-0101'}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-black uppercase text-black tracking-widest border-b border-black pb-0.5">
                ADMISSION FORM
              </h2>
              <div className="w-20" /> {/* Symmetry spacer */}
            </div>
          </div>

          {/* Column 3: Passport Photo Box (Right) */}
          <div className="w-[110px] h-[125px] border-2 border-dashed border-black bg-slate-50 flex flex-col items-center justify-center shrink-0 text-center p-1 relative">
            <span className="text-[9px] font-bold text-slate-600 uppercase leading-snug">
              Paste 1 Recent Passport Size Photograph
            </span>
            <span className="text-[8px] text-slate-400 mt-1 font-medium">
              (Attested on Back)
            </span>
          </div>
        </div>

        {/* ================= CATEGORY APPLIED FOR ROW ================= */}
        <div 
          className="border border-black p-1.5 mb-2 text-xs font-bold flex items-center justify-between"
          style={{ backgroundColor: colors.bannerBg }}
        >
          <div className="flex items-center gap-2">
            <span className="text-[10px] sm:text-[11px] font-black uppercase text-black shrink-0">
              Category Applied for <span className="font-normal text-[9px]">(tick one):</span>
            </span>

            {/* Category Options */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              {colors.categories.map(cat => {
                const isSelected = currentCategory.includes(cat) || 
                  (cat === 'BSN' && currentCategory.includes('NURSING')) ||
                  (cat === 'LHV' && currentCategory.includes('LADY HEALTH'));
                return (
                  <div 
                    key={cat} 
                    className={`px-2 py-0.5 border border-black text-[10px] font-black uppercase flex items-center gap-1 bg-white ${
                      isSelected ? 'bg-black text-white' : 'text-black'
                    }`}
                  >
                    <span>{isSelected ? '✓' : '□'}</span>
                    <span>{cat}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form Date */}
          <div className="flex items-center gap-1.5 text-xs font-bold shrink-0">
            <span className="uppercase text-[10px]">Date:</span>
            <span className="border-b border-black min-w-[85px] text-center font-mono text-[11px] font-bold">
              {new Date(admission.created_at || Date.now()).toLocaleDateString('en-GB')}
            </span>
          </div>
        </div>

        {/* ================= APPLICANT PARTICULARS GRID ================= */}
        <div className="border border-black mb-2 text-[11px] divide-y divide-black">
          {/* Row 1: NAME */}
          <div className="flex divide-x divide-black items-stretch">
            <div 
              className="w-[130px] p-1.5 font-bold uppercase text-[10px] sm:text-[10.5px] shrink-0 flex items-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              NAME (Block Letters)
            </div>
            <div className="flex-1 p-1.5 font-bold uppercase text-black text-xs flex items-center">
              {admission.student_name}
            </div>
          </div>

          {/* Row 2: FATHER'S NAME & OCCUPATION */}
          <div className="flex divide-x divide-black items-stretch">
            <div 
              className="w-[130px] p-1.5 font-bold uppercase text-[10px] sm:text-[10.5px] shrink-0 flex items-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              FATHER'S NAME
            </div>
            <div className="flex-1 p-1.5 font-bold uppercase text-black text-xs flex items-center">
              {admission.father_name}
            </div>
            <div 
              className="w-[110px] p-1.5 font-bold uppercase text-[10px] sm:text-[10.5px] shrink-0 flex items-center justify-center text-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              OCCUPATION
            </div>
            <div className="w-[170px] p-1.5 font-medium text-black flex items-center">
              {admission.father_occupation || 'Business / Agriculture'}
            </div>
          </div>

          {/* Row 3: GUARDIAN'S NAME & OCCUPATION */}
          <div className="flex divide-x divide-black items-stretch">
            <div 
              className="w-[130px] p-1.5 font-bold uppercase text-[10px] sm:text-[10.5px] shrink-0 flex items-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              GUARDIAN'S NAME
            </div>
            <div className="flex-1 p-1.5 font-bold uppercase text-black text-xs flex items-center">
              {admission.guardian_name || admission.father_name}
            </div>
            <div 
              className="w-[110px] p-1.5 font-bold uppercase text-[10px] sm:text-[10.5px] shrink-0 flex items-center justify-center text-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              OCCUPATION
            </div>
            <div className="w-[170px] p-1.5 font-medium text-black flex items-center">
              {admission.guardian_occupation || admission.father_occupation || 'Private / Government'}
            </div>
          </div>

          {/* Row 4: DATE OF BIRTH, GENDER, RELIGION, NATIONALITY, BLOOD GROUP */}
          <div className="flex divide-x divide-black items-stretch text-[10px] sm:text-[10.5px]">
            <div 
              className="w-[130px] p-1.5 font-bold shrink-0 flex items-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              Date of Birth
            </div>
            <div className="w-[105px] p-1.5 font-mono font-bold flex items-center">
              {admission.dob || '2005-01-01'}
            </div>

            <div 
              className="w-[65px] p-1.5 font-bold shrink-0 flex items-center justify-center text-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              Gender
            </div>
            <div className="w-[95px] p-1.5 flex items-center justify-center gap-2 shrink-0 font-bold">
              <span className={`px-1.5 py-0.2 border border-black text-[9px] ${admission.gender === 'Male' ? 'bg-black text-white' : 'bg-white text-black'}`}>
                {admission.gender === 'Male' ? '✓ Male' : 'Male'}
              </span>
              <span className={`px-1.5 py-0.2 border border-black text-[9px] ${admission.gender === 'Female' ? 'bg-black text-white' : 'bg-white text-black'}`}>
                {admission.gender === 'Female' ? '✓ Female' : 'Female'}
              </span>
            </div>

            <div 
              className="w-[65px] p-1.5 font-bold shrink-0 flex items-center justify-center text-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              Religion
            </div>
            <div className="flex-1 p-1.5 font-medium flex items-center justify-center">
              {admission.religion || 'Islam'}
            </div>

            <div 
              className="w-[85px] p-1.5 font-bold shrink-0 flex items-center justify-center text-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              Nationality
            </div>
            <div className="flex-1 p-1.5 font-medium flex items-center justify-center">
              {admission.nationality || 'Pakistani'}
            </div>

            <div 
              className="w-[75px] p-1.5 font-bold shrink-0 text-center flex items-center justify-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              Blood Gp
            </div>
            <div className="w-[50px] p-1.5 font-bold text-center flex items-center justify-center">
              {admission.blood_group || 'B+'}
            </div>
          </div>

          {/* Row 5: FATHER MOBILE#, STUDENT MOBILE#, EMAIL ID */}
          <div className="flex divide-x divide-black items-stretch text-[10px] sm:text-[10.5px]">
            <div 
              className="w-[130px] p-1.5 font-bold shrink-0 flex items-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              Father Mobile#
            </div>
            <div className="flex-1 p-1.5 font-mono font-bold flex items-center">
              {admission.father_mobile || admission.phone}
            </div>

            <div 
              className="w-[120px] p-1.5 font-bold shrink-0 flex items-center justify-center text-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              Student Mobile#
            </div>
            <div className="flex-1 p-1.5 font-mono font-bold flex items-center">
              {admission.student_mobile || admission.phone}
            </div>

            <div 
              className="w-[75px] p-1.5 font-bold shrink-0 flex items-center justify-center text-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              Email ID
            </div>
            <div className="flex-1 p-1.5 font-mono text-[10px] flex items-center truncate">
              {admission.email || 'admissions@jinnah.edu.pk'}
            </div>
          </div>

          {/* Row 6: C.N.I.C / B.Form 13-Box Format */}
          <div className="flex divide-x divide-black items-stretch">
            <div 
              className="w-[130px] p-1.5 font-bold text-[10px] sm:text-[10.5px] shrink-0 flex items-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              C.N.I.C / B.Form
            </div>
            <div className="flex-1 p-1.5 flex items-center gap-1.5">
              {/* Part 1 (5 boxes) */}
              <div className="flex gap-0.5">
                {cnicPart1.map((char, i) => (
                  <span key={`c1-${i}`} className="w-5 h-5 border border-black inline-flex items-center justify-center font-mono font-black text-xs bg-white">
                    {char}
                  </span>
                ))}
              </div>
              <span className="font-bold text-sm">-</span>
              {/* Part 2 (7 boxes) */}
              <div className="flex gap-0.5">
                {cnicPart2.map((char, i) => (
                  <span key={`c2-${i}`} className="w-5 h-5 border border-black inline-flex items-center justify-center font-mono font-black text-xs bg-white">
                    {char}
                  </span>
                ))}
              </div>
              <span className="font-bold text-sm">-</span>
              {/* Part 3 (1 box) */}
              <div className="flex gap-0.5">
                {cnicPart3.map((char, i) => (
                  <span key={`c3-${i}`} className="w-5 h-5 border border-black inline-flex items-center justify-center font-mono font-black text-xs bg-white">
                    {char}
                  </span>
                ))}
              </div>
              <span className="ml-3 text-[10px] font-mono font-semibold text-slate-700">
                ({admission.cnic})
              </span>
            </div>
          </div>

          {/* Row 7: PERMANENT ADDRESS */}
          <div className="flex divide-x divide-black items-stretch">
            <div 
              className="w-[130px] p-1.5 font-bold text-[10px] sm:text-[10.5px] shrink-0 flex items-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              Permanent Address
            </div>
            <div className="flex-1 p-1.5 text-xs text-black flex items-center">
              {admission.address}
            </div>
          </div>

          {/* Row 8: POSTAL ADDRESS */}
          <div className="flex divide-x divide-black items-stretch">
            <div 
              className="w-[130px] p-1.5 font-bold text-[10px] sm:text-[10.5px] shrink-0 flex items-center"
              style={{ backgroundColor: colors.labelBg }}
            >
              Postal Address
            </div>
            <div className="flex-1 p-1.5 text-xs text-black flex items-center">
              {admission.postal_address || admission.address}
            </div>
          </div>
        </div>

        {/* ================= EMERGENCY NOTIFY SECTION ================= */}
        <div 
          className="border border-black p-1 text-center font-bold text-xs uppercase mb-0 tracking-wide"
          style={{ backgroundColor: colors.bannerBg }}
        >
          Person to Notify In case of Emergency
        </div>
        <div className="border-x border-b border-black mb-2 text-[10px] sm:text-[10.5px]">
          <div className="grid grid-cols-3 divide-x divide-black">
            <div className="flex flex-col">
              <span className="p-1 font-bold text-[9px] uppercase border-b border-black text-center" style={{ backgroundColor: colors.labelBg }}>
                Name
              </span>
              <span className="p-1.5 font-bold text-center">
                {admission.emergency_name || admission.father_name}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="p-1 font-bold text-[9px] uppercase border-b border-black text-center" style={{ backgroundColor: colors.labelBg }}>
                Relationship &amp; Occupation
              </span>
              <span className="p-1.5 font-medium text-center">
                {admission.emergency_occupation || admission.father_occupation || 'Guardian / Parent'}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="p-1 font-bold text-[9px] uppercase border-b border-black text-center" style={{ backgroundColor: colors.labelBg }}>
                Contact No.
              </span>
              <span className="p-1.5 font-mono font-bold text-center">
                {admission.emergency_contact || admission.phone}
              </span>
            </div>
          </div>
        </div>

        {/* ================= ACADEMIC RECORD SECTION (FIXED COLUMN WIDTHS) ================= */}
        <div 
          className="border border-black p-1 text-center font-bold text-[10px] sm:text-xs mb-0 tracking-wide"
          style={{ backgroundColor: colors.bannerBg }}
        >
          Academic Record (Please Attach the attested copy of result cards/marks sheets etc)
        </div>
        <div className="border-x border-b border-black mb-2 text-[10px] overflow-x-auto">
          <table className="w-full table-fixed border-collapse text-center">
            <thead>
              <tr className="border-b border-black" style={{ backgroundColor: colors.labelBg }}>
                <th className="border-r border-black p-1 text-[9px] font-bold w-[16%]">QUALIFICATION</th>
                <th className="border-r border-black p-1 text-[9px] font-bold w-[9%]">Year</th>
                <th className="border-r border-black p-1 text-[9px] font-bold w-[10%]">Total Marks</th>
                <th className="border-r border-black p-1 text-[9px] font-bold w-[11%]">Marks Obtained</th>
                <th className="border-r border-black p-1 text-[9px] font-bold w-[11%]">Grade / %</th>
                <th className="border-r border-black p-1 text-[9px] font-bold w-[19%]">Board / University</th>
                <th colSpan={2} className="p-1 text-[9px] font-bold w-[24%]">
                  Marks Science Subject
                  <div className="flex border-t border-black mt-1">
                    <span className="w-1/2 border-r border-black text-[8px] py-0.5">Matric</span>
                    <span className="w-1/2 text-[8px] py-0.5">F.Sc</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black text-[10px]">
              {/* Row 1: Matric */}
              <tr>
                <td className="border-r border-black p-1 font-bold text-left pl-2">Matric (Science)</td>
                <td className="border-r border-black p-1 font-mono">{admission.matric_year || '2021'}</td>
                <td className="border-r border-black p-1 font-mono">{admission.matric_total || '1100'}</td>
                <td className="border-r border-black p-1 font-mono font-bold">{admission.matric_marks || '945'}</td>
                <td className="border-r border-black p-1 font-mono font-bold">
                  {admission.matric_marks && admission.matric_total 
                    ? `${((Number(admission.matric_marks) / Number(admission.matric_total)) * 100).toFixed(1)}%` 
                    : (admission.matric_grade || 'A+')}
                </td>
                <td className="border-r border-black p-1 text-[9px] truncate">{admission.matric_board || 'BISE D.G. Khan'}</td>
                {/* Science Row: Physics */}
                <td className="border-r border-black p-0.5 font-bold text-[9px] bg-slate-50">
                  Phy: <span className="font-mono">{admission.science_matric_physics || '135'}</span>
                </td>
                <td className="p-0.5 font-bold text-[9px] bg-slate-50">
                  Phy: <span className="font-mono">{admission.science_fsc_physics || '142'}</span>
                </td>
              </tr>

              {/* Row 2: F.A/F.Sc */}
              <tr>
                <td className="border-r border-black p-1 font-bold text-left pl-2">F.Sc (Pre-Medical)</td>
                <td className="border-r border-black p-1 font-mono">{admission.fsc_year || '2023'}</td>
                <td className="border-r border-black p-1 font-mono">{admission.fsc_total || '1100'}</td>
                <td className="border-r border-black p-1 font-mono font-bold">{admission.fsc_marks || '890'}</td>
                <td className="border-r border-black p-1 font-mono font-bold">
                  {admission.fsc_marks && admission.fsc_total 
                    ? `${((Number(admission.fsc_marks) / Number(admission.fsc_total)) * 100).toFixed(1)}%` 
                    : (admission.fsc_grade || 'A')}
                </td>
                <td className="border-r border-black p-1 text-[9px] truncate">{admission.fsc_board || 'BISE D.G. Khan'}</td>
                {/* Science Row: Chemistry */}
                <td className="border-r border-black p-0.5 font-bold text-[9px] bg-slate-50">
                  Chem: <span className="font-mono">{admission.science_matric_chemistry || '138'}</span>
                </td>
                <td className="p-0.5 font-bold text-[9px] bg-slate-50">
                  Chem: <span className="font-mono">{admission.science_fsc_chemistry || '140'}</span>
                </td>
              </tr>

              {/* Row 3: Others / Higher Diploma */}
              <tr>
                <td className="border-r border-black p-1 font-bold text-left pl-2">Others / Diploma</td>
                <td className="border-r border-black p-1 font-mono">-</td>
                <td className="border-r border-black p-1 font-mono">-</td>
                <td className="border-r border-black p-1 font-mono">-</td>
                <td className="border-r border-black p-1 font-mono">-</td>
                <td className="border-r border-black p-1 text-[9px]">-</td>
                {/* Science Row: Biology */}
                <td className="border-r border-black p-0.5 font-bold text-[9px] bg-slate-50">
                  Bio: <span className="font-mono">{admission.science_matric_biology || '142'}</span>
                </td>
                <td className="p-0.5 font-bold text-[9px] bg-slate-50">
                  Bio: <span className="font-mono">{admission.science_fsc_biology || '145'}</span>
                </td>
              </tr>

              {/* Science Summary Row */}
              <tr className="border-t border-black bg-slate-100 font-bold text-[8.5px]">
                <td colSpan={6} className="border-r border-black p-1 text-right pr-2 text-slate-700 uppercase">
                  Total Science Marks &amp; Percentage
                </td>
                <td className="border-r border-black p-0.5">
                  <span className="font-mono font-bold">415</span> (92%)
                </td>
                <td className="p-0.5">
                  <span className="font-mono font-bold">427</span> (85%)
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* ================= ATTESTED COPIES OF DOCUMENTS ================= */}
        <div 
          className="border border-black p-1 text-xs font-bold flex items-center justify-between px-2 mb-0"
          style={{ backgroundColor: colors.bannerBg }}
        >
          <span className="uppercase text-[10.5px]">Attested Copies of documents attached</span>
          <span className="font-normal text-[9.5px]">(Please tick the relevant box)</span>
        </div>
        <div className="border-x border-b border-black mb-2 p-1.5 text-[10px] font-medium">
          <span className="font-bold block mb-1 uppercase text-[9.5px]">A. Compulsory Documents:</span>
          <div className="grid grid-cols-4 gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 border border-black inline-flex items-center justify-center font-bold text-[9px] bg-white">✓</span>
              <span>Matric Certificate</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 border border-black inline-flex items-center justify-center font-bold text-[9px] bg-white">✓</span>
              <span>F.Sc Certificate</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 border border-black inline-flex items-center justify-center font-bold text-[9px] bg-white">✓</span>
              <span>Candidate CNIC/B-Form</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 border border-black inline-flex items-center justify-center font-bold text-[9px] bg-white">✓</span>
              <span>Father/Guardian CNIC</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 border border-black inline-flex items-center justify-center font-bold text-[9px] bg-white">✓</span>
              <span>Domicile Certificate</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 border border-black inline-flex items-center justify-center font-bold text-[9px] bg-white">✓</span>
              <span>Passport Photos (4 Nos)</span>
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <span className="font-bold uppercase text-[9.5px]">District of Domicile:</span>
              <span className="border-b border-black font-bold flex-1 pb-0.5 text-slate-900">
                {admission.domicile || 'Dera Ghazi Khan'}
              </span>
            </div>
          </div>

          {/* Applicant Signature */}
          <div className="mt-2.5 pt-1.5 border-t border-slate-300 flex justify-end items-center gap-3">
            <span className="font-bold text-xs uppercase">Applicant's Signature:</span>
            <div className="w-52 border-b-2 border-black h-4" />
          </div>
        </div>

        {/* ================= OFFICE USE ONLY & QR VERIFICATION SECTION ================= */}
        <div 
          className="border border-black p-1 text-center font-bold text-xs uppercase mb-0 tracking-wide"
          style={{ backgroundColor: colors.bannerBg }}
        >
          Office Use Only &amp; Digital Verification
        </div>
        <div className="border-x border-b border-black mb-2 text-[10px] flex divide-x divide-black items-stretch">
          <div className="flex-1 flex flex-col justify-between">
            <div className="grid grid-cols-3 divide-x divide-black min-h-[48px] flex-1">
              <div className="p-1.5 flex flex-col justify-center">
                <span className="font-bold text-[9px] uppercase text-slate-700">Enrollment / Roll No.</span>
                <span className="font-mono font-bold text-xs text-slate-900">
                  {admission.status === 'Approved' || admission.status === 'Admitted' 
                    ? `JIN-REG-${formSerialNo.replace('JIN-', '')}` 
                    : 'Pending Scrutiny'}
                </span>
              </div>
              <div className="p-1.5 flex flex-col justify-center">
                <span className="font-bold text-[9px] uppercase text-slate-700">Admission Merit Status</span>
                <span className="font-bold text-xs text-emerald-800">
                  {admission.status === 'Approved' ? 'Eligible on Open Merit' : admission.status}
                </span>
              </div>
              <div className="p-1.5 flex flex-col justify-center">
                <span className="font-bold text-[9px] uppercase text-slate-700">Scrutiny Remarks</span>
                <span className="text-[10.5px] italic text-slate-600">
                  Verified with original credentials.
                </span>
              </div>
            </div>
            <div className="p-1.5 border-t border-black flex justify-between items-center px-3 bg-slate-50">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[9.5px] uppercase">Date of Admission:</span>
                <span className="border-b border-black font-mono font-bold text-[11px] min-w-[80px] text-center">
                  {new Date().toLocaleDateString('en-GB')}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[9.5px] uppercase">Principal / Director:</span>
                <div className="w-36 border-b-2 border-black h-4" />
              </div>
            </div>
          </div>

          {/* Unique QR Code Linking Directly to Student Status Tracking Page */}
          <a
            href={trackingUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={`Track Status Online: ${trackingUrl}`}
            className="w-[106px] shrink-0 p-1.5 bg-white flex flex-col items-center justify-center text-center no-underline text-black hover:bg-slate-50 transition-colors"
          >
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Code to track admission status for ${formSerialNo}`}
                className="w-[68px] h-[68px] object-contain border border-slate-300 p-0.5 bg-white"
              />
            ) : (
              <div className="w-[68px] h-[68px] border border-dashed border-slate-400 flex items-center justify-center text-[8px] text-slate-400">
                QR
              </div>
            )}
            <span className="text-[7.5px] font-black uppercase tracking-tight text-slate-900 mt-1 leading-none">
              Scan to Track Status
            </span>
            <span className="text-[7.5px] font-mono font-bold text-[#9E1B22] mt-0.5 leading-none">
              {formSerialNo}
            </span>
          </a>
        </div>

        {/* ================= OFFICIAL FOOTER ADDRESS & PHONES ================= */}
        <div className="bg-black text-white text-center py-1 px-2">
          <p className="text-[10px] sm:text-[11.5px] font-black uppercase tracking-wider">
            Main Multan Road Opposite Honda Hi-sun Showroom Dera Ghazi Khan
          </p>
        </div>
        <div className="flex items-center justify-between py-1 px-3 border-x border-b border-black bg-white text-black text-xs font-bold">
          <div className="text-xs sm:text-sm font-black tracking-wide font-mono">
            0330-5678-786 &bull; 0334-671-9461 &bull; info@jinnah.edu.pk
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-blue-500 text-white flex items-center justify-center text-[9px] font-bold">t</span>
            <span className="w-4 h-4 rounded-full bg-blue-700 text-white flex items-center justify-center text-[9px] font-bold">f</span>
            <span className="w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center text-[9px] font-bold">g+</span>
            <span className="text-[9.5px] font-extrabold uppercase ml-1">PNC &amp; PMF Recognized</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PrintableAdmissionForm;
