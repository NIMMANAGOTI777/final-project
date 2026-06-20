import React, { useState, useEffect, useRef } from 'react';
import { db } from '../lib/db';
import { Student, Mark } from '../types';
import { SUBJECTS_LIST, MAX_MARKS, calculateSubjectTotalAndGrade } from '../utils/grade';
import { Save, ClipboardList, UserCheck, AlertTriangle, CheckCircle, Trash2, BookOpen } from 'lucide-react';

export default function MarksEntry({ onSaveSuccess }: { onSaveSuccess: () => void }) {
  const [classes, setClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  
  // Local state for editing marks of selected student
  const [subjectMarks, setSubjectMarks] = useState<Record<string, {
    fa1: string;
    fa2: string;
    fa3: string;
    fa4: string;
    sa1: string;
    sa2: string;
  }>>({});

  const [warnings, setWarnings] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState('');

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

  // Filter students based on class selection
  useEffect(() => {
    if (selectedClass) {
      const classStudents = db.getStudents().filter(s => s.class === selectedClass);
      setStudents(classStudents);
      if (classStudents.length > 0) {
        setSelectedStudentId(classStudents[0].id);
      } else {
        setSelectedStudentId('');
        setSubjectMarks({});
      }
    }
  }, [selectedClass]);

  // Load selected student's marks
  useEffect(() => {
    if (selectedStudentId) {
      const stored = db.getMarksByStudent(selectedStudentId);
      const initialMarks: typeof subjectMarks = {};
      
      SUBJECTS_LIST.forEach((sub) => {
        const found = stored.find(m => m.subject_id === sub.id);
        initialMarks[sub.id] = {
          fa1: found ? String(found.fa1) : '0',
          fa2: found ? String(found.fa2) : '0',
          fa3: found ? String(found.fa3) : '0',
          fa4: found ? String(found.fa4) : '0',
          sa1: found ? String(found.sa1) : '0',
          sa2: found ? String(found.sa2) : '0'
        };
      });
      setSubjectMarks(initialMarks);
      setWarnings([]);
      setSuccessMsg('');
    } else {
      setSubjectMarks({});
    }
  }, [selectedStudentId]);

  const handleMarkChange = (
    subjectId: string,
    field: 'fa1' | 'fa2' | 'fa3' | 'fa4' | 'sa1' | 'sa2',
    value: string
  ) => {
    // Basic sanitizing - allow empty string for backspace, otherwise positive number
    const sanitizedVal = value === '' ? '' : value.replace(/[^0-9]/g, '');
    
    // Check constraints & bounds
    const maxBound = field.startsWith('fa') ? MAX_MARKS.fa1 : MAX_MARKS.sa1;
    const numVal = Number(sanitizedVal);
    
    const newWarnings: string[] = [];
    if (numVal > maxBound) {
      newWarnings.push(`Max marks for ${field.toUpperCase()} is ${maxBound}. Entered: ${numVal}`);
    }

    setSubjectMarks(prev => {
      const copy = { ...prev };
      if (!copy[subjectId]) {
        copy[subjectId] = { fa1: '0', fa2: '0', fa3: '0', fa4: '0', sa1: '0', sa2: '0' };
      }
      copy[subjectId] = {
        ...copy[subjectId],
        [field]: sanitizedVal
      };
      return copy;
    });

    setWarnings(newWarnings);
  };

  const saveAllMarks = () => {
    if (!selectedStudentId) return;

    // Build array to save
    const saveList: Omit<Mark, 'id' | 'student_id'>[] = [];
    
    SUBJECTS_LIST.forEach((sub) => {
      const scores = subjectMarks[sub.id] || { fa1: '0', fa2: '0', fa3: '0', fa4: '0', sa1: '0', sa2: '0' };
      const fa1 = Number(scores.fa1) || 0;
      const fa2 = Number(scores.fa2) || 0;
      const fa3 = Number(scores.fa3) || 0;
      const fa4 = Number(scores.fa4) || 0;
      const sa1 = Number(scores.sa1) || 0;
      const sa2 = Number(scores.sa2) || 0;

      // Calculate total & grade using utility
      const { total, percentage, grade } = calculateSubjectTotalAndGrade({ fa1, fa2, fa3, fa4, sa1, sa2 });

      saveList.push({
        subject_id: sub.id,
        fa1,
        fa2,
        fa3,
        fa4,
        sa1,
        sa2,
        total,
        percentage,
        grade
      });
    });

    db.saveMarksList(selectedStudentId, saveList);
    setSuccessMsg('Academic marks updated successfully!');
    onSaveSuccess();

    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  const deleteMarks = () => {
    if (!selectedStudentId) return;
    if (confirm('Are you absolutely sure you want to clear all marks for this student?')) {
      const clearedMarks: typeof subjectMarks = {};
      SUBJECTS_LIST.forEach((sub) => {
        clearedMarks[sub.id] = { fa1: '0', fa2: '0', fa3: '0', fa4: '0', sa1: '0', sa2: '0' };
      });
      setSubjectMarks(clearedMarks);
      db.saveMarksList(selectedStudentId, []);
      setSuccessMsg('All student marks deleted successfully.');
      onSaveSuccess();
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  // Keyboard Navigation Helpers
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const getRefKey = (subId: string, idx: number) => `${subId}-${idx}`;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, subId: string, idx: number) => {
    const fieldsOrder = ['fa1', 'fa2', 'fa3', 'fa4', 'sa1', 'sa2'];
    const subIndex = SUBJECTS_LIST.findIndex(s => s.id === subId);
    
    if (e.key === 'ArrowDown') {
      const nextSub = SUBJECTS_LIST[subIndex + 1];
      if (nextSub) {
        inputRefs.current[getRefKey(nextSub.id, idx)]?.focus();
      }
    }
    if (e.key === 'ArrowUp') {
      const prevSub = SUBJECTS_LIST[subIndex - 1];
      if (prevSub) {
        inputRefs.current[getRefKey(prevSub.id, idx)]?.focus();
      }
    }
    if (e.key === 'ArrowRight' && e.currentTarget.selectionStart === e.currentTarget.value.length) {
      const nextIdx = idx + 1;
      if (nextIdx < fieldsOrder.length) {
        inputRefs.current[getRefKey(subId, nextIdx)]?.focus();
      }
    }
    if (e.key === 'ArrowLeft' && e.currentTarget.selectionStart === 0) {
      const prevIdx = idx - 1;
      if (prevIdx >= 0) {
        inputRefs.current[getRefKey(subId, prevIdx)]?.focus();
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Selection Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 border border-outline-variant rounded-2xl shadow-sm">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block pl-1">
            1. Select Student Classroom
          </label>
          <div className="relative">
            <ClipboardList className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm" size={15} />
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full bg-surface border border-outline-variant rounded-xl py-2.5 pl-10 pr-4 text-xs font-bold text-on-surface focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent cursor-pointer"
            >
              {classes.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block pl-1">
            2. Select Student Roll / Profile Name
          </label>
          <div className="relative">
            <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm" size={15} />
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              disabled={students.length === 0}
              className="w-full bg-surface border border-outline-variant rounded-xl py-2.5 pl-10 pr-4 text-xs font-bold text-on-surface focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent cursor-pointer disabled:bg-slate-100 disabled:text-slate-400"
            >
              {students.length === 0 ? (
                <option value="">No Students Enrolled</option>
              ) : (
                students.map((stu) => (
                  <option key={stu.id} value={stu.id}>
                    Roll: {stu.roll_number} • Adm: {stu.admission_number} — {stu.name} {db.getPublishedStatus(stu.id) ? '● [Published]' : '○ [Draft]'}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Warnings Banner */}
      {warnings.length > 0 && (
        <div className="bg-error-container/30 border border-error/25 rounded-xl p-3 flex items-start gap-2.5 text-on-error-container text-xs font-semibold">
          <AlertTriangle className="text-error flex-shrink-0 mt-0.5" size={15} />
          <div>
            <span className="font-bold">Caution:</span> {warnings.join(', ')}. Assessment limits specify Formative out of 20 and Summative out of 100.
          </div>
        </div>
      )}

      {/* Success Notification */}
      {successMsg && (
        <div className="bg-secondary-container/20 border border-secondary/20 rounded-xl p-3 flex items-center gap-2 text-on-secondary-container text-xs font-bold">
          <CheckCircle className="text-secondary shrink-0" size={14} />
          <div>{successMsg}</div>
        </div>
      )}

      {/* Excel Drag & Drop banner inside Marks Entry */}
      <div className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 flex items-center justify-between text-xs text-on-surface-variant">
        <div className="space-y-1">
          <h4 className="font-headline font-bold text-sm text-on-surface">Need to load spreadsheet records instead?</h4>
          <p className="text-[10px] text-on-surface-variant font-medium">Use the "Spreadsheet Import" tab to upload batch student marks from XLSX documents.</p>
        </div>
      </div>

      {/* Marks Sheet Editor Grid */}
      {selectedStudentId ? (
        <div className="bg-white border border-outline-variant rounded-3xl overflow-hidden shadow-sm flex flex-col">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead className="bg-surface-container text-on-surface-variant font-semibold text-[9px] uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-6">Academic Subject</th>
                  <th className="py-4 px-3 text-center">FA1 (20)</th>
                  <th className="py-4 px-3 text-center">FA2 (20)</th>
                  <th className="py-4 px-3 text-center">FA3 (20)</th>
                  <th className="py-4 px-3 text-center">FA4 (20)</th>
                  <th className="py-4 px-3 text-center">SA1 (100)</th>
                  <th className="py-4 px-3 text-center">SA2 (100)</th>
                  <th className="py-4 px-5 text-center bg-secondary-container/10">Total (280)</th>
                  <th className="py-4 px-5 text-center bg-secondary-container/10">Percentage</th>
                  <th className="py-4 px-5 text-center bg-secondary-container/10">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-on-surface font-semibold text-xs">
                {SUBJECTS_LIST.map((sub) => {
                  const marksObj = subjectMarks[sub.id] || { fa1: '0', fa2: '0', fa3: '0', fa4: '0', sa1: '0', sa2: '0' };
                  
                  // Compute live totals
                  const nFA1 = Number(marksObj.fa1) || 0;
                  const nFA2 = Number(marksObj.fa2) || 0;
                  const nFA3 = Number(marksObj.fa3) || 0;
                  const nFA4 = Number(marksObj.fa4) || 0;
                  const nSA1 = Number(marksObj.sa1) || 0;
                  const nSA2 = Number(marksObj.sa2) || 0;

                  const { total, percentage, grade } = calculateSubjectTotalAndGrade({
                    fa1: nFA1,
                    fa2: nFA2,
                    fa3: nFA3,
                    fa4: nFA4,
                    sa1: nSA1,
                    sa2: nSA2,
                  });

                  // Grade colors
                  let gradeBadgeClass = 'bg-surface-variant text-on-surface-variant';
                  if (grade === 'A+') gradeBadgeClass = 'bg-primary text-on-primary font-bold';
                  else if (grade === 'A') gradeBadgeClass = 'bg-primary-container text-on-primary-container font-semibold';
                  else if (grade === 'B') gradeBadgeClass = 'bg-secondary-container text-on-secondary-container';
                  else if (grade === 'C') gradeBadgeClass = 'bg-tertiary-container text-on-tertiary-container';
                  else if (grade === 'F') gradeBadgeClass = 'bg-error-container text-on-error-container';

                  return (
                    <tr key={sub.id} className="hover:bg-surface-container-low transition-colors">
                      <td className="py-3.5 px-6 font-bold text-on-surface flex items-center gap-2 text-sm">
                        <BookOpen size={14} className="text-primary shrink-0" />
                        {sub.name}
                      </td>
                      
                      {/* FA inputs */}
                      {['fa1', 'fa2', 'fa3', 'fa4'].map((faField, fIdx) => (
                        <td key={faField} className="py-2.5 px-2 text-center">
                          <input
                            ref={el => inputRefs.current[getRefKey(sub.id, fIdx)] = el}
                            type="text"
                            value={marksObj[faField as keyof typeof marksObj]}
                            onChange={(e) => handleMarkChange(sub.id, faField as any, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, sub.id, fIdx)}
                            className="w-12 text-center bg-white border border-outline-variant rounded-lg py-1.5 font-mono font-bold text-xs focus:ring-1 focus:ring-primary focus:border-transparent outline-none transition-all"
                          />
                        </td>
                      ))}

                      {/* SA inputs */}
                      {['sa1', 'sa2'].map((saField, sIdx) => {
                        const globalIdx = sIdx + 4; // after fa1-fa4
                        return (
                          <td key={saField} className="py-2.5 px-2 text-center">
                            <input
                              ref={el => inputRefs.current[getRefKey(sub.id, globalIdx)] = el}
                              type="text"
                              value={marksObj[saField as keyof typeof marksObj]}
                              onChange={(e) => handleMarkChange(sub.id, saField as any, e.target.value)}
                              onKeyDown={(e) => handleKeyDown(e, sub.id, globalIdx)}
                              className="w-16 text-center bg-white border border-outline-variant rounded-lg py-1.5 font-mono font-bold text-xs focus:ring-1 focus:ring-primary focus:border-transparent outline-none transition-all"
                            />
                          </td>
                        );
                      })}

                      <td className="py-2.5 px-5 text-center font-extrabold text-primary font-mono text-sm bg-secondary-container/5">
                        {total}
                      </td>
                      <td className="py-2.5 px-5 text-center font-mono font-bold bg-secondary-container/5">
                        {percentage}%
                      </td>
                      <td className="py-2.5 px-5 text-center bg-secondary-container/5">
                        <span className={`px-2 py-0.5 font-bold rounded-full text-[10px] border border-outline-variant/10 uppercase ${gradeBadgeClass}`}>
                          {grade}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="bg-surface border-t border-outline-variant px-6 py-4 flex items-center justify-between">
            <button
              onClick={deleteMarks}
              className="flex items-center gap-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/20 font-bold text-[10px] font-mono uppercase tracking-wider px-3.5 py-2 border border-outline-variant rounded-xl transition"
            >
              <Trash2 size={13} />
              Reset Marks
            </button>
            <button
              onClick={saveAllMarks}
              className="flex items-center gap-2 bg-primary hover:bg-primary-container text-on-primary hover:text-on-primary-container font-bold text-[10px] font-mono uppercase tracking-wider px-6 py-2.5 rounded-xl transition shadow shadow-primary/10 active:scale-95"
            >
              <Save size={13} />
              Save Student Grades
            </button>
          </div>
        </div>
      ) : (
        <div className="border border-dashed border-outline-variant rounded-3xl p-10 text-center flex flex-col items-center justify-center gap-2 bg-surface-container-low">
          <ClipboardList size={32} className="text-outline-variant" />
          <p className="text-on-surface font-bold text-xs uppercase tracking-wider font-headline">No Student Selected</p>
          <p className="text-on-surface-variant text-xs max-w-sm">Select a classroom and student from the toolbar dropdown controls above to access formative and summative marks.</p>
        </div>
      )}
    </div>
  );
}
