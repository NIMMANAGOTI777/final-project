import React, { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { Student, Mark } from '../types';
import { SUBJECTS_LIST, calculateGrade } from '../utils/grade';
import { FileText, Download, Award, AlertCircle, RefreshCw, Star, Frown, Sparkles, TrendingUp, HelpCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function ClassReports() {
  const [classes, setClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [reportRows, setReportRows] = useState<{
    student: Student;
    subjectsGraded: number;
    totalMarksSum: number;
    overallPercentage: number;
    overallGrade: string;
    passed: boolean;
  }[]>([]);

  const [topPerformers, setTopPerformers] = useState<any[]>([]);
  const [failedStudents, setFailedStudents] = useState<any[]>([]);
  const [classAverage, setClassAverage] = useState<number>(0);
  const [passRate, setPassRate] = useState<number>(0);
  const [exporting, setExporting] = useState<boolean>(false);

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = () => {
    const list = db.getStudents();
    const uniqueClasses = Array.from(new Set(list.map(s => s.class))).sort();
    setClasses(uniqueClasses);
    if (uniqueClasses.length > 0) {
      setSelectedClass(uniqueClasses[0]);
    }
  };

  useEffect(() => {
    if (!selectedClass) return;

    const allStudents = db.getStudents().filter(s => s.class === selectedClass);
    const allMarks = db.getMarks();

    const rows = allStudents.map(student => {
      const studentMarks = allMarks.filter(m => m.student_id === student.id);
      const subjectsGraded = studentMarks.length;

      let totalMarksSum = 0;
      let overallPercentage = 0;
      let overallGrade = 'N/A';
      let passed = true;

      if (subjectsGraded > 0) {
        // Sum total marks obtained across graded subjects (max marks 280 per subject)
        totalMarksSum = studentMarks.reduce((sum, item) => sum + item.total, 0);
        const maxMarksPossibleCombined = subjectsGraded * 280;
        overallPercentage = Math.round((totalMarksSum / maxMarksPossibleCombined) * 100);
        overallGrade = calculateGrade(overallPercentage);
        
        // Pass is when overallPercentage is above 50 (i.e. not F) and no single subject is 'F'
        const hasFailedSubject = studentMarks.some(m => m.grade === 'F');
        passed = overallPercentage >= 50 && !hasFailedSubject;
      } else {
        passed = false;
      }

      return {
        student,
        subjectsGraded,
        totalMarksSum,
        overallPercentage,
        overallGrade,
        passed
      };
    }).filter(row => row.subjectsGraded > 0); // Only include students who have marks entered

    setReportRows(rows);

    // Compute top performers
    const sortedPerformers = [...rows].sort((a, b) => b.overallPercentage - a.overallPercentage);
    setTopPerformers(sortedPerformers.slice(0, 3)); // top 3

    // Compute failed students (either overall F or any subject F)
    const fails = rows.filter(row => !row.passed);
    setFailedStudents(fails);

    // Calculate class average
    if (rows.length > 0) {
      const avgPercent = rows.reduce((acc, row) => acc + row.overallPercentage, 0) / rows.length;
      setClassAverage(Math.round(avgPercent));

      const passedCount = rows.filter(row => row.passed).length;
      setPassRate(Math.round((passedCount / rows.length) * 100));
    } else {
      setClassAverage(0);
      setPassRate(0);
    }
  }, [selectedClass]);

  const generatePDFReport = async () => {
    setExporting(true);
    try {
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'pt',
        format: 'a4'
      });

      const reportElement = document.getElementById('class-report-printable');
      if (!reportElement) return;

      const canvas = await html2canvas(reportElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 595.28; // width of A4 in points
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      doc.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      doc.save(`Performance_Report_${selectedClass.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Failed to export PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Control Filters Selection */}
      <div className="bg-white border border-outline-variant p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block pl-1">
            Select Target Classroom
          </label>
          <div className="relative w-full sm:w-64">
            <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm" size={15} />
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full bg-surface border border-outline-variant rounded-xl py-2.5 pl-10 pr-4 text-xs font-bold text-on-surface focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent cursor-pointer"
            >
              {classes.map((cls) => (
                <option key={cls} value={cls}>
                  {cls} Analytics Summary
                </option>
              ))}
            </select>
          </div>
        </div>

        {reportRows.length > 0 && (
          <button
            onClick={generatePDFReport}
            disabled={exporting}
            className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary hover:text-on-primary-container font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow shadow-primary/10 whitespace-nowrap self-stretch sm:self-auto active:scale-95"
          >
            {exporting ? (
              <>
                <RefreshCw size={13} className="animate-spin" />
                Compiling Report...
              </>
            ) : (
              <>
                <Download size={13} />
                Download PDF Report
              </>
            )}
          </button>
        )}
      </div>

      {reportRows.length === 0 ? (
        <div className="border border-dashed border-outline-variant rounded-3xl p-10 text-center flex flex-col items-center justify-center gap-2 bg-surface-container-low">
          <FileText size={32} className="text-outline-variant" />
          <p className="text-on-surface font-bold text-xs uppercase tracking-wider font-headline">No Report Data Available</p>
          <p className="text-on-surface-variant text-xs max-w-sm">No subject grades have been recorded for students in {selectedClass || 'this class'}. Please enter marks or import spreadsheets first.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Printable Section */}
          <div className="lg:col-span-2 space-y-6">
            <div
              id="class-report-printable"
              className="bg-white border border-outline-variant rounded-3xl p-6 shadow-sm space-y-6"
            >
              {/* Report Header Logo */}
              <div className="border-b border-outline-variant pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                <div>
                  <div className="text-primary font-bold text-[10px] uppercase tracking-widest font-mono">
                    VidyaTrack ERP Academic Board
                  </div>
                  <h3 className="font-headline text-lg font-bold text-on-surface uppercase tracking-tight mt-0.5">
                    Class Academic Summary Report
                  </h3>
                  <div className="text-[10px] text-on-surface-variant font-semibold mt-1">
                    Academic Class: <strong className="text-primary">{selectedClass}</strong> • System Generated: {new Date().toLocaleDateString('en-GB')}
                  </div>
                </div>
                <div className="bg-primary/10 border border-primary/20 text-primary rounded-full py-0.5 px-3.5 text-[9px] font-bold uppercase tracking-wider font-mono">
                  Verified Audit
                </div>
              </div>

              {/* Statistical Board */}
              <div className="grid grid-cols-3 gap-4">
                <div className="border border-outline-variant rounded-2xl p-4 bg-surface-container-low text-center shadow-sm">
                  <div className="text-on-surface-variant text-[9px] font-bold uppercase tracking-wider">
                    Students Assessed
                  </div>
                  <div className="text-2xl font-headline font-black text-primary mt-0.5">
                    {reportRows.length}
                  </div>
                </div>
                <div className="border border-outline-variant rounded-2xl p-4 bg-surface-container-low text-center shadow-sm">
                  <div className="text-on-surface-variant text-[9px] font-bold uppercase tracking-wider">
                    Class Average
                  </div>
                  <div className="text-2xl font-headline font-black text-primary mt-0.5">
                    {classAverage}%
                  </div>
                </div>
                <div className="border border-outline-variant rounded-2xl p-4 bg-surface-container-low text-center shadow-sm">
                  <div className="text-on-surface-variant text-[9px] font-bold uppercase tracking-wider">
                    Promotion Pass Rate
                  </div>
                  <div className="text-2xl font-headline font-black text-secondary mt-0.5">
                    {passRate}%
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full table-auto border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-surface-container text-on-surface-variant font-semibold text-[9px] uppercase tracking-wider border-b border-outline-variant">
                      <th className="py-3 px-4">Roll</th>
                      <th className="py-3 px-4">Admission No</th>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-3 text-center">Graded Modules</th>
                      <th className="py-3 px-3 text-center">Percentage</th>
                      <th className="py-3 px-3 text-center">Consolidated Grade</th>
                      <th className="py-3 px-4 text-center">Promotion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant text-on-surface font-semibold">
                    {reportRows.map((row) => (
                      <tr key={row.student.id} className="hover:bg-surface-container-low transition-colors">
                        <td className="py-2.5 px-4 font-mono text-xs text-on-surface-variant">
                          {row.student.roll_number}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-xs text-secondary font-bold">
                          {row.student.admission_number}
                        </td>
                        <td className="py-2.5 px-4 text-sm font-bold text-on-surface">
                          {row.student.name}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-on-surface-variant">
                          {row.subjectsGraded} / {SUBJECTS_LIST.length}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-primary text-sm font-bold">
                          {row.overallPercentage}%
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border border-outline-variant/10 ${
                              row.overallGrade === 'A+' || row.overallGrade === 'A'
                                ? 'bg-primary text-on-primary font-bold'
                                : row.overallGrade === 'B' || row.overallGrade === 'C'
                                ? 'bg-secondary-container text-on-secondary-container'
                                : row.overallGrade === 'D'
                                ? 'bg-tertiary-container text-on-tertiary-container'
                                : 'bg-error-container text-on-error-container font-extrabold'
                            }`}
                          >
                            {row.overallGrade}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-center">
                          {row.passed ? (
                            <span className="text-secondary font-bold uppercase text-[9px] bg-secondary-container/20 px-2 py-0.5 rounded-full border border-secondary/15">
                              Promoted
                            </span>
                          ) : (
                            <span className="text-error font-bold uppercase text-[9px] bg-error-container/30 px-2 py-0.5 rounded-full border border-error/15">
                              Needs Improvement
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Stamp Signatures */}
              <div className="pt-6 border-t border-outline-variant flex justify-between text-[9px] font-mono text-on-surface-variant">
                <div>* System Verified Batch Statement</div>
                <div className="text-right">Authorized Principal Stamp: _________________________</div>
              </div>
            </div>
          </div>

          {/* Leaderboards Sidebar Column */}
          <div className="space-y-6">
            
            {/* Top Performers Rank Board */}
            <div className="bg-white border border-outline-variant rounded-3xl overflow-hidden shadow-sm">
              <div className="bg-inverse-surface p-4 text-white">
                <div className="flex items-center gap-3">
                  <span className="bg-white/10 p-1.5 rounded-xl border border-white/5">
                    <Star size={15} fill="white" className="text-yellow-400" />
                  </span>
                  <div>
                    <h4 className="font-headline font-bold text-xs uppercase tracking-wider">Top Performers</h4>
                    <p className="text-[10px] text-white/70">Leading student results in {selectedClass}</p>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-outline-variant">
                {topPerformers.map((perf, idx) => {
                  let badgeStyle = 'bg-primary/10 text-primary border-primary/20';
                  if (idx === 1) badgeStyle = 'bg-secondary-container/20 text-on-secondary-container border-secondary/15';
                  if (idx === 2) badgeStyle = 'bg-tertiary-container/10 text-on-tertiary-container border-tertiary/15';

                  return (
                    <div key={perf.student.id} className="p-4 flex items-center justify-between gap-2 hover:bg-surface-container-low transition-colors">
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs border ${badgeStyle}`}>
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-bold text-on-surface text-xs leading-tight">{perf.student.name}</div>
                          <div className="text-[10px] text-on-surface-variant font-semibold">Roll: {perf.student.roll_number}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-primary text-xs font-mono">{perf.overallPercentage}%</div>
                        <span className="text-[9px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                          {perf.overallGrade}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Review Required (Fail list) */}
            <div className="bg-white border border-outline-variant rounded-3xl overflow-hidden shadow-sm">
              <div className="bg-surface-container-high p-4 border-b border-outline-variant">
                <div className="flex items-center gap-3">
                  <span className="bg-white/70 p-1.5 rounded-xl border border-outline-variant text-on-surface-variant">
                    <Frown size={15} />
                  </span>
                  <div>
                    <h4 className="font-headline font-bold text-xs uppercase tracking-wider text-on-surface">Review Required</h4>
                    <p className="text-[10px] text-on-surface-variant">Students needing improvement reviews</p>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-outline-variant max-h-60 overflow-y-auto custom-scrollbar">
                {failedStudents.length === 0 ? (
                  <div className="p-8 text-center text-on-surface-variant text-xs">
                    Fantastic! No students in this section are below pass rates.
                  </div>
                ) : (
                  failedStudents.map((row) => (
                    <div key={row.student.id} className="p-4 flex items-center justify-between gap-2 hover:bg-error-container/5 transition-colors">
                      <div>
                        <div className="font-bold text-error text-xs leading-tight">{row.student.name}</div>
                        <div className="text-[10px] text-on-surface-variant font-semibold">Roll: {row.student.roll_number} • {row.student.mobile}</div>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] font-bold text-error bg-error-container/20 px-2 py-0.5 rounded-full border border-error/15">
                          {row.overallPercentage}% (F)
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
