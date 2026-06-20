import React, { useState } from 'react';
import StudentPortal from './components/StudentPortal';
import TeacherDashboard from './components/TeacherDashboard';
import { LogIn, HelpCircle, Phone, ArrowRight, ShieldCheck, Award, BookOpen, Clock, Menu } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<'landing' | 'login' | 'parent_portal' | 'dashboard'>('landing');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    // Secure authentication checking (supporting standard mock login for testing)
    if (email.trim().toLowerCase() === 'teacher@school.gov' && password === 'password') {
      setView('dashboard');
      setEmail('');
      setPassword('');
    } else {
      setLoginError('Invalid credentials. Please use teacher@school.gov / password');
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface font-sans flex flex-col justify-between selection:bg-primary-fixed selection:text-on-primary-fixed">
      
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 w-full h-16 bg-surface/80 backdrop-blur-xl z-50 flex items-center justify-between px-6 border-b border-outline-variant">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined font-bold text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
          </div>
          <span className="font-headline text-xl font-extrabold text-primary tracking-tight">VidyaTrack</span>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <button 
            onClick={() => setView('landing')} 
            className={`font-semibold text-sm transition-colors ${view === 'landing' ? 'text-primary' : 'text-on-surface-variant hover:text-primary'}`}
          >
            Home
          </button>
          <button 
            onClick={() => setView('parent_portal')} 
            className={`font-semibold text-sm transition-colors ${view === 'parent_portal' ? 'text-primary' : 'text-on-surface-variant hover:text-primary'}`}
          >
            View Results
          </button>
          {view !== 'dashboard' ? (
            <button 
              onClick={() => setView('login')} 
              className="bg-primary text-on-primary px-5 py-2 rounded-xl font-bold text-xs hover:bg-primary-container hover:text-on-primary-container transition-all flex items-center gap-1.5 shadow"
            >
              <LogIn size={14} />
              Teacher Login
            </button>
          ) : (
            <button 
              onClick={() => setView('dashboard')} 
              className="bg-primary text-on-primary px-5 py-2 rounded-xl font-bold text-xs hover:bg-primary-container hover:text-on-primary-container transition-all shadow"
            >
              Dashboard
            </button>
          )}
        </div>

        <button className="md:hidden text-on-surface p-1" onClick={() => setShowMenu(!showMenu)}>
          <Menu size={20} />
        </button>

        {showMenu && (
          <div className="absolute top-16 right-4 w-48 bg-white border border-outline-variant rounded-xl p-3 shadow-lg flex flex-col gap-2 md:hidden z-50">
            <button onClick={() => { setView('landing'); setShowMenu(false); }} className="text-left font-semibold text-xs py-1.5 px-2 hover:bg-surface rounded-lg">Home</button>
            <button onClick={() => { setView('parent_portal'); setShowMenu(false); }} className="text-left font-semibold text-xs py-1.5 px-2 hover:bg-surface rounded-lg">View Results</button>
            <button onClick={() => { setView('login'); setShowMenu(false); }} className="text-left font-semibold text-xs py-1.5 px-2 hover:bg-surface rounded-lg">Teacher Login</button>
          </div>
        )}
      </nav>

      {/* Main View Container */}
      <div className="flex-1 flex flex-col">
        {view === 'landing' && (
          <div className="flex-1 flex flex-col">
            {/* Hero Section */}
            <header className="relative pt-32 pb-20 px-6 hero-gradient overflow-hidden flex-1 flex items-center">
              <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center relative z-10 w-full">
                <div className="space-y-6">
                  <div className="inline-flex items-center gap-2 bg-secondary-container/30 px-4 py-1.5 rounded-full border border-secondary/20">
                    <span className="material-symbols-outlined text-secondary text-sm font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                    <span className="text-secondary font-bold text-[10px] uppercase tracking-widest">Advanced ERP Solution</span>
                  </div>
                  <h1 className="font-headline text-4xl md:text-5xl font-extrabold leading-tight text-on-surface">
                    Smart Academic <br/><span className="text-primary">Progress Portal</span>
                  </h1>
                  <p className="text-body-lg text-on-surface-variant max-w-lg">
                    Empowering teachers with streamlined result management and real-time academic insights to foster student growth.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <button 
                      onClick={() => setView('login')} 
                      className="bg-primary text-on-primary px-6 py-3.5 rounded-xl font-bold text-xs hover:shadow-lg transition-all flex items-center gap-2 shadow-md hover:bg-primary-container"
                    >
                      Teacher Login
                      <LogIn size={15} />
                    </button>
                    <button 
                      onClick={() => setView('parent_portal')} 
                      className="border-2 border-primary text-primary px-6 py-3.5 rounded-xl font-bold text-xs hover:bg-primary/5 transition-all"
                    >
                      View Results
                    </button>
                  </div>
                </div>
                <div className="relative mt-8 md:mt-0 flex justify-center">
                  <div className="relative rounded-3xl overflow-hidden shadow-xl max-w-md w-full border border-outline-variant bg-white p-2">
                    <img 
                      className="rounded-2xl w-full aspect-[4/3] object-cover" 
                      alt="VidyaTrack Classroom" 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxSCHRlN5qpRmUAj0M8UgLSJxFHNBrXgOm5yY7nNOt9NnOPybufEcpXFZWz9XfvyDj1moFQMw68ApJMpk8CjaZOnYk1oZ8iz5IijvXTaLRbVDYO2D60I6F_GS7wPerwKgVUdmFnK1TSj0DuF-44B2FCNkviqdIToHC5l2UxFqvt3mHW3kWKDjTaB2p03baL9TpREO6NH9rW-Ft6LITl-JjfigHoKV7H8iBD7cn6V6Wz876BOsHZgLVcu2C5c6_ZGkySA1IL0ajZRZO"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                  </div>
                  {/* Floating Glass Card */}
                  <div className="glass-card absolute -bottom-6 -left-6 p-4 rounded-2xl max-w-[200px] hidden lg:block border border-outline-variant">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary text-sm font-bold">analytics</span>
                      </div>
                      <span className="font-bold text-xs text-on-surface">Live Analytics</span>
                    </div>
                    <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-primary w-3/4"></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-primary-fixed opacity-10 blur-[100px] rounded-full"></div>
            </header>

            {/* Stats Bento Section */}
            <section className="py-16 px-6 bg-surface">
              <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="glass-card p-6 rounded-2xl text-center border border-outline-variant hover:-translate-y-1 transition-transform cursor-default">
                    <h3 className="font-headline text-3xl font-extrabold text-primary mb-1">10k+</h3>
                    <p className="font-semibold text-xs text-on-surface-variant">Active Students</p>
                  </div>
                  <div className="bg-secondary-container/20 border border-secondary/15 p-6 rounded-2xl text-center hover:-translate-y-1 transition-transform cursor-default">
                    <h3 className="font-headline text-3xl font-extrabold text-secondary mb-1">500+</h3>
                    <p className="font-semibold text-xs text-on-surface-variant">Partner Schools</p>
                  </div>
                  <div className="glass-card p-6 rounded-2xl text-center border border-outline-variant hover:-translate-y-1 transition-transform cursor-default">
                    <h3 className="font-headline text-3xl font-extrabold text-primary mb-1">98%</h3>
                    <p className="font-semibold text-xs text-on-surface-variant">Accuracy Rate</p>
                  </div>
                  <div className="bg-tertiary-container/10 border border-tertiary/15 p-6 rounded-2xl text-center hover:-translate-y-1 transition-transform cursor-default">
                    <h3 className="font-headline text-3xl font-extrabold text-tertiary mb-1">24/7</h3>
                    <p className="font-semibold text-xs text-on-surface-variant">Support Access</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Features Section */}
            <section className="py-16 px-6 bg-surface-container-low border-t border-outline-variant">
              <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12 space-y-2">
                  <h2 className="font-headline text-2xl md:text-3xl font-extrabold text-on-surface">Powerful Tools for Educators</h2>
                  <p className="text-body-md text-on-surface-variant max-w-xl mx-auto">
                    Everything you need to manage academic records, visualize student progress, and generate secure reports in one centralized dashboard.
                  </p>
                </div>
                <div className="grid md:grid-cols-3 gap-8">
                  <div className="glass-card p-6 rounded-2xl flex flex-col items-start gap-4 hover:bg-white transition-colors duration-300 border border-outline-variant">
                    <div className="w-12 h-12 rounded-xl bg-primary-container flex items-center justify-center text-on-primary-container">
                      <span className="material-symbols-outlined text-2xl font-bold">analytics</span>
                    </div>
                    <h4 className="font-headline text-lg font-bold text-on-surface">Advanced Analytics</h4>
                    <p className="text-body-sm text-on-surface-variant">
                      Visualize classroom performance with heatmaps, trend lines, and individual growth trajectories to identify students needing support.
                    </p>
                  </div>
                  <div className="glass-card p-6 rounded-2xl flex flex-col items-start gap-4 hover:bg-white transition-colors duration-300 border border-outline-variant">
                    <div className="w-12 h-12 rounded-xl bg-secondary-container flex items-center justify-center text-on-secondary-container">
                      <span className="material-symbols-outlined text-2xl font-bold">upload_file</span>
                    </div>
                    <h4 className="font-headline text-lg font-bold text-on-surface">Easy Uploads</h4>
                    <p className="text-body-sm text-on-surface-variant">
                      Batch upload student marks using our intelligent Excel integration or direct API sync from existing school databases.
                    </p>
                  </div>
                  <div className="glass-card p-6 rounded-2xl flex flex-col items-start gap-4 hover:bg-white transition-colors duration-300 border border-outline-variant">
                    <div className="w-12 h-12 rounded-xl bg-tertiary-container flex items-center justify-center text-on-tertiary-container">
                      <span className="material-symbols-outlined text-2xl font-bold">security</span>
                    </div>
                    <h4 className="font-headline text-lg font-bold text-on-surface">Secure Reports</h4>
                    <p className="text-body-sm text-on-surface-variant">
                      Generate tamper-proof PDF report cards with encrypted digital signatures, ready for instant parent distribution.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {view === 'login' && (
          <div className="flex-1 flex min-h-[calc(100vh-4rem)] pt-16">
            {/* Left Column: Image Overlay (Visible on large screens) */}
            <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden">
              <div className="absolute inset-0 z-0">
                <div 
                  className="w-full h-full bg-cover bg-center scale-105" 
                  style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCK1Kxbw2L1SoNBBYPVwVmQijLXS3gvIVTDE3zUdAcsGkYF5p2Z4tKtlFC_wuFFMDY0CWulB9wkxkOJ2i5P46MqI_CfQwDyP1YX80p0atwRrM2Z1xpxBdNgH1-U2Pg92BVoIN3R_susOnViaeKwE7oZRHkHb-0WBgQGG1KtVbTYZ5323iS21RnTfBbgPqoKpwUf6cVjWHvHKh56gZ77RXJKmHR_BeOjSXMbfhTo1vxCQUZ8obkVfcyMitEK6w_q6L8mJjTlybTzwuey')" }}
                ></div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-tertiary/75 z-10"></div>
              <div className="relative z-20 p-12 text-white max-w-md space-y-6">
                <div>
                  <span className="material-symbols-outlined text-6xl text-primary-fixed">school</span>
                </div>
                <h2 className="font-headline text-3xl font-extrabold leading-tight">
                  Empowering Educators to Shape the Future.
                </h2>
                <p className="text-body-md text-primary-fixed/90 leading-relaxed">
                  Welcome back to VidyaTrack. Manage your classroom, track student progress, and deliver excellence with our integrated teacher portal.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass-card p-3 rounded-xl flex items-center gap-2 border-white/20 text-white bg-white/10">
                    <span className="material-symbols-outlined text-primary-fixed text-sm">analytics</span>
                    <span className="font-semibold text-xs">Data Driven</span>
                  </div>
                  <div className="glass-card p-3 rounded-xl flex items-center gap-2 border-white/20 text-white bg-white/10">
                    <span className="material-symbols-outlined text-primary-fixed text-sm">security</span>
                    <span className="font-semibold text-xs">Secure Access</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Authentication Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-surface-container-lowest">
              <div className="w-full max-w-sm space-y-8 bg-white border border-outline-variant p-8 rounded-3xl shadow-sm">
                
                {/* Logo & Header */}
                <div className="text-center space-y-3">
                  <div className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                      assignment_turned_in
                    </span>
                    <span className="font-headline text-2xl font-extrabold text-primary tracking-tight">VidyaTrack</span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-headline text-lg font-bold text-on-surface">Teacher Portal</h3>
                    <p className="text-body-sm text-on-surface-variant">Please enter your credentials to access your dashboard.</p>
                  </div>
                </div>

                <form className="space-y-5" onSubmit={handleAdminLogin}>
                  {loginError && (
                    <div className="bg-error-container/40 border border-error/25 text-on-error-container text-xs p-3 rounded-xl flex items-center gap-2">
                      <span className="material-symbols-outlined text-error text-sm">warning</span>
                      <span>{loginError}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider pl-1" htmlFor="email">
                      Teacher ID or Email Address
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-sm">
                        person
                      </span>
                      <input 
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-xs" 
                        id="email" 
                        type="email" 
                        required 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. teacher@school.gov"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center pl-1">
                      <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider" htmlFor="password">
                        Password
                      </label>
                    </div>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-sm">
                        lock
                      </span>
                      <input 
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-xs" 
                        id="password" 
                        type="password" 
                        required 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  {/* Sandbox Credentials Hint */}
                  <div className="bg-surface border border-outline-variant rounded-xl p-3.5 text-xs text-on-surface-variant leading-relaxed">
                    <span className="font-bold text-on-surface block mb-1 uppercase tracking-wide text-[10px]">Sandbox Credentials:</span>
                    <div className="font-mono space-y-0.5 text-[11px]">
                      <div>Email: <span className="text-primary font-bold">teacher@school.gov</span></div>
                      <div>Password: <span className="text-primary font-bold">password</span></div>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-primary text-on-primary font-bold text-xs py-3.5 rounded-xl shadow hover:bg-primary-container hover:text-on-primary-container active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <span>Login to Dashboard</span>
                    <ArrowRight size={14} />
                  </button>
                </form>

                <div className="pt-4 border-t border-outline-variant text-center space-y-3">
                  <p className="text-xs text-on-surface-variant">Having trouble logging in?</p>
                  <div className="flex justify-center gap-6 text-xs font-bold">
                    <a className="flex items-center gap-1 text-on-surface hover:text-primary transition-colors" href="#">
                      <span className="material-symbols-outlined text-sm">support_agent</span>
                      Contact Support
                    </a>
                    <a className="flex items-center gap-1 text-on-surface hover:text-primary transition-colors" href="#">
                      <span className="material-symbols-outlined text-sm">help</span>
                      Help Center
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'parent_portal' && (
          <StudentPortal />
        )}

        {view === 'dashboard' && (
          <TeacherDashboard onLogout={() => setView('landing')} />
        )}
      </div>

      {/* Footer */}
      {view !== 'dashboard' && (
        <footer className="bg-inverse-surface text-surface-container pt-12 pb-8 px-6 border-t border-outline-variant shrink-0 z-10">
          <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 md:col-span-2 space-y-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-fixed text-3xl font-bold">school</span>
                <span className="font-headline text-lg font-bold text-white tracking-tight">VidyaTrack</span>
              </div>
              <p className="text-outline-variant text-xs max-w-sm">
                The next-generation Educational ERP dedicated to empowering teachers and enhancing student performance through intelligent data visualization.
              </p>
            </div>
            <div className="space-y-3">
              <h5 className="text-white font-bold text-sm">Product</h5>
              <ul className="space-y-2 text-xs text-outline-variant">
                <li><a className="hover:text-primary-fixed transition-colors" href="#">Analytics Dashboard</a></li>
                <li><a className="hover:text-primary-fixed transition-colors" href="#">Result Management</a></li>
                <li><a className="hover:text-primary-fixed transition-colors" href="#">Security Features</a></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h5 className="text-white font-bold text-sm">Support</h5>
              <ul className="space-y-2 text-xs text-outline-variant">
                <li><a className="hover:text-primary-fixed transition-colors" href="#">Documentation</a></li>
                <li><a className="hover:text-primary-fixed transition-colors" href="#">Help Center</a></li>
                <li><a className="hover:text-primary-fixed transition-colors" href="#">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto pt-6 border-t border-outline-variant flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-outline-variant">
            <p>© {new Date().getFullYear()} VidyaTrack Solutions. All rights reserved.</p>
            <div className="flex gap-4">
              <a className="hover:text-white transition-colors" href="#">Terms of Service</a>
              <a className="hover:text-white transition-colors" href="#">Cookie Policy</a>
            </div>
          </div>
        </footer>
      )}

    </div>
  );
}
