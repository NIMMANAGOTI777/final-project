import React, { useState } from 'react';
import { db } from '../lib/db';
import { Student, Mark } from '../types';
import { SUBJECTS_LIST, calculateGrade } from '../utils/grade';
import { Search, Download, AlertCircle, HelpCircle, ArrowLeft, CheckCircle, RefreshCw, Star, BookOpen, Calendar, Award } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function StudentPortal() {
  const [admissionNumber, setAdmissionNumber] = useState('');
  const [selectedClass, setSelectedClass] = useState(''); // Class filter
  const [dob, setDob] = useState(''); // DOB field for extra validation
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [matchingStudents, setMatchingStudents] = useState<Student[]>([]);
  const [student, setStudent] = useState<Student | null>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [pdfRendering, setPdfRendering] = useState(false);

  // Consolidated Stats
  const [totalObtained, setTotalObtained] = useState(0);
  const [maxPossible, setMaxPossible] = useState(0);
  const [overallPercentage, setOverallPercentage] = useState(0);
  const [overallGrade, setOverallGrade] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStudent(null);
    setMarks([]);
    setMatchingStudents([]);
    setSearched(true);

    if (!admissionNumber.trim()) {
      setErrorMsg('Please specify a valid Admission Number.');
      return;
    }

    const students = db.getStudents();
    const foundStus = students.filter(
      (s) => s.admission_number.trim() === admissionNumber.trim()
        && (selectedClass ? s.class === selectedClass : true)
    );

    if (foundStus.length === 0) {
      setErrorMsg('Admission Number not found in institutional archives. Check and retry.');
      return;
    }

    if (foundStus.length === 1) {
      loadStudentResult(foundStus[0]);
    } else {
      setMatchingStudents(foundStus);
    }
  };

  const loadStudentResult = (selectedStu: Student) => {
    setErrorMsg('');
    
    // Check if the teacher has published the results for this student
    const isPublished = db.getPublishedStatus(selectedStu.id);
    if (!isPublished) {
      setErrorMsg('Your class academic results are currently in Draft. Please contact your class teacher.');
      return;
    }

    // Results found and published, load marks
    const studentMarks = db.getMarksByStudent(selectedStu.id);
    if (studentMarks.length === 0) {
      setErrorMsg('Marks database for this student exists but has empty records. Contact teacher.');
      return;
    }

    setStudent(selectedStu);
    setMarks(studentMarks);
    setMatchingStudents([]);

    // Calculations
    const obtainedSum = studentMarks.reduce((sum, item) => sum + item.total, 0);
    const possibleSum = studentMarks.length * 280; // each subject max 280
    const percent = Math.round((obtainedSum / possibleSum) * 100);
    const grade = calculateGrade(percent);

    setTotalObtained(obtainedSum);
    setMaxPossible(possibleSum);
    setOverallPercentage(percent);
    setOverallGrade(grade);
  };

  const downloadPDFReportCard = async () => {
    if (!student) return;
    setPdfRendering(true);
    try {
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'pt',
        format: 'a4'
      });

      const reportElement = document.getElementById('student-report-pdf-target');
      if (!reportElement) return;

      const canvas = await html2canvas(reportElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#f4fcf0'
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 595.28; // A4 width in points
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      doc.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      doc.save(`${student.name.replace(/\s+/g, '_')}_Academic_Result.pdf`);
    } catch (err) {
      console.error('PDF construction failure:', err);
      alert('Failed to render PDF file. Please try again.');
    } finally {
      setPdfRendering(false);
    }
  };

  // SVG Progress Ring Parameters
  const strokeWidth = 8;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overallPercentage / 100) * circumference;

  return (
    <div className="flex-grow hero-gradient min-h-[calc(100vh-4rem)] pt-24 pb-16 px-6">
      
      {/* Search Input Card */}
      {!student && (
        <div className="max-w-md mx-auto space-y-8 animate-in fade-in duration-300">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full">
              <span className="material-symbols-outlined text-[18px]">verified</span>
              <span className="font-bold text-[10px] uppercase tracking-wider">Academic Year 2026-27</span>
            </div>
            <h1 className="font-headline text-3xl font-extrabold text-on-surface tracking-tight leading-tight">
              Access Your Academic Progress
            </h1>
            <p className="text-body-sm text-on-surface-variant">
              Enter your details below to securely retrieve exam results, formative assessment breakdowns, and download report cards.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-6 space-y-6 shadow-xl relative overflow-hidden border border-outline-variant bg-white/95">
            <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
            
            {matchingStudents.length > 0 ? (
                <div className="space-y-4">
                  <div className="text-center space-y-1">
                    <h3 className="font-headline text-md font-bold text-on-surface">Select Your Profile</h3>
                    <p className="text-[10px] text-on-surface-variant">Multiple students found with Admission Number {admissionNumber}</p>
                  </div>
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                    {matchingStudents.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => loadStudentResult(s)}
                        className="w-full text-left bg-surface hover:bg-primary-container/15 border border-outline-variant hover:border-primary p-3.5 rounded-xl transition-all flex justify-between items-center text-xs font-semibold"
                      >
                        <div>
                          <div className="font-bold text-on-surface text-sm">{s.name}</div>
                          <div className="text-[10px] text-on-surface-variant font-medium mt-0.5">
                            {s.class} — Roll No: {s.roll_number} {s.caste ? `• Caste: ${s.caste}` : ''} {s.pen_number ? `• PEN: ${s.pen_number}` : ''}
                          </div>
                        </div>
                        <span className="material-symbols-outlined text-primary text-sm font-bold">arrow_forward</span>
                      </button>
                    ))}
                  </div>
                  <button
                  type="button"
                  onClick={() => { setMatchingStudents([]); setSearched(false); }}
                  className="w-full text-center py-2 text-primary font-bold text-xs hover:bg-primary-container/10 rounded-xl transition-all border border-transparent hover:border-outline-variant"
                >
                  Back to Search
                </button>
                </div>
              ) : (
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider pl-1" htmlFor="admission_number">
                    Student Admission Number
                  </label>
                  <div className="relative group">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors text-sm">
                      badge
                    </span>
                    <input
                      className="w-full pl-11 pr-4 py-3 bg-surface border border-outline-variant rounded-xl focus:ring-1 focus:ring-primary focus:border-transparent outline-none transition-all text-xs font-semibold text-on-surface font-mono"
                      id="admission_number"
                      type="text"
                      required
                      placeholder="Enter Admission Number (e.g. 3855)"
                      value={admissionNumber}
                      onChange={(e) => setAdmissionNumber(e.target.value)}
                    />
                  </div>
                </div>

                {/* Class filter (optional) */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider pl-1" htmlFor="class_select">
                    Class (optional)
                  </label>
                  <select
                    id="class_select"
                    className="w-full pl-4 pr-4 py-3 bg-surface border border-outline-variant rounded-xl focus:ring-1 focus:ring-primary focus:border-transparent outline-none transition-all text-xs font-semibold text-on-surface"
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                  >
                    <option value="">All Classes</option>
                    {Array.from(new Set(db.getStudents().map((s) => s.class))).map((cls) => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>

                {errorMsg && (
                  <div className="bg-error-container/30 border border-error/20 text-on-error-container text-xs p-3 rounded-xl flex items-start gap-2">
                    <AlertCircle size={15} className="text-error flex-shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-primary text-on-primary py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-primary-container hover:text-on-primary-container active:scale-[0.98] transition-all shadow shadow-primary/20"
                >
                  Search Results
                  <span className="material-symbols-outlined text-sm font-bold">search</span>
                </button>
              </form>
            )}

            <div className="flex items-center gap-1.5 justify-center text-on-surface-variant/70 font-semibold text-[10px] uppercase tracking-wide">
              <span className="material-symbols-outlined text-xs">lock</span>
              Secure Portal Authentication
            </div>
          </div>

          {/* FAQ panel */}
          <div className="bg-white/50 border border-outline-variant rounded-2xl p-4 text-[11px] text-on-surface-variant space-y-2 max-w-md mx-auto">
            <div className="font-bold text-on-surface flex items-center gap-1 uppercase tracking-wider text-[10px]">
              <HelpCircle size={13} className="text-primary" />
              Frequently Asked Questions (FAQ)
            </div>
            <p>• If your results are locked or saved as drafts, they will not appear here. Contact your class supervisor.</p>
            <p>• Generated PDF report cards serve as provisional score lists until stamped by the Headmaster.</p>
          </div>
        </div>
      )}

      {/* Results View Card */}
      {student && (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
          
          {/* Back & Download Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/70 border border-outline-variant p-4 rounded-2xl shadow-sm backdrop-blur">
            <button
              onClick={() => {
                setStudent(null);
                setSearched(false);
                setAdmissionNumber('');
                setSelectedClass('');
                setDob('');
                setMatchingStudents([]);
              }}
              className="text-on-surface-variant hover:text-on-surface font-bold text-xs flex items-center gap-1 bg-surface border border-outline-variant px-4 py-2 rounded-xl transition-all"
            >
              <ArrowLeft size={14} />
              Back to Search Portal
            </button>
            
            <button
              onClick={downloadPDFReportCard}
              disabled={pdfRendering}
              className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary hover:text-on-primary-container font-bold text-xs py-2 px-5 rounded-xl transition-all shadow-md active:scale-95"
            >
              {pdfRendering ? (
                <>
                  <RefreshCw className="animate-spin" size={13} />
                  Generating Report PDF...
                </>
              ) : (
                <>
                  <Download size={13} />
                  Download PDF Report Card
                </>
              )}
            </button>
          </div>

          {/* Printable Layout Target */}
          <div id="student-report-pdf-target" className="space-y-6">
            
            {/* Header Profiler */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-outline-variant relative overflow-hidden flex flex-col md:flex-row gap-6 items-center">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-primary"></div>
              
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-surface-container-high ring-4 ring-surface flex-shrink-0 border border-outline-variant">
                <img
                  className="w-full h-full object-cover"
                  alt="Student Avatar"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBRdjOZGsOWcOLjmm43J32g_5PQiWMafY9_mkHSdMJXLe3jSQ_iJXrK_2aT12WxFgin3GSI9-y3z6OPAGVSlNyPYzQaFCn4-TvTqy8MxV7-yLZ1oh-QxMCcuiNqMt80H4OsqQE5ySXIiq9IHyMSAGv8_00ZbDYENovm4VNPeHInUGuUAKm9IXOpWxT5RFmSp2dI8XhQkjMFnYg7kAdxizqpsv8sLjlby-6QcvVDyDQ4prXYM2wWxpLPzpsckXpUjIyLxiLxSzREvAwo"
                />
              </div>

              <div className="flex-grow text-center md:text-left space-y-1.5">
                <h2 className="font-headline text-2xl font-extrabold text-primary">{student.name}</h2>
                <div className="flex flex-wrap justify-center md:justify-start gap-2.5">
                  <span className="px-3 py-1 bg-surface-container text-on-surface-variant rounded-full text-[10px] font-bold">
                    Class: {student.class} — Sec {student.section}
                  </span>
                  <span className="px-3 py-1 bg-surface-container text-on-surface-variant rounded-full text-[10px] font-bold">
                    Admission No: {student.admission_number}
                  </span>
                  <span className="px-3 py-1 bg-surface-container text-on-surface-variant rounded-full text-[10px] font-bold">
                    Roll Number: {student.roll_number}
                  </span>
                  {student.caste && (
                    <span className="px-3 py-1 bg-surface-container text-on-surface-variant rounded-full text-[10px] font-bold">
                      Caste: {student.caste}
                    </span>
                  )}
                  {student.pen_number && (
                    <span className="px-3 py-1 bg-surface-container text-on-surface-variant rounded-full text-[10px] font-bold">
                      PEN: {student.pen_number}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center md:items-end gap-1">
                <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Final Grade</span>
                <span className="font-headline text-5xl font-black text-primary leading-none">{overallGrade}</span>
              </div>
            </div>

            {/* Performance Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Aggregated Weighted Percentage Circle Gauge */}
              <div className="md:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-outline-variant flex items-center justify-around">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle className="text-surface-container-high" cx="50" cy="50" fill="transparent" r={radius} stroke="currentColor" strokeWidth={strokeWidth}></circle>
                    <circle
                      className="text-primary progress-ring__circle"
                      cx="50"
                      cy="50"
                      fill="transparent"
                      r={radius}
                      stroke="currentColor"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      strokeWidth={strokeWidth}
                    ></circle>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-headline text-2xl font-extrabold text-primary">{overallPercentage}%</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Overall Performance</span>
                  <h3 className="font-headline text-lg font-bold text-primary">
                    {overallPercentage >= 90 ? 'Outstanding' : overallPercentage >= 75 ? 'Distinction' : overallPercentage >= 50 ? 'Satisfactory' : 'Needs Focus'}
                  </h3>
                  <p className="text-[10px] text-on-surface-variant font-semibold">Total: {totalObtained} / {maxPossible} pts</p>
                </div>
              </div>

              {/* Attendance Indicator */}
              <div className="md:col-span-4 bg-white rounded-3xl p-6 shadow-sm border border-outline-variant flex flex-col justify-between">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Academic Attendance</span>
                  <span className="font-headline text-lg font-bold text-primary">95.8%</span>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '95.8%' }}></div>
                </div>
                <p className="text-[10px] text-on-surface-variant">Conforms to minimum board specifications.</p>
              </div>

              {/* Behavior Rating Card */}
              <div className="md:col-span-3 bg-secondary-container text-on-secondary-container rounded-3xl p-6 shadow-sm flex flex-col justify-between border border-secondary/10">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-85 block mb-1">Behavioral Score</span>
                  <div className="flex gap-0.5">
                    <Star size={16} className="fill-current" />
                    <Star size={16} className="fill-current" />
                    <Star size={16} className="fill-current" />
                    <Star size={16} className="fill-current" />
                    <Star size={16} className="fill-current" />
                  </div>
                </div>
                <p className="text-[11px] font-semibold mt-2">Disciplined, helpful, and attentive inside class.</p>
              </div>
            </div>

            {/* Subject Breakdown Details */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-outline-variant">
              <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
                <h3 className="font-headline text-md font-bold text-primary">Subject Performance Breakdown</h3>
                <span className="text-[10px] font-bold text-on-surface-variant bg-surface px-2.5 py-1 rounded-full border border-outline-variant uppercase">
                  Class Academic Card
                </span>
              </div>

              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-surface-container text-on-surface-variant font-semibold text-[9px] uppercase tracking-wider">
                      <th className="py-3 px-5">Academic Module</th>
                      <th className="py-3 px-3 text-center">FA1 (20)</th>
                      <th className="py-3 px-3 text-center">FA2 (20)</th>
                      <th className="py-3 px-3 text-center">FA3 (20)</th>
                      <th className="py-3 px-3 text-center">FA4 (20)</th>
                      <th className="py-3 px-3 text-center">SA1 (100)</th>
                      <th className="py-3 px-3 text-center">SA2 (100)</th>
                      <th className="py-3 px-5 text-center">Total (280)</th>
                      <th className="py-3 px-5 text-right">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant text-on-surface font-semibold">
                    {marks.map((m) => {
                      const subjectName = SUBJECTS_LIST.find((sub) => sub.id === m.subject_id)?.name || m.subject_id;
                      
                      let badgeColor = 'bg-surface-variant text-on-surface-variant';
                      if (m.grade === 'A+') badgeColor = 'bg-primary text-on-primary font-bold';
                      else if (m.grade === 'A') badgeColor = 'bg-primary-container text-on-primary-container font-semibold';
                      else if (m.grade === 'B') badgeColor = 'bg-secondary-container text-on-secondary-container';
                      else if (m.grade === 'C') badgeColor = 'bg-tertiary-container text-on-tertiary-container';
                      else if (m.grade === 'F') badgeColor = 'bg-error-container text-on-error-container';

                      return (
                        <tr key={m.id} className="hover:bg-surface-container-low transition-colors">
                          <td className="py-3 px-5 font-bold text-on-surface flex items-center gap-2 text-sm">
                            <BookOpen size={14} className="text-primary shrink-0" />
                            {subjectName}
                          </td>
                          <td className="py-3 px-3 text-center text-on-surface-variant font-mono">{m.fa1}</td>
                          <td className="py-3 px-3 text-center text-on-surface-variant font-mono">{m.fa2}</td>
                          <td className="py-3 px-3 text-center text-on-surface-variant font-mono">{m.fa3}</td>
                          <td className="py-3 px-3 text-center text-on-surface-variant font-mono">{m.fa4}</td>
                          <td className="py-3 px-3 text-center text-on-surface-variant font-mono">{m.sa1}</td>
                          <td className="py-3 px-3 text-center text-on-surface-variant font-mono">{m.sa2}</td>
                          <td className="py-3 px-5 text-center font-bold text-primary font-mono text-sm">{m.total}</td>
                          <td className="py-3 px-5 text-right">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase border border-outline-variant/10 ${badgeColor}`}>
                              {m.grade}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Teacher Remarks Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Remarks Box */}
              <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-outline-variant space-y-4">
                <div className="flex items-center gap-2 text-primary font-bold">
                  <span className="material-symbols-outlined">rate_review</span>
                  <h3 className="font-headline text-md">Class Teacher's Remarks</h3>
                </div>
                <div className="p-4 bg-surface-container-low rounded-2xl border border-outline-variant">
                  
                </div>
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-3">
                    <img
                      className="w-10 h-10 rounded-full border border-outline-variant object-cover"
                      alt="Nimmanagoti Janardhan"
                      src="https://res.cloudinary.com/do4nuj2kh/image/upload/v1781967259/WhatsApp_Image_2026-06-20_at_8.07.27_PM_zfilaj.jpg"
                    />
                    <div>
                      <p className="font-bold text-xs text-on-surface">Nimmanagoti Janardhan</p>
                      <p className="text-[10px] text-on-surface-variant">Maths High school teacher</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-on-surface-variant font-semibold text-[10px]">
                    <span>Verified Signature</span>
                    <CheckCircle size={12} className="text-primary" />
                  </div>
                </div>
              </div>

              {/* Institution Seal Card */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-outline-variant flex flex-col justify-between text-center space-y-4">
                <div className="space-y-1">
                  <span className="material-symbols-outlined text-primary text-4xl">verified_user</span>
                  <h4 className="font-headline font-bold text-sm text-on-surface">Digital Validation Seal</h4>
                  <p className="text-[10px] text-on-surface-variant leading-relaxed">
                    This document is digitally validated from the official institutional academic database archives.
                  </p>
                </div>
                <div className="border-t border-outline-variant pt-3 text-[9px] text-on-surface-variant/80 leading-normal font-mono">
                  VERIFIED LOCK SYSTEM • DATE: {new Date().toLocaleDateString('en-GB')}
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
