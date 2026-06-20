import React, { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { Student, RecentActivity } from '../types';
import ExcelImport from './ExcelImport';
import MarksEntry from './MarksEntry';
import ClassReports from './ClassReports';
import StudentManagement from './StudentManagement';
import {
  Users,
  CheckCircle,
  Clock,
  LogOut,
  SlidersHorizontal,
  FolderLock,
  UserPlus,
  BookOpenCheck,
  Compass,
  ClipboardList,
  AlertCircle,
  FileCheck2,
  Bell,
  Search,
  Calendar,
  AlertTriangle,
  TrendingUp,
  XCircle
} from 'lucide-react';

export default function TeacherDashboard({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'marks' | 'excel' | 'reports'>('overview');
  const [studentsList, setStudentsList] = useState<Student[]>([]);
  const [classList, setClassList] = useState<string[]>([]);
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [publishStatus, setPublishStatus] = useState<Record<string, boolean>>({});

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    const list = db.getStudents();
    setStudentsList(list);
    setActivities(db.getActivities().slice(0, 10)); // Get top 10 activities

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
  };

  const bulkPublishAllInClass = (className: string, publish: boolean) => {
    db.setPublishedStatusForClass(className, publish);
    refreshData();
  };

  // Calculations
  const totalStudents = studentsList.length;
  const publishedCount = Object.values(publishStatus).filter((v) => v).length;
  const pendingCount = totalStudents - publishedCount;
  const publishRate = totalStudents > 0 ? Math.round((publishedCount / totalStudents) * 100) : 0;

  // Compute average score from marks
  const allMarks = db.getMarks();
  let avgPerformance = 'N/A';
  if (allMarks.length > 0) {
    const avgPercent = allMarks.reduce((acc, m) => acc + m.percentage, 0) / allMarks.length;
    if (avgPercent >= 90) avgPerformance = 'A+';
    else if (avgPercent >= 80) avgPerformance = 'A';
    else if (avgPercent >= 70) avgPerformance = 'B';
    else if (avgPercent >= 60) avgPerformance = 'C';
    else if (avgPercent >= 50) avgPerformance = 'D';
    else avgPerformance = 'F';
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 font-sans text-on-surface">
      
      {/* Sidebar Navigation */}
      <aside className="fixed left-0 top-0 h-screen w-[280px] hidden md:flex flex-col bg-surface border-r border-outline-variant z-50 glass-sidebar">
        
        {/* Header Title */}
        <div className="p-6 flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-on-primary">
              <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
            </div>
            <div>
              <h1 className="font-headline text-lg font-extrabold text-primary leading-none">VidyaTrack</h1>
              <p className="font-semibold text-[10px] text-on-surface-variant uppercase tracking-wider opacity-70">Teacher Portal</p>
            </div>
          </div>
        </div>

        {/* Sidebar Nav links */}
        <nav className="flex-1 mt-6 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          <button
            onClick={() => { setActiveTab('overview'); refreshData(); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'overview'
                ? 'bg-secondary-container text-on-secondary-container border-l-4 border-primary'
                : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <Compass size={16} />
            Dashboard
          </button>
          <button
            onClick={() => { setActiveTab('students'); refreshData(); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'students'
                ? 'bg-secondary-container text-on-secondary-container border-l-4 border-primary'
                : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <Users size={16} />
            Students Directory
          </button>
          <button
            onClick={() => { setActiveTab('marks'); refreshData(); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'marks'
                ? 'bg-secondary-container text-on-secondary-container border-l-4 border-primary'
                : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <BookOpenCheck size={16} />
            Marks Sheet Editor
          </button>
          <button
            onClick={() => { setActiveTab('excel'); refreshData(); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'excel'
                ? 'bg-secondary-container text-on-secondary-container border-l-4 border-primary'
                : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <SlidersHorizontal size={16} />
            Spreadsheet Import
          </button>
          <button
            onClick={() => { setActiveTab('reports'); refreshData(); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'reports'
                ? 'bg-secondary-container text-on-secondary-container border-l-4 border-primary'
                : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <FileCheck2 size={16} />
            Analytics & Reports
          </button>
        </nav>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-outline-variant">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-surface-container-low mb-3">
            <img
              className="w-10 h-10 rounded-full object-cover border-2 border-primary"
              alt="Teacher Sarah"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDRAom3ZZs_2DuPv2H6VeOtNEFnQYBBfDfAxot9Wio7ifpIY6fUOgL4rC0kmxRp147Mxvca50B5ki2ndqX7wKanOPr9d9DShmpBP-e7XidD33DBkDjPLT_Yv3Am7OQeKk15i-ejgDZDmoVSYkx7PcBayadaQmyimyBd0hEDAYefOe1Q-TddOaQEHb7lJnPqwdhQ9Lc0O0nTwoAQb3FqvRlcMfJHrO7J95_0hTfjN6Bw0jPgMpmtHfNxcsky8B6KSNZVq098LG2KYDR4"
            />
            <div className="overflow-hidden">
              <p className="font-bold text-xs text-on-surface truncate">Dr. Sarah Jenkins</p>
              <p className="text-[10px] text-on-surface-variant truncate font-semibold">Secondary Principal</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-error bg-error-container/20 hover:bg-error-container/45 transition-colors uppercase tracking-wider"
          >
            <LogOut size={14} />
            Lock Dashboard
          </button>
        </div>
      </aside>

      {/* Main Container Viewport */}
      <main className="flex-grow flex flex-col min-w-0 h-screen overflow-hidden md:ml-[280px]">
        
        {/* Top Navbar */}
        <header className="h-16 flex justify-between items-center px-6 bg-surface/85 backdrop-blur border-b border-outline-variant shrink-0 z-40 sticky top-0">
          <div className="flex items-center gap-4 flex-1">
            <h2 className="font-headline font-extrabold text-sm text-primary uppercase tracking-wider">Teacher Portal</h2>
            <div className="hidden sm:block h-4 w-px bg-outline-variant"></div>
            <span className="hidden sm:inline-block text-[10px] text-on-surface-variant font-bold uppercase tracking-wider bg-surface-container px-2.5 py-1 rounded-full border border-outline-variant">
              Academic Year: 2026-27
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors">
                <Bell size={16} className="text-on-surface-variant" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full ring-2 ring-surface"></span>
              </button>
            </div>
            <div className="h-6 w-px bg-outline-variant"></div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs bg-primary-container text-on-primary-container px-3 py-1.5 rounded-xl border border-primary/10 flex items-center gap-1">
                <Calendar size={13} />
                Term 1 Finals
              </span>
            </div>
          </div>
        </header>

        {/* Tab Canvas Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-grow custom-scrollbar">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Header Title */}
              <div>
                <h2 className="font-headline text-2xl font-extrabold text-on-surface">Dashboard Overview</h2>
                <p className="text-body-sm text-on-surface-variant">Welcome back, Dr. Jenkins. Here is a summary of your class benchmarks today.</p>
              </div>

              {/* Bento Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="glass-card p-6 rounded-3xl border-l-4 border-primary bg-white border border-outline-variant shadow-sm relative overflow-hidden flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-3">
                    <div className="p-2 bg-surface-container rounded-xl text-primary border border-outline-variant">
                      <Users size={16} />
                    </div>
                    <span className="text-secondary font-bold text-[10px] flex items-center gap-0.5">
                      <TrendingUp size={12} /> +12%
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-on-surface-variant mb-0.5">Total Students</h3>
                    <p className="font-headline text-3xl font-black text-primary">{totalStudents}</p>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-3xl border-l-4 border-tertiary bg-white border border-outline-variant shadow-sm relative overflow-hidden flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-3">
                    <div className="p-2 bg-surface-container rounded-xl text-tertiary border border-outline-variant">
                      <CheckCircle size={16} />
                    </div>
                    <span className="text-tertiary font-bold text-[10px]">
                      Live
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-on-surface-variant mb-0.5">Published Results</h3>
                    <p className="font-headline text-3xl font-black text-tertiary">{publishRate}%</p>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-3xl border-l-4 border-error bg-white border border-outline-variant shadow-sm relative overflow-hidden flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-3">
                    <div className="p-2 bg-surface-container rounded-xl text-error border border-outline-variant">
                      <Clock size={16} />
                    </div>
                    <span className="text-error font-bold text-[10px]">
                      Drafts
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-on-surface-variant mb-0.5">Pending Results</h3>
                    <p className="font-headline text-3xl font-black text-on-surface">{pendingCount}</p>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-3xl border-l-4 border-secondary bg-white border border-outline-variant shadow-sm relative overflow-hidden flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-3">
                    <div className="p-2 bg-surface-container rounded-xl text-secondary border border-outline-variant">
                      <FolderLock size={16} />
                    </div>
                    <span className="text-secondary font-bold text-[10px]">
                      Avg Grade
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-on-surface-variant mb-0.5">Performance</h3>
                    <p className="font-headline text-3xl font-black text-secondary">{avgPerformance}</p>
                  </div>
                </div>
              </div>

              {/* Live Publication Control Module */}
              <div className="bg-gradient-to-r from-primary to-tertiary rounded-3xl p-6 shadow text-white flex flex-col xl:flex-row xl:items-center justify-between gap-6 border border-primary/20">
                <div className="space-y-1.5 max-w-xl">
                  <span className="bg-white/10 text-white font-bold font-mono uppercase text-[9px] px-2 py-0.5 rounded-full tracking-wider border border-white/5">
                    Live Scoreboard Control
                  </span>
                  <h2 className="font-headline text-lg font-bold">Online Result Publication Portal Launcher</h2>
                  <p className="text-primary-container text-xs">
                    Draft scores are kept private to instructors. Toggling publish instantly releases report card sheets and marks breakdown graphs onto the public student-parent search portal directory.
                  </p>
                </div>

                {/* Bulk Publish action tools */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="bg-white/10 rounded-xl p-2.5 flex items-center gap-2 border border-white/10 text-xs text-white">
                    <span className="font-semibold">Target Class:</span>
                    <select
                      id="bulk-publish-class"
                      className="bg-primary-container text-white border border-primary/20 rounded-lg px-2 py-1 text-xs outline-none font-semibold cursor-pointer"
                    >
                      {classList.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <button
                    onClick={() => {
                      const el = document.getElementById('bulk-publish-class') as HTMLSelectElement;
                      if (el && el.value) {
                        bulkPublishAllInClass(el.value, true);
                        alert(`All scorecards for ${el.value} published successfully onto Parent Portal.`);
                      }
                    }}
                    className="bg-secondary-container hover:bg-secondary text-on-secondary-container hover:text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow"
                  >
                    Publish All Cards
                  </button>
                  <button
                    onClick={() => {
                      const el = document.getElementById('bulk-publish-class') as HTMLSelectElement;
                      if (el && el.value) {
                        bulkPublishAllInClass(el.value, false);
                        alert(`All scorecards for ${el.value} reverted back into Private Drafts.`);
                      }
                    }}
                    className="bg-white/15 hover:bg-white/25 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all border border-white/10"
                  >
                    Hide All (Drafts)
                  </button>
                </div>
              </div>

              {/* Lower Section: Attendance trends, logs, quick access */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Attendance Chart representation */}
                <div className="lg:col-span-2 glass-card rounded-3xl p-6 shadow-sm border border-outline-variant bg-white flex flex-col justify-between">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="font-headline text-sm font-bold text-on-surface">Class Performance Indicators</h3>
                      <p className="text-[10px] text-on-surface-variant font-semibold">Average attendance levels per class grade today</p>
                    </div>
                  </div>
                  {/* Attendance chart graphics */}
                  <div className="h-44 w-full relative bg-surface rounded-2xl overflow-hidden p-4 flex items-end">
                    <div className="w-full h-32 flex items-end justify-between gap-4">
                      <div className="w-full bg-primary/20 rounded-t-xl transition-all h-[95%] relative group">
                        <div className="absolute inset-x-0 bottom-0 bg-primary h-[85%] rounded-t-xl"></div>
                        <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-bold text-[9px] text-primary">95.8%</span>
                        <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 font-bold text-[9px] text-on-surface-variant whitespace-nowrap">Class 10-A</span>
                      </div>
                      <div className="w-full bg-primary/20 rounded-t-xl transition-all h-[98%] relative group">
                        <div className="absolute inset-x-0 bottom-0 bg-primary h-[88%] rounded-t-xl"></div>
                        <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-bold text-[9px] text-primary">98.2%</span>
                        <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 font-bold text-[9px] text-on-surface-variant whitespace-nowrap">Class 10-B</span>
                      </div>
                      <div className="w-full bg-primary/20 rounded-t-xl transition-all h-[80%] relative group">
                        <div className="absolute inset-x-0 bottom-0 bg-primary h-[70%] rounded-t-xl"></div>
                        <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-bold text-[9px] text-primary">90.4%</span>
                        <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 font-bold text-[9px] text-on-surface-variant whitespace-nowrap">Class 9-A</span>
                      </div>
                      <div className="w-full bg-primary/20 rounded-t-xl transition-all h-[94%] relative group">
                        <div className="absolute inset-x-0 bottom-0 bg-primary h-[82%] rounded-t-xl"></div>
                        <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-bold text-[9px] text-primary">94.7%</span>
                        <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 font-bold text-[9px] text-on-surface-variant whitespace-nowrap">Class 9-B</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2"></div>
                </div>

                {/* Quick actions panel */}
                <div className="bg-white border border-outline-variant rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-4">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-headline text-sm font-bold text-on-surface">Quick Access Shortcuts</h4>
                      <p className="text-[10px] text-on-surface-variant font-semibold">Navigate directly into active tabs</p>
                    </div>

                    <div className="space-y-2 text-xs">
                      <button
                        onClick={() => setActiveTab('students')}
                        className="w-full text-on-surface-variant hover:text-primary bg-surface border border-outline-variant p-3 rounded-xl transition-all flex items-center gap-3 font-semibold"
                      >
                        <UserPlus size={14} className="text-primary" />
                        Student Registry
                      </button>
                      <button
                        onClick={() => setActiveTab('marks')}
                        className="w-full text-on-surface-variant hover:text-primary bg-surface border border-outline-variant p-3 rounded-xl transition-all flex items-center gap-3 font-semibold"
                      >
                        <ClipboardList size={14} className="text-secondary" />
                        Enter Subject Grades
                      </button>
                      <button
                        onClick={() => setActiveTab('reports')}
                        className="w-full text-on-surface-variant hover:text-primary bg-surface border border-outline-variant p-3 rounded-xl transition-all flex items-center gap-3 font-semibold"
                      >
                        <FileCheck2 size={14} className="text-tertiary" />
                        Analytics Charts
                      </button>
                    </div>
                  </div>

                  <div className="bg-error-container/10 border border-error/15 rounded-xl p-3 flex items-start gap-2.5 text-xs text-on-error-container">
                    <AlertTriangle size={15} className="text-error flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Attention Needed:</span> Low performance indicators detected in Physics Class 10-A. Review recommended.
                    </div>
                  </div>
                </div>
              </div>

              {/* Activities Audit Timeline logs */}
              <div className="bg-white border border-outline-variant rounded-3xl p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="font-headline text-sm font-bold text-on-surface">Recent System Activities</h3>
                  <p className="text-[10px] text-on-surface-variant font-semibold">Real-time chronicle log of modifications made to student score files</p>
                </div>

                <div className="space-y-3.5 border-l-2 border-outline-variant pl-5 ml-2 max-h-56 overflow-y-auto custom-scrollbar">
                  {activities.length === 0 ? (
                    <p className="text-on-surface-variant text-xs py-2">No portal timeline logs recorded yet.</p>
                  ) : (
                    activities.map((act) => {
                      let dotColor = 'bg-primary';
                      if (act.type === 'marks_updated') dotColor = 'bg-tertiary';
                      else if (act.type === 'results_published') dotColor = 'bg-secondary';
                      else if (act.type === 'results_unpublished') dotColor = 'bg-error';

                      return (
                        <div key={act.id} className="relative space-y-0.5">
                          {/* Dot timeline anchor */}
                          <span className={`absolute -left-[25px] top-1.5 w-2.5 h-2.5 rounded-full ring-4 ring-white ${dotColor}`} />
                          <div className="flex justify-between text-xs gap-4">
                            <span className="font-semibold text-on-surface-variant">{act.description}</span>
                            <span className="text-outline font-bold text-[9px] flex items-center gap-1 font-mono uppercase whitespace-nowrap">
                              <Clock size={11} />
                              {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: STUDENT MANAGEMENT */}
          {activeTab === 'students' && (
            <StudentManagement onRefreshDashboard={refreshData} />
          )}

          {/* TAB 3: MARKS ENTRY */}
          {activeTab === 'marks' && (
            <MarksEntry onSaveSuccess={refreshData} />
          )}

          {/* TAB 4: BULK EXCEL LOADER */}
          {activeTab === 'excel' && (
            <ExcelImport onImportSuccess={refreshData} />
          )}

          {/* TAB 5: REPORTS & ANALYTICS */}
          {activeTab === 'reports' && (
            <ClassReports />
          )}

        </div>
      </main>

    </div>
  );
}
