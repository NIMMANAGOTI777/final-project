import React, { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { Student } from '../types';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  UserPlus
} from 'lucide-react';

export default function StudentManagement({ onRefreshDashboard }: { onRefreshDashboard: () => void }) {
  // Student List and Filter States
  const [studentsList, setStudentsList] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState('ALL');
  const [classList, setClassList] = useState<string[]>([]);

  // Add/Edit Student form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingStudentId, setEditingStudentId] = useState('');
  const [studentForm, setStudentForm] = useState({
    name: '',
    roll_number: '',
    admission_number: '',
    class: '10th Class',
    section: 'A',
    father_name: '',
    mobile: '',
    caste: '',
    pen_number: ''
  });

  const [formError, setFormError] = useState('');
  const [publishStatus, setPublishStatus] = useState<Record<string, boolean>>({});

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    const list = db.getStudents();
    setStudentsList(list);

    // Derive class lists
    const uniqueClasses = Array.from(new Set(list.map((s) => s.class))).sort();
    setClassList(uniqueClasses);

    // Sync publish states
    const pubList = db.getPublishedResults();
    const statusMap: Record<string, boolean> = {};
    list.forEach(stu => {
      const pub = pubList.find(p => p.student_id === stu.id);
      statusMap[stu.id] = pub ? pub.published : false;
    });
    setPublishStatus(statusMap);
    onRefreshDashboard();
  };

  const handleOpenAddModal = () => {
    setModalMode('add');
    setStudentForm({
      name: '',
      roll_number: '',
      admission_number: '',
      class: '10th Class',
      section: 'A',
      father_name: '',
      mobile: '',
      caste: '',
      pen_number: ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (stu: Student) => {
    setModalMode('edit');
    setEditingStudentId(stu.id);
    setStudentForm({
      name: stu.name,
      roll_number: stu.roll_number,
      admission_number: stu.admission_number || '',
      class: stu.class,
      section: stu.section,
      father_name: stu.father_name,
      mobile: stu.mobile,
      caste: stu.caste || '',
      pen_number: stu.pen_number || ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { name, roll_number, admission_number, class: sc, section, father_name, mobile, caste, pen_number } = studentForm;

    if (!name.trim() || !roll_number.trim() || !admission_number.trim() || !sc.trim()) {
      setFormError('Required: Student Name, Roll Number, Admission Number, and Class.');
      return;
    }

    if (modalMode === 'add') {
      // Validate duplicate roll numbers in the same class
      const isDuplicate = studentsList.some(
        (s) => s.class === sc.trim() && s.roll_number.toLowerCase() === roll_number.trim().toLowerCase()
      );
      if (isDuplicate) {
        setFormError('This Roll Number is already registered for this Class.');
        return;
      }

      db.addStudent({
        name: name.trim(),
        roll_number: roll_number.trim(),
        admission_number: admission_number.trim(),
        class: sc.trim(),
        section: section.trim(),
        father_name: father_name.trim(),
        mobile: mobile.trim(),
        caste: caste.trim() || undefined,
        pen_number: pen_number.trim() || undefined
      });
    } else {
      // Edit form
      const isDuplicate = studentsList.some(
        (s) => s.id !== editingStudentId && s.class === sc.trim() && s.roll_number.toLowerCase() === roll_number.trim().toLowerCase()
      );
      if (isDuplicate) {
        setFormError('Another student in this Class is already using this Roll Number.');
        return;
      }

      db.updateStudent({
        id: editingStudentId,
        name: name.trim(),
        roll_number: roll_number.trim(),
        admission_number: admission_number.trim(),
        class: sc.trim(),
        section: section.trim(),
        father_name: father_name.trim(),
        mobile: mobile.trim(),
        caste: caste.trim() || undefined,
        pen_number: pen_number.trim() || undefined
      });
    }

    setIsModalOpen(false);
    refreshData();
  };

  const handleDeleteStudent = (id: string, name: string) => {
    if (confirm(`Do you want to delete student ${name}? This will clear all associated marks records too.`)) {
      db.deleteStudent(id);
      refreshData();
    }
  };

  const togglePublishResult = (studentId: string, currentVal: boolean) => {
    db.setPublishedStatus(studentId, !currentVal);
    refreshData();
  };

  // Filters for displaying in Student Directory Tab
  const filteredStudents = studentsList.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.roll_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.father_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesClass = selectedClassFilter === 'ALL' || s.class === selectedClassFilter;

    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="font-headline text-2xl font-extrabold text-on-surface">Student Directory</h2>
          <p className="text-body-sm text-on-surface-variant font-medium">Manage student profiles, enrollments, and status controls.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAddModal}
            className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary hover:text-on-primary-container font-bold text-xs py-2.5 px-5 rounded-xl shadow-md transition-all active:scale-95"
          >
            <UserPlus size={15} />
            Add Student
          </button>
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-surface-container-low rounded-2xl border border-outline-variant">
        
        {/* Search */}
        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant pl-1">Search Profile</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm" size={14} />
            <input
              type="text"
              placeholder="Search by name, roll, or father name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white pl-9 pr-4 py-2 border border-outline-variant rounded-xl text-xs focus:ring-1 focus:ring-primary focus:border-transparent outline-none transition-all font-semibold"
            />
          </div>
        </div>

        {/* Class Filter */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant pl-1">Filter Class</label>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm" size={13} />
            <select
              value={selectedClassFilter}
              onChange={(e) => setSelectedClassFilter(e.target.value)}
              className="w-full bg-white pl-9 pr-4 py-2 border border-outline-variant rounded-xl text-xs focus:ring-1 focus:ring-primary focus:border-transparent outline-none transition-all font-bold text-on-surface-variant cursor-pointer"
            >
              <option value="ALL">All Classes ({classList.length})</option>
              {classList.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Clear Filters */}
        <div className="flex items-end">
          <button
            onClick={() => { setSearchTerm(''); setSelectedClassFilter('ALL'); }}
            className="w-full flex items-center justify-center gap-1.5 py-2 text-primary font-bold text-xs hover:bg-primary-container/10 rounded-xl transition-all"
          >
            Clear All Filters
          </button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-white rounded-3xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-surface-container text-on-surface-variant font-semibold text-[9px] uppercase tracking-wider">
              <tr>
                <th className="py-4 px-6 border-b border-outline-variant">Student Name</th>
                <th className="py-4 px-6 border-b border-outline-variant">Classroom</th>
                <th className="py-4 px-4 border-b border-outline-variant">Roll No</th>
                <th className="py-4 px-4 border-b border-outline-variant">Admission No</th>
                <th className="py-4 px-4 border-b border-outline-variant">Caste / PEN</th>
                <th className="py-4 px-6 border-b border-outline-variant">Father Name</th>
                <th className="py-4 px-6 border-b border-outline-variant">Contact</th>
                <th className="py-4 px-6 border-b border-outline-variant text-center">Scorecard Portal</th>
                <th className="py-4 px-6 border-b border-outline-variant text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-on-surface font-semibold">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-on-surface-variant font-medium text-xs">
                    No student profiles matched the criteria. Add records or import Excel templates.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((stu) => {
                  const isPublished = publishStatus[stu.id] || false;

                  return (
                    <tr key={stu.id} className="hover:bg-surface-container-low transition-colors group">
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-extrabold text-primary text-xs border border-primary/5">
                            {stu.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="font-bold text-sm text-on-surface leading-tight">{stu.name}</p>
                            <p className="text-[10px] text-on-surface-variant">adm-{stu.admission_number}@school.gov</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 text-on-surface">{stu.class} - Sec {stu.section}</td>
                      <td className="py-3.5 px-4 font-mono text-primary font-bold">{stu.roll_number}</td>
                      <td className="py-3.5 px-4 font-mono text-secondary font-bold">{stu.admission_number}</td>
                      <td className="py-3.5 px-4 text-on-surface-variant">
                        {stu.caste && <span className="bg-tertiary-container/30 text-tertiary text-[10px] px-2 py-0.5 rounded-full border border-tertiary/10 font-bold">Caste: {stu.caste}</span>}
                        {stu.pen_number && <span className="font-mono text-[10px] text-on-surface bg-surface-container px-2 py-0.5 rounded-md border border-outline-variant">PEN: {stu.pen_number}</span>}
                        {!stu.caste && !stu.pen_number && <span className="text-on-surface-variant/40">—</span>}
                      </td>
                      <td className="py-3.5 px-6 text-on-surface-variant">{stu.father_name}</td>
                      <td className="py-3.5 px-6 font-mono text-on-surface-variant">{stu.mobile}</td>
                      <td className="py-3.5 px-6 text-center">
                        <button
                          type="button"
                          onClick={() => togglePublishResult(stu.id, isPublished)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wide transition-all border ${
                            isPublished
                              ? 'bg-primary/10 text-primary border-primary/20 hover:bg-primary/20'
                              : 'bg-surface-container-high text-on-surface-variant border-outline-variant hover:bg-surface-container-highest'
                          }`}
                        >
                          {isPublished ? (
                            <>
                              <CheckCircle size={12} className="text-primary fill-current text-white" />
                              Published
                            </>
                          ) : (
                            <>
                              <XCircle size={12} className="text-on-surface-variant/70" />
                              Private Draft
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(stu)}
                            className="p-1 px-2 hover:bg-surface-container-high text-on-surface-variant hover:text-primary rounded-lg transition"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(stu.id, stu.name)}
                            className="p-1 px-2 hover:bg-error-container/20 text-error rounded-lg transition"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 bg-surface-container border-t border-outline-variant flex items-center justify-between text-xs text-on-surface-variant">
          <span>Showing 1 to {filteredStudents.length} of {studentsList.length} student profiles</span>
        </div>
      </div>

      {/* Modal Dialog for Add/Edit Student */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-xl border border-outline-variant w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-inverse-surface text-white p-5 flex items-center justify-between">
              <h4 className="font-headline font-bold text-xs uppercase tracking-wider">
                {modalMode === 'add' ? 'Enroll New Student Profile' : 'Modify Student Record'}
              </h4>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-white/70 hover:text-white"
              >
                <XCircle size={18} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              
              {formError && (
                <div className="bg-error-container/40 text-on-error-container text-[11px] p-3 rounded-xl border border-error/20 flex items-center gap-2">
                  <AlertCircle size={14} className="text-error flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block pl-1">Student Full Name *</label>
                  <input
                    type="text"
                    required
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                    className="w-full bg-surface border border-outline-variant rounded-xl py-2 px-3 outline-none focus:border-primary focus:bg-white text-xs font-semibold"
                    placeholder="e.g. Aryan Sharma"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block pl-1">Roll Number *</label>
                    <input
                      type="text"
                      required
                      value={studentForm.roll_number}
                      onChange={(e) => setStudentForm({ ...studentForm, roll_number: e.target.value })}
                      className="w-full bg-surface border border-outline-variant rounded-xl py-2 px-3 outline-none focus:border-primary focus:bg-white text-xs font-semibold font-mono"
                      placeholder="e.g. 1"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block pl-1">Admission Number *</label>
                    <input
                      type="text"
                      required
                      value={studentForm.admission_number}
                      onChange={(e) => setStudentForm({ ...studentForm, admission_number: e.target.value })}
                      className="w-full bg-surface border border-outline-variant rounded-xl py-2 px-3 outline-none focus:border-primary focus:bg-white text-xs font-semibold font-mono"
                      placeholder="e.g. 3855"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block pl-1">Class *</label>
                    <select
                      value={studentForm.class}
                      onChange={(e) => setStudentForm({ ...studentForm, class: e.target.value })}
                      className="w-full bg-surface border border-outline-variant rounded-xl py-2 px-3 outline-none focus:border-primary focus:bg-white text-xs font-bold text-on-surface-variant cursor-pointer"
                    >
                      <option value="8th Class">8th Class</option>
                      <option value="9th Class">9th Class</option>
                      <option value="10th Class">10th Class</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block pl-1">Section</label>
                    <input
                      type="text"
                      value={studentForm.section}
                      onChange={(e) => setStudentForm({ ...studentForm, section: e.target.value })}
                      className="w-full bg-surface border border-outline-variant rounded-xl py-2 px-3 outline-none focus:border-primary focus:bg-white text-xs font-semibold uppercase"
                      placeholder="e.g. A"
                      maxLength={2}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block pl-1">Caste (Optional)</label>
                    <input
                      type="text"
                      value={studentForm.caste}
                      onChange={(e) => setStudentForm({ ...studentForm, caste: e.target.value })}
                      className="w-full bg-surface border border-outline-variant rounded-xl py-2 px-3 outline-none focus:border-primary focus:bg-white text-xs font-semibold"
                      placeholder="e.g. BC / SC / OC"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block pl-1">PEN Number (Optional)</label>
                    <input
                      type="text"
                      value={studentForm.pen_number}
                      onChange={(e) => setStudentForm({ ...studentForm, pen_number: e.target.value })}
                      className="w-full bg-surface border border-outline-variant rounded-xl py-2 px-3 outline-none focus:border-primary focus:bg-white text-xs font-semibold font-mono"
                      placeholder="e.g. 20043448231"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block pl-1">Father Name</label>
                    <input
                      type="text"
                      value={studentForm.father_name}
                      onChange={(e) => setStudentForm({ ...studentForm, father_name: e.target.value })}
                      className="w-full bg-surface border border-outline-variant rounded-xl py-2 px-3 outline-none focus:border-primary focus:bg-white text-xs font-semibold"
                      placeholder="e.g. Satish Sharma"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block pl-1">Mobile Contact</label>
                    <input
                      type="tel"
                      value={studentForm.mobile}
                      onChange={(e) => setStudentForm({ ...studentForm, mobile: e.target.value })}
                      className="w-full bg-surface border border-outline-variant rounded-xl py-2 px-3 outline-none focus:border-primary focus:bg-white text-xs font-semibold font-mono"
                      placeholder="e.g. 9876543210"
                      maxLength={15}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant flex justify-end gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-surface hover:bg-surface-container border border-outline-variant text-on-surface-variant px-4 py-2 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-container text-on-primary hover:text-on-primary-container px-5 py-2 rounded-xl transition shadow shadow-primary/10"
                >
                  {modalMode === 'add' ? 'Enroll Profile' : 'Save Modifications'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
