import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  Bot,
  Calendar,
  CheckSquare,
  Users,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRightLeft,
  FileText,
  History,
  AlertTriangle,
  Play,
  Lock,
  ChevronRight,
  Layers,
  Activity,
  Bell,
  Menu,
  X,
  Check,
  Sparkles,
  Star,
  UserCheck,
  Smartphone,
  Eye,
  ShieldAlert,
  Award,
  Compass,
  MessageSquare,
  Zap,
  TrendingUp,
  Sliders,
  CheckCheck,
} from 'lucide-react';
import { UserRole } from '../types';

interface LandingPageProps {
  onStartDemo: (role?: UserRole) => void;
  onNavigateToLogin: () => void;
  onNavigateToRegister: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartDemo,
  onNavigateToLogin,
  onNavigateToRegister,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTabRole, setActiveTabRole] = useState<'admin' | 'coordinator' | 'caregiver'>('admin');
  const [activeConsoleTab, setActiveConsoleTab] = useState<'timeline' | 'tasks' | 'handoff' | 'copilot'>('timeline');
  const [interactiveTaskDone, setInteractiveTaskDone] = useState(false);
  const [heroProposalApproved, setHeroProposalApproved] = useState(false);
  const [activeWorkflowStep, setActiveWorkflowStep] = useState(0);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const workflowSteps = [
    {
      step: '01',
      title: 'Morning Sync & Daily Plan',
      role: 'Care Coordinator',
      desc: 'The coordinator generates a unified daily schedule. CareLoop AI automatically inspects appointments, detects transport conflicts, and balances caregiver shift hours.',
      highlight: 'Conflict-Free Logistics',
      metric: '0 schedule overlaps',
      preview: {
        time: '08:00 AM',
        title: 'Morning Briefing Dispatched',
        detail: 'Eleanor Vance • 4 tasks scheduled • Dr. Miller transport escort confirmed',
        badge: 'Dispatched to Circle',
      },
    },
    {
      step: '02',
      title: 'Real-Time Care Execution',
      role: 'Caregivers on Duty',
      desc: 'Caregivers follow structured checklists with clear non-clinical guidance. They log hydration, nutrition, and cognitive engagement with quick tap confirmations.',
      highlight: 'Non-Clinical Clarity',
      metric: '100% adherence logged',
      preview: {
        time: '11:30 AM',
        title: 'Hydration & Mobility Walk Completed',
        detail: '30-minute assisted garden stroll • Eleanor in great spirits • 2 cups water',
        badge: 'Verified by Maya P.',
      },
    },
    {
      step: '03',
      title: 'Structured Shift Handoff',
      role: 'Care Circle & Next Shift',
      desc: 'No more lost sticky notes or fragmented text threads. Outgoing caregivers pass structured notes and remaining tasks directly to the next caregiver and family admin.',
      highlight: 'Zero-Leakage Continuity',
      metric: 'Under 2 min handoff',
      preview: {
        time: '03:00 PM',
        title: 'Shift Transfer: Maya P. ➔ David R.',
        detail: 'Afternoon tea routine transferred • Walker safety checked • Crossword puzzle prepared',
        badge: 'Handoff Signed Off',
      },
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-royal-500 selection:text-white relative overflow-x-hidden">
      {/* Background subtle radial warmth */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1200px] h-[550px] bg-gradient-to-b from-royal-100/40 via-iris-50/20 to-transparent rounded-full blur-[140px] opacity-70" />
        <div className="absolute top-[35%] -left-60 w-[500px] h-[500px] bg-indigo-50/30 rounded-full blur-[140px]" />
      </div>

      {/* ================= HEADER / NAVBAR ================= */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-md shadow-slate-900/20 group-hover:bg-royal-600 transition-colors">
              <Heart className="w-4 h-4 fill-current text-white" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-slate-900 group-hover:text-royal-600 transition-colors">
                CareLoop
              </span>
              <span className="text-[11px] font-bold text-royal-700 px-1.5 py-0.5 rounded-md bg-royal-50 border border-royal-200 tracking-wide font-mono">
                AI
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold text-slate-700">
            <button
              onClick={() => scrollToSection('features')}
              className="hover:text-slate-950 transition-colors py-1.5 relative group"
            >
              Features
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-royal-600 group-hover:w-full transition-all duration-200" />
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-slate-950 transition-colors py-1.5 relative group"
            >
              How It Works
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-royal-600 group-hover:w-full transition-all duration-200" />
            </button>
            <button
              onClick={() => scrollToSection('roles')}
              className="hover:text-slate-950 transition-colors py-1.5 relative group"
            >
              Roles & Experience
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-royal-600 group-hover:w-full transition-all duration-200" />
            </button>
            <button
              onClick={() => scrollToSection('benefits')}
              className="hover:text-slate-950 transition-colors py-1.5 relative group"
            >
              Benefits
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-royal-600 group-hover:w-full transition-all duration-200" />
            </button>
            <button
              onClick={() => scrollToSection('trust')}
              className="hover:text-slate-950 transition-colors py-1.5 relative group"
            >
              Trust & Safety
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-royal-600 group-hover:w-full transition-all duration-200" />
            </button>
          </nav>

          {/* Right CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={onNavigateToLogin}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-950 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => onStartDemo('coordinator')}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-250 transition-all flex items-center gap-1.5 group"
            >
              <Sparkles className="w-3.5 h-3.5 text-royal-600 group-hover:rotate-12 transition-transform" />
              <span>Explore Demo</span>
            </button>
            <button
              onClick={onNavigateToRegister}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-md shadow-slate-900/15 transition-all"
            >
              Get Started
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-700 hover:text-slate-950 rounded-lg hover:bg-slate-100 transition-colors"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-b border-slate-200 px-4 py-5 space-y-4 shadow-lg"
            >
              <div className="flex flex-col space-y-2.5 text-sm font-semibold text-slate-800">
                <button
                  onClick={() => scrollToSection('features')}
                  className="text-left py-1.5 hover:text-royal-600"
                >
                  Features
                </button>
                <button
                  onClick={() => scrollToSection('how-it-works')}
                  className="text-left py-1.5 hover:text-royal-600"
                >
                  How It Works
                </button>
                <button
                  onClick={() => scrollToSection('roles')}
                  className="text-left py-1.5 hover:text-royal-600"
                >
                  Roles & Teams
                </button>
                <button
                  onClick={() => scrollToSection('benefits')}
                  className="text-left py-1.5 hover:text-royal-600"
                >
                  Benefits
                </button>
                <button
                  onClick={() => scrollToSection('trust')}
                  className="text-left py-1.5 hover:text-royal-600"
                >
                  Trust & Security
                </button>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onStartDemo('coordinator');
                  }}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-900 border border-slate-300 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-royal-600" />
                  Explore Sandbox Demo
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateToRegister();
                  }}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold bg-slate-900 text-white shadow-md shadow-slate-900/15"
                >
                  Create Account
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateToLogin();
                  }}
                  className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Sign In to Workspace
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ================= HERO SECTION (HIGH CONTRAST & READABLE) ================= */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10">
        <div className="text-center max-w-3xl mx-auto mb-14">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-250 shadow-xs mb-6"
          >
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-royal-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-royal-600"></span>
            </span>
            <span className="text-xs font-semibold text-slate-800">
              Agentic Care Coordination Platform
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-xs font-semibold text-royal-600">
              Human-in-the-Loop
            </span>
          </motion.div>

          {/* Headline (Deep Ink, 100% Readable) */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-950 leading-[1.12]"
          >
            Intelligent care coordination for families and care teams.
          </motion.h1>

          {/* Subtitle (Rich Slate-600) */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto"
          >
            CareLoop AI unifies daily logistics, shift handoffs, and non-clinical care tasks into a calm, unified command center. Everyone stays in sync—no missed updates, no caregiver burnout.
          </motion.p>

          {/* Primary & Secondary Actions */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={() => onStartDemo('coordinator')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-xl shadow-slate-900/15 hover:shadow-slate-900/25 transition-all flex items-center justify-center gap-2 group"
            >
              <span>Explore Interactive Demo</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onNavigateToRegister}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-800 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-300 shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <span>Create Free Account</span>
              <span className="text-[11px] text-slate-500 font-normal">No credit card</span>
            </button>
          </motion.div>

          {/* Social Proof Micro-Bar */}
          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-600 font-medium">
            <div className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-royal-600" />
              <span>Full MERN & MongoDB Powered</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-royal-600" />
              <span>Read-Only Sandbox Ready</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <Check className="w-4 h-4 text-royal-600" />
              <span>Zero Clinical Risk</span>
            </div>
          </div>
        </div>

        {/* ================= HERO COMPOSITION WITH IMMERSIVE DASHBOARD PREVIEW ================= */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative mt-8"
        >
          {/* Main Console Container (Crisp White Card with Deep Typography) */}
          <div className="relative rounded-2xl bg-white border border-slate-200/90 shadow-2xl shadow-slate-300/40 overflow-hidden">
            {/* Top Window Bar */}
            <div className="h-12 bg-slate-100/90 border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-slate-300" />
                <div className="w-3 h-3 rounded-full bg-slate-300" />
                <div className="w-3 h-3 rounded-full bg-slate-300" />
                <span className="ml-3 text-xs font-mono text-slate-600 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-royal-600" />
                  careloop.app/circle/sunflower-care
                </span>
              </div>

              {/* Console Tabs */}
              <div className="hidden sm:flex items-center gap-1 bg-slate-200/80 p-1 rounded-lg text-xs">
                <button
                  onClick={() => setActiveConsoleTab('timeline')}
                  className={`px-3 py-1 rounded-md font-semibold transition-all ${
                    activeConsoleTab === 'timeline'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Daily Timeline
                </button>
                <button
                  onClick={() => setActiveConsoleTab('tasks')}
                  className={`px-3 py-1 rounded-md font-semibold transition-all ${
                    activeConsoleTab === 'tasks'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tasks (6)
                </button>
                <button
                  onClick={() => setActiveConsoleTab('handoff')}
                  className={`px-3 py-1 rounded-md font-semibold transition-all ${
                    activeConsoleTab === 'handoff'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Shift Handoff
                </button>
                <button
                  onClick={() => setActiveConsoleTab('copilot')}
                  className={`px-3 py-1 rounded-md font-semibold transition-all flex items-center gap-1 ${
                    activeConsoleTab === 'copilot'
                      ? 'bg-iris-50 text-iris-700 border border-iris-200 shadow-xs'
                      : 'text-iris-600 hover:text-iris-800'
                  }`}
                >
                  <Bot className="w-3 h-3" /> AI Co-pilot
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200 font-medium">
                  <Lock className="w-3 h-3 text-royal-600" /> Sandboxed Demo Mode
                </span>
                <button
                  onClick={() => onStartDemo('coordinator')}
                  className="text-xs text-royal-600 hover:text-royal-800 font-semibold flex items-center gap-1"
                >
                  <span>Open Full Workspace</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Recipient Profile Bar */}
            <div className="bg-slate-50/70 border-b border-slate-200 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                  EV
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">Eleanor Vance</h3>
                    <span className="text-[11px] text-slate-500 font-medium">79 yrs • Non-Clinical Care Plan</span>
                    <span className="text-[10px] font-semibold text-royal-700 bg-royal-50 border border-royal-200 px-1.5 py-0.5 rounded">
                      ● Active Routine
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1">
                    Sunflower Family Circle • Guardian: Dr. Sarah Jenkins (Daughter) • Coordinator: Marcus Chen
                  </p>
                </div>
              </div>

              {/* Workload / Status Quick Badges */}
              <div className="flex items-center gap-2 sm:gap-3 text-xs">
                <div className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-center shadow-xs">
                  <span className="text-[10px] text-slate-500 font-medium block">Today's Tasks</span>
                  <span className="font-bold text-slate-900 tabular-nums">4 Completed / 6</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-center shadow-xs">
                  <span className="text-[10px] text-slate-500 font-medium block">Next Shift</span>
                  <span className="font-bold text-royal-700 tabular-nums">Maya Patel (07:00)</span>
                </div>
              </div>
            </div>

            {/* Console Body Grid */}
            <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 bg-white">
              {/* Left Column (2 Cols on lg): Timeline & Priority Care Tasks */}
              <div className="lg:col-span-2 space-y-4">
                {/* Active Task Card (Interactive) */}
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => setInteractiveTaskDone(!interactiveTaskDone)}
                        className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                          interactiveTaskDone
                            ? 'bg-royal-600 text-white'
                            : 'border border-slate-300 hover:border-royal-500 text-transparent'
                        }`}
                        title="Click to toggle sample task completion"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-sm font-bold ${interactiveTaskDone ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                            Afternoon Assisted Garden Walk (30 mins)
                          </span>
                          <span className="text-[10px] font-semibold text-royal-700 bg-royal-50 border border-royal-200 px-1.5 py-0.5 rounded">
                            Mobility
                          </span>
                          <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                            Medium Priority
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">
                          Assist with walker on flat patio path. Ensure sunglasses and water bottle are on hand. Log non-clinical observations upon return.
                        </p>
                        <div className="mt-3 flex items-center gap-4 text-[11px] text-slate-500 tabular-nums font-medium">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" /> Due Today, 2:30 PM
                          </span>
                          <span className="flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5 text-slate-400" /> Assigned: Maya Patel
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono font-semibold text-slate-700 bg-slate-100 px-2 py-1 rounded border border-slate-200 flex-shrink-0">
                      Est. 30m
                    </span>
                  </div>
                </div>

                {/* Conflict Notice & Appointment Escort Card */}
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-teal-50 border border-teal-200 text-teal-700">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">
                            Dr. Miller (Geriatric Wellness Consultation)
                          </h4>
                          <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-1.5 py-0.5 rounded">
                            Transport Escort Required
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">
                          Metro Health Pavilion, Suite 402 • Tomorrow, 10:00 AM – 11:15 AM
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Escort: David Rodriguez • Vehicle transport confirmed • Vitals logbook packed
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-1 rounded">
                      Confirmed
                    </span>
                  </div>
                </div>

                {/* Shift Continuity Log Preview */}
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <div className="flex items-center gap-2">
                      <ArrowRightLeft className="w-3.5 h-3.5 text-royal-600" />
                      <span className="text-xs font-bold text-slate-900">Latest Shift Continuity Report</span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium">Morning Shift (07:00 – 15:00)</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-700 italic">
                    "Morning hydration routine completed smoothly (600ml). Eleanor enjoyed listening to classical radio and completed her puzzle. Mild right ankle stiffness noted during transfers; warm blanket applied."
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Handoff: Maya Patel ➔ David Rodriguez</span>
                    <span className="text-royal-700 font-bold">✓ Reviewed & Signed</span>
                  </div>
                </div>
              </div>

              {/* Right Column: AI Coordination Assistant & Care Team */}
              <div className="space-y-4">
                {/* AI Assistant Proposal Card */}
                <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200/90 shadow-sm">
                  <div className="flex items-center justify-between pb-2.5 border-b border-indigo-200">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-indigo-950">AI Coordinator Proposal</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-indigo-800 bg-white px-1.5 py-0.5 rounded border border-indigo-200">
                      Tool: rebalance
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs text-indigo-950 leading-relaxed font-medium">
                    Detected upcoming 45-minute gap between Eleanor's physical therapy and afternoon tea routine. Recommend advancing hydration check to 14:00 to avoid rush.
                  </p>

                  <div className="mt-3 p-2.5 rounded-lg bg-white border border-indigo-200 text-[11px] space-y-1">
                    <div className="flex justify-between text-slate-600">
                      <span>Affected Member:</span>
                      <strong className="text-slate-900 font-semibold">David Rodriguez</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Reason:</span>
                      <strong className="text-indigo-700 font-semibold">Prevents Task Stacking</strong>
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center gap-2">
                    <button
                      onClick={() => setHeroProposalApproved(true)}
                      disabled={heroProposalApproved}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        heroProposalApproved
                          ? 'bg-slate-200 text-slate-700 border border-slate-300 cursor-default'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                      }`}
                    >
                      {heroProposalApproved ? '✓ Proposal Approved' : 'Approve Proposal'}
                    </button>
                    {!heroProposalApproved && (
                      <button
                        onClick={() => setHeroProposalApproved(false)}
                        className="px-2.5 py-1.5 rounded-lg text-xs text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300"
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                </div>

                {/* Real-Time Care Circle Workload Overview */}
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-900">Circle Workload</span>
                    <span className="text-[10px] text-royal-700 font-semibold">All within capacity</span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span>Maya Patel (Day)</span>
                        <span className="tabular-nums font-mono text-slate-600">2 tasks • 1.5h</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-royal-600 h-2 rounded-full w-[45%]" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span>David Rodriguez (Evening)</span>
                        <span className="tabular-nums font-mono text-slate-600">2 tasks • 2.0h</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-teal-600 h-2 rounded-full w-[55%]" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span>Marcus Chen (Coordinator)</span>
                        <span className="tabular-nums font-mono text-slate-600">0 tasks • Monitoring</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-slate-400 h-2 rounded-full w-[10%]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Bar Interactive CTA */}
            <div className="bg-slate-50 px-4 sm:px-6 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 font-medium">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-royal-600" />
                <span>MongoDB Persistence Engine Connected • Non-Clinical Sandbox Active</span>
              </div>
              <button
                onClick={() => onStartDemo('coordinator')}
                className="text-royal-700 hover:text-royal-900 font-bold flex items-center gap-1 group"
              >
                <span>Launch Interactive Demo Experience</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ================= EDITORIAL STORYTELLING SHOWCASE WITH CURATED IMAGERY ================= */}
      <section className="py-20 bg-white border-t border-slate-200 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left Column: Editorial Photo Collage */}
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-xl group">
                <img
                  src="/assets/hero-care-companion.jpg"
                  alt="Caregiver and senior sharing a warm companionship moment at home"
                  className="w-full h-[420px] object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <span className="text-[11px] font-bold text-white bg-slate-900/90 border border-slate-700 px-2.5 py-1 rounded-md mb-2 inline-block">
                    The Human Touch in Care
                  </span>
                  <h3 className="text-xl font-bold text-white leading-snug">
                    Technology that stays in the background, so human compassion stays at the center.
                  </h3>
                  <p className="mt-1 text-xs text-slate-200 line-clamp-2">
                    CareLoop AI handles reminders, scheduling conflicts, and handoff paperwork so care circles can focus on what matters most.
                  </p>
                </div>
              </div>

              {/* Floating Testimonial Overlap Card */}
              <div className="hidden sm:block absolute -bottom-8 -right-6 max-w-xs bg-white border border-slate-200 p-4 rounded-xl shadow-xl">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-slate-900">Family Peace of Mind</span>
                </div>
                <p className="text-xs text-slate-700 italic leading-relaxed">
                  "For the first time since mom started needing daily care, our entire family knows what's happening without 40 frantic group texts a day."
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <img
                    src="/assets/family-daughter-portrait.jpg"
                    alt="Sarah Jenkins"
                    className="w-7 h-7 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <span className="text-[11px] font-bold text-slate-900 block">Sarah Jenkins</span>
                    <span className="text-[10px] text-slate-500 block">Daughter & Family Guardian</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Purpose & Impact */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-royal-50 border border-royal-200 text-royal-700 text-xs font-semibold">
                <Heart className="w-3.5 h-3.5" />
                <span>The Care Coordination Challenge</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight">
                Caring for a loved one shouldn't feel like running a chaotic emergency room.
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Families managing aging parents face a fragmented mess: sticky notes on the fridge, verbal handoffs forgotten across shifts, prescription confusion, and constant anxiety over whether mom drank enough water or took her afternoon medication.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mb-2.5">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">Before CareLoop</h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Scattered SMS threads, unconfirmed tasks, missed transportation, caregiver miscommunications, and constant family worry.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-royal-50/70 border border-royal-200">
                  <div className="w-8 h-8 rounded-lg bg-royal-600 text-white flex items-center justify-center mb-2.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">With CareLoop AI</h4>
                  <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                    Single source of truth, automated conflict alerts, 2-minute shift transfers, and transparent family audit visibility.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onStartDemo('coordinator')}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-md shadow-slate-900/15 transition-all inline-flex items-center gap-2 group"
                >
                  <span>Experience How It Works in Demo</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS (INTERACTIVE 3-STEP WORKFLOW) ================= */}
      <section id="how-it-works" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold text-royal-700 uppercase tracking-wider block mb-2">
            Seamless Three-Step Rhythm
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
            How CareLoop keeps everyone aligned from dawn to dusk.
          </h2>
          <p className="mt-3 text-sm text-slate-600">
            A continuous loop of planning, execution, and structured handoffs designed specifically for home and non-clinical care.
          </p>
        </div>

        {/* Workflow Step Selector Tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {workflowSteps.map((step, idx) => {
            const isActive = activeWorkflowStep === idx;
            return (
              <div
                key={idx}
                onClick={() => setActiveWorkflowStep(idx)}
                className={`cursor-pointer p-6 rounded-2xl border transition-all duration-300 text-left relative overflow-hidden ${
                  isActive
                    ? 'bg-white border-royal-600 shadow-xl shadow-royal-500/10'
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                }`}
              >
                {isActive && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-royal-600" />
                )}
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-2xl font-black text-royal-600">{step.step}</span>
                  <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                    {step.role}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">{step.desc}</p>

                {/* Step Mock Preview Pill */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-royal-700">{step.preview.time}</span>
                    <span className="text-[10px] text-slate-500 font-medium">{step.preview.badge}</span>
                  </div>
                  <strong className="text-xs text-slate-900 block">{step.preview.title}</strong>
                  <p className="text-[11px] text-slate-600 line-clamp-1">{step.preview.detail}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700">{step.highlight}</span>
                  <span className="text-royal-600">{step.metric}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= REAL DAILY LIVING & CARE CIRCLE GALLERY ================= */}
      <section className="py-20 bg-slate-100/70 border-t border-slate-200 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-royal-50 border border-royal-200 text-royal-700 text-xs font-bold mb-3 shadow-xs">
              <Heart className="w-3.5 h-3.5 fill-royal-600 text-royal-600" />
              <span>Real Care, Real Families, Real Daily Living</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              Everyday moments, lovingly coordinated.
            </h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              CareLoop AI is not hospital software. It is built for home warmth, loving family circles, and reliable companion caregiving. Here is what daily living looks like inside the care circle:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: Morning Companionship */}
            <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-md transition-all group flex flex-col">
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src="/assets/hero-care-companion.jpg"
                  alt="Senior enjoying morning tea with caregiver"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-950/80 text-white backdrop-blur-xs">
                  Morning Sync • 08:30 AM
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Morning Companionship</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Fresh chamomile tea, relaxed conversation, and a gentle check-in on sleep and hydration.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-royal-700 font-semibold">
                  <span>Non-Clinical Checklist</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-royal-600" />
                </div>
              </div>
            </div>

            {/* Card 2: Family Bonding */}
            <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-md transition-all group flex flex-col">
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src="/assets/family-care-moment.jpg"
                  alt="Daughter and elderly mother laughing together"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-bold bg-royal-700/90 text-white backdrop-blur-xs">
                  Family Circle • Total Peace
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Daughter & Mother Joy</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Sarah visits for quality family time, free from anxiety knowing all daily duties are verified in the app.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-royal-700 font-semibold">
                  <span>Executive Daily Briefing</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-royal-600" />
                </div>
              </div>
            </div>

            {/* Card 3: Assisted Garden Walk */}
            <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-md transition-all group flex flex-col">
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src="/assets/garden-assisted-walk.jpg"
                  alt="Caregiver assisting senior with mobility in garden"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-950/80 text-white backdrop-blur-xs">
                  Mobility Duty • 11:00 AM
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Assisted Garden Walk</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Sunny 30-minute stroll supporting mobility and posture with walker assistance and gentle pacing.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-royal-700 font-semibold">
                  <span>Mobility Verified</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-royal-600" />
                </div>
              </div>
            </div>

            {/* Card 4: Healthy Meals & Nutrition */}
            <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-md transition-all group flex flex-col">
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src="/assets/morning-tea-nutrition.jpg"
                  alt="Fresh home cooking and meal preparation"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-950/80 text-white backdrop-blur-xs">
                  Nutrition Logistics • 12:30 PM
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Warm Nutritious Meals</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Nutritious home cooking, favorite dishes, and hydration logs recorded seamlessly for family peace of mind.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-royal-700 font-semibold">
                  <span>Meal Checkoff Done</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-royal-600" />
                </div>
              </div>
            </div>

            {/* Card 5: Crossword & Reading */}
            <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-md transition-all group flex flex-col">
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src="/assets/reading-crossword-routine.jpg"
                  alt="Senior woman engaged in reading and puzzle hobby"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-950/80 text-white backdrop-blur-xs">
                  Cognitive Routine • 02:00 PM
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Mind & Hobbies</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Crosswords, audiobooks, and puzzles Eleanor loves. Caregivers follow personalized preference notes.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-royal-700 font-semibold">
                  <span>Cognitive Routine</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-royal-600" />
                </div>
              </div>
            </div>

            {/* Card 6: Empathetic Human Connection */}
            <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-md transition-all group flex flex-col">
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src="/assets/hands-trust-connection.jpg"
                  alt="Caregiver holding senior hands with compassion"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-950/80 text-white backdrop-blur-xs">
                  Emotional Security
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Empathy & Comfort</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Dignity, patience, and reassurance. Caregivers are empowered with time to connect, not drown in paperwork.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-royal-700 font-semibold">
                  <span>Trust & Care Logged</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-royal-600" />
                </div>
              </div>
            </div>

            {/* Card 7: Shift Handoff at Home */}
            <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-md transition-all group flex flex-col">
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src="/assets/care-team-collaboration.jpg"
                  alt="Caregiver and coordinator reviewing care plan at dining table"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-bold bg-royal-700/90 text-white backdrop-blur-xs">
                  Shift Handoff • 03:00 PM
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Smooth Shift Transfer</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Caregivers exchange non-clinical observations, fluid intake, and pending evening tasks in 2 minutes.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-royal-700 font-semibold">
                  <span>Zero-Leakage Handover</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-royal-600" />
                </div>
              </div>
            </div>

            {/* Card 8: Peaceful Aging in Place */}
            <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-md transition-all group flex flex-col">
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src="/assets/peaceful-home.jpg"
                  alt="Bright, peaceful living room for aging in place"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-950/80 text-white backdrop-blur-xs">
                  Aging In Place
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Peaceful Home Sanctuary</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Seniors stay happily in their own cherished home environment with complete safety coordination.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-royal-700 font-semibold">
                  <span>Safe Home Environment</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-royal-600" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= BENTO GRID FEATURES ================= */}
      <section id="features" className="py-24 bg-white border-t border-b border-slate-200 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-royal-700 uppercase tracking-wider block mb-2">
              End-to-End Coordination Engine
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              Crafted for reliability, clarity, and peace of mind.
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Explore the core capabilities that turn disjointed care into a well-orchestrated circle.
            </p>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Bento Card 1 (Span 2): Operations Console */}
            <div className="md:col-span-2 p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200 relative overflow-hidden group">
              <div className="max-w-md z-10 relative">
                <div className="w-10 h-10 rounded-xl bg-royal-100 text-royal-700 flex items-center justify-center mb-4">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-950 mb-2">
                  Unified Care Circle Operations Console
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                  One shared view of Eleanor's daily routine, active caregiver assignments, and medical appointment transport needs. Family members and coordinators see the exact same truthful log in real-time.
                </p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-md bg-white text-slate-800 border border-slate-200 font-medium">
                    Real-time MongoDB Persistence
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-white text-slate-800 border border-slate-200 font-medium">
                    Color-Coded Statuses
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-white text-slate-800 border border-slate-200 font-medium">
                    Emergency Protocol Linked
                  </span>
                </div>
              </div>

              {/* Graphical Decorative UI Corner */}
              <div className="hidden sm:block absolute -right-6 -bottom-6 w-80 p-4 rounded-xl bg-white border border-slate-200 shadow-xl opacity-95 group-hover:scale-105 transition-transform duration-500">
                <div className="flex items-center justify-between text-xs text-slate-600 mb-2 font-medium">
                  <span>Eleanor's Schedule</span>
                  <span className="text-royal-600 font-semibold">● On Time</span>
                </div>
                <div className="space-y-2 text-[11px]">
                  <div className="p-2 rounded bg-slate-50 border border-slate-200 flex justify-between font-medium">
                    <span className="text-slate-900">Morning BP & Hydration</span>
                    <span className="text-royal-600 font-bold">✓ Done</span>
                  </div>
                  <div className="p-2 rounded bg-slate-50 border border-slate-200 flex justify-between font-medium">
                    <span className="text-slate-900">Assisted Garden Walk</span>
                    <span className="text-amber-600 font-semibold">Pending</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bento Card 2: Shift Handoff Continuity */}
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center mb-4">
                  <ArrowRightLeft className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-950 mb-2">
                  Zero-Leakage Shift Handoffs
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Incoming caregivers receive non-clinical observations, mood notes, fluid intake, and unfinished responsibilities with mandatory review sign-offs.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 font-medium">
                <div className="flex justify-between text-slate-600">
                  <span>Transfer Rate:</span>
                  <span className="text-teal-700 font-bold">100% Verified</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Avg Sign-off:</span>
                  <span className="text-slate-900 font-mono font-bold">1.8 minutes</span>
                </div>
              </div>
            </div>

            {/* Bento Card 3: AI Assistant Proposal Engine */}
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-iris-50 border border-iris-200 text-iris-600 flex items-center justify-center mb-4">
                  <Bot className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-950 mb-2">
                  Human-in-the-Loop AI Co-Pilot
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Our assistant scans for workload bottlenecks, schedule clashes, and unassigned visits, but never acts autonomously. Every modification requires human coordinator confirmation.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-iris-50 border border-iris-200 text-[11px] text-iris-900 font-medium">
                <span>🛡️ Restricted to allowlisted coordination tools only. No unvetted actions.</span>
              </div>
            </div>

            {/* Bento Card 4: Workload Balancer & Burnout Prevention */}
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mb-4">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-950 mb-2">
                  Caregiver Workload Balancer
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Visual capacity meters calculate active tasks and estimated hours across caregivers in real-time, preventing caregiver fatigue and uneven workload distribution.
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-700 font-medium">
                  <span>Maya Patel (Day)</span>
                  <span className="text-royal-600 font-semibold">Moderate (45%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-royal-600 h-2 rounded-full w-[45%]" />
                </div>
              </div>
            </div>

            {/* Bento Card 5: Immutable Audit Ledger */}
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mb-4">
                  <History className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-950 mb-2">
                  Transparent Family Audit Ledger
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Every task completion, schedule update, and caregiver handoff is logged immutably with timestamp and author identity. Family members inspect what took place anytime.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between font-medium">
                <span className="text-slate-600">Append-Only MongoDB Log</span>
                <span className="text-royal-600 font-mono text-[11px] font-bold">100% Traceable</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= ROLES & TAILORED WORKSPACES SHOWCASE ================= */}
      <section id="roles" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold text-royal-700 uppercase tracking-wider block mb-2">
            Tailored Experiences
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
            Designed for everyone who cares for Eleanor.
          </h2>
          <p className="mt-3 text-sm text-slate-600">
            Different stakeholders need different tools. CareLoop AI delivers focused, purpose-built workspaces.
          </p>

          {/* Role Switcher Segmented Control */}
          <div className="mt-8 inline-flex p-1.5 rounded-xl bg-slate-200/80 text-xs font-semibold">
            <button
              onClick={() => setActiveTabRole('admin')}
              className={`px-5 py-2 rounded-lg transition-all ${
                activeTabRole === 'admin'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Family Admin (Guardian)
            </button>
            <button
              onClick={() => setActiveTabRole('coordinator')}
              className={`px-5 py-2 rounded-lg transition-all ${
                activeTabRole === 'coordinator'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Care Coordinator
            </button>
            <button
              onClick={() => setActiveTabRole('caregiver')}
              className={`px-5 py-2 rounded-lg transition-all ${
                activeTabRole === 'caregiver'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Professional Caregiver
            </button>
          </div>
        </div>

        {/* Tab Role Content */}
        <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-10 shadow-sm">
          {activeTabRole === 'admin' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <span className="text-xs font-bold text-royal-700 uppercase tracking-wider">
                  Peace of Mind for Loved Ones
                </span>
                <h3 className="text-2xl font-bold text-slate-950 mt-2 mb-4">
                  Know your loved one is safe, nourished, and happy.
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  As Eleanor's daughter and legal guardian, Dr. Sarah Jenkins doesn't want administrative clutter. She wants clear daily reassurance: Were Eleanor's vitals logged? Did she complete her morning walk? Who is arriving for the evening shift?
                </p>

                <ul className="space-y-3 text-xs sm:text-sm text-slate-700 mb-8 font-medium">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-royal-600 flex-shrink-0" />
                    <span>Daily briefing digest sent directly to phone or email every morning</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-royal-600 flex-shrink-0" />
                    <span>Instant emergency contact protocol and hospital escalation flags</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-royal-600 flex-shrink-0" />
                    <span>Full visibility into caregiver shift handoff observations and mood logs</span>
                  </li>
                </ul>

                <button
                  onClick={() => onStartDemo('admin')}
                  className="px-6 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-md shadow-slate-900/15 transition-all inline-flex items-center gap-2"
                >
                  <span>Explore as Family Admin</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Photo & Role Card Preview */}
              <div className="relative rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                <img
                  src="/assets/family-care-moment.jpg"
                  alt="Family member holding senior hands with compassion"
                  className="w-full h-80 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-xs">
                  <span className="font-bold text-white block">Sarah Jenkins</span>
                  <span className="text-slate-300 block">Daughter • Primary Family Admin</span>
                </div>
              </div>
            </div>
          )}

          {activeTabRole === 'coordinator' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <span className="text-xs font-bold text-royal-700 uppercase tracking-wider">
                  Command Center for Orchestration
                </span>
                <h3 className="text-2xl font-bold text-slate-950 mt-2 mb-4">
                  Balance caregiver schedules, appointments, and shifts.
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  Marcus Chen manages the care team roster, coordinates transportation for doctor appointments, and reviews AI assistant proposals to rebalance shifts before caregiver fatigue sets in.
                </p>

                <ul className="space-y-3 text-xs sm:text-sm text-slate-700 mb-8 font-medium">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-royal-600 flex-shrink-0" />
                    <span>Real-time workload meters to prevent caregiver overtime and burnout</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-royal-600 flex-shrink-0" />
                    <span>Automated appointment conflict detection and transport escort checks</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-royal-600 flex-shrink-0" />
                    <span>One-click AI proposal triage with strict human authorization</span>
                  </li>
                </ul>

                <button
                  onClick={() => onStartDemo('coordinator')}
                  className="px-6 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-md shadow-slate-900/15 transition-all inline-flex items-center gap-2"
                >
                  <span>Explore as Coordinator</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Photo & Role Card Preview */}
              <div className="relative rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                <img
                  src="/assets/care-team-collaboration.jpg"
                  alt="Care team meeting and scheduling coordination"
                  className="w-full h-80 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-xs">
                  <span className="font-bold text-white block">Marcus Chen</span>
                  <span className="text-slate-300 block">Lead Care Coordinator</span>
                </div>
              </div>
            </div>
          )}

          {activeTabRole === 'caregiver' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <span className="text-xs font-bold text-royal-700 uppercase tracking-wider">
                  Clarity on the Floor
                </span>
                <h3 className="text-2xl font-bold text-slate-950 mt-2 mb-4">
                  Focused daily checklists and zero paperwork friction.
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  Maya Patel arrives for her morning shift with complete clarity: Eleanor's preferences, required medication timing, assisted walk safety parameters, and outstanding tasks left by the prior shift.
                </p>

                <ul className="space-y-3 text-xs sm:text-sm text-slate-700 mb-8 font-medium">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-royal-600 flex-shrink-0" />
                    <span>Distraction-free checklist with estimated duration and priorities</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-royal-600 flex-shrink-0" />
                    <span>Swift 2-minute shift handoff completion with voice or text notes</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-royal-600 flex-shrink-0" />
                    <span>Direct access to Eleanor's emergency contacts and favorite activities</span>
                  </li>
                </ul>

                <button
                  onClick={() => onStartDemo('caregiver')}
                  className="px-6 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-md shadow-slate-900/15 transition-all inline-flex items-center gap-2"
                >
                  <span>Explore as Caregiver</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Photo & Role Card Preview */}
              <div className="relative rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                <img
                  src="/assets/garden-assisted-walk.jpg"
                  alt="Professional caregiver smiling"
                  className="w-full h-80 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-xs">
                  <span className="font-bold text-white block">Maya Patel</span>
                  <span className="text-slate-300 block">Senior Certified Caregiver</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================= BENEFITS COMPARISON SECTION ================= */}
      <section id="benefits" className="py-24 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-royal-700 uppercase tracking-wider block mb-2">
              The Measurable Impact
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              Why families choose CareLoop AI over scattered text messages.
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Compare the everyday reality of caregiving with and without our unified platform.
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-sm">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100 text-xs font-bold uppercase tracking-wider border-b border-slate-200 text-slate-700">
                  <th className="py-4 px-6 text-slate-900">Core Capability</th>
                  <th className="py-4 px-6 text-rose-800 bg-rose-50/60">The Old Way (SMS, Sticky Notes)</th>
                  <th className="py-4 px-6 text-royal-800 bg-royal-50/70">CareLoop AI Platform</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-xs sm:text-sm">
                <tr>
                  <td className="py-4 px-6 font-bold text-slate-900">Shift Handoffs</td>
                  <td className="py-4 px-6 text-slate-600 bg-rose-50/20">Verbal notes easily forgotten; critical information lost between shifts</td>
                  <td className="py-4 px-6 text-slate-900 font-semibold bg-royal-50/30">Structured transfer with required reviews & pending checklist handovers</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-bold text-slate-900">Appointment Scheduling</td>
                  <td className="py-4 px-6 text-slate-600 bg-rose-50/20">Multiple calendar apps; transport escort frequently overlooked</td>
                  <td className="py-4 px-6 text-slate-900 font-semibold bg-royal-50/30">Automated conflict checking & mandatory vehicle transportation verification</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-bold text-slate-900">Family Reassurance</td>
                  <td className="py-4 px-6 text-slate-600 bg-rose-50/20">Anxious phone calls & 50+ notifications in fragmented group chats</td>
                  <td className="py-4 px-6 text-slate-900 font-semibold bg-royal-50/30">Calm daily dispatch digest & real-time read-only status visibility</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-bold text-slate-900">Caregiver Fatigue</td>
                  <td className="py-4 px-6 text-slate-600 bg-rose-50/20">Uneven distribution; favored caregivers burned out within months</td>
                  <td className="py-4 px-6 text-slate-900 font-semibold bg-royal-50/30">Real-time workload meter & intelligent AI rebalancing suggestions</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-bold text-slate-900">Incident Accountability</td>
                  <td className="py-4 px-6 text-slate-600 bg-rose-50/20">"He said, she said" arguments when a dose or task is questioned</td>
                  <td className="py-4 px-6 text-slate-900 font-semibold bg-royal-50/30">Immutable append-only audit trail with exact timestamps & author verification</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ================= TRUST, SAFETY & NON-CLINICAL COMPLIANCE ================= */}
      <section id="trust" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-slate-900 text-white relative overflow-hidden shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-royal-500/20 border border-royal-400/40 text-royal-300 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Strict Non-Clinical Boundary</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Built with rigorous privacy, safety, and operational standards.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                CareLoop AI is designed strictly for daily non-clinical logistical assistance—coordinating schedules, tasks, and caregiver handoffs. It never provides medical diagnostics, prescription alterations, or clinical treatment advice.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs text-slate-300 font-medium">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-royal-400" />
                  <span>256-bit TLS Encryption in Transit & Rest</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-royal-400" />
                  <span>Role-Based Access Control (RBAC)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-royal-400" />
                  <span>Isolated Sandboxed Demo Mode</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-royal-400" />
                  <span>Human-in-the-Loop AI Guardrails</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center">
              <div className="w-12 h-12 rounded-xl bg-royal-600/30 text-royal-400 flex items-center justify-center mb-3">
                <Award className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-white">Full Stack Integrity</span>
              <span className="text-xs text-slate-400 mt-1">MongoDB 8.2 • Express • React • Node</span>
              <div className="mt-4 pt-3 border-t border-slate-800 w-full flex items-center justify-center gap-2 text-[11px] text-royal-300 font-medium">
                <span className="w-2 h-2 rounded-full bg-royal-400 animate-pulse" />
                <span>Local Cluster Running & Healthy</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FINAL HIGH-IMPACT CALL TO ACTION ================= */}
      <section className="py-24 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="p-10 sm:p-16 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-2xl relative overflow-hidden">
            <span className="text-xs font-bold text-royal-400 uppercase tracking-wider block mb-3">
              Get Started in Minutes
            </span>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Bring clarity, calm, and continuity to your care circle today.
            </h2>

            <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
              Explore our live interactive demo with realistic sample data without signing up—or create your team's workspace in under 60 seconds.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => onStartDemo('coordinator')}
                className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-semibold text-white bg-royal-600 hover:bg-royal-500 shadow-xl shadow-royal-600/25 transition-all flex items-center justify-center gap-2 group"
              >
                <span>Launch Interactive Demo</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={onNavigateToRegister}
                className="w-full sm:w-auto px-7 py-4 rounded-xl text-sm font-semibold text-slate-900 hover:text-slate-950 bg-white hover:bg-slate-100 transition-all shadow-sm"
              >
                Create Account & Workspace
              </button>
            </div>

            <p className="mt-6 text-xs text-slate-400">
              No credit card required • Sandbox isolation guaranteed • HIPAA-aligned design
            </p>
          </div>
        </div>
      </section>

      {/* ================= PREMIUM SAAS FOOTER ================= */}
      <footer className="bg-white border-t border-slate-200 pt-16 pb-12 text-slate-600 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            {/* Col 1 & 2: Brand Info */}
            <div className="col-span-2 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white">
                  <Heart className="w-4 h-4 fill-current" />
                </div>
                <span className="font-extrabold text-sm tracking-tight text-slate-900">CareLoop AI</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed max-w-sm">
                The agentic care coordination platform designed to keep families, coordinators, and caregivers in continuous harmony. Powered by MERN and human-governed AI.
              </p>
              <div className="flex items-center gap-2 text-[11px] text-royal-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-royal-600" />
                <span>All Systems Operational • MongoDB Cluster Connected</span>
              </div>
            </div>

            {/* Col 3: Product */}
            <div className="space-y-2.5">
              <strong className="text-slate-900 text-xs block mb-3 font-bold">Product</strong>
              <button onClick={() => scrollToSection('features')} className="block hover:text-slate-950 transition-colors font-medium">
                Operations Console
              </button>
              <button onClick={() => scrollToSection('how-it-works')} className="block hover:text-slate-950 transition-colors font-medium">
                Shift Continuity
              </button>
              <button onClick={() => scrollToSection('features')} className="block hover:text-slate-950 transition-colors font-medium">
                Task Scheduling
              </button>
              <button onClick={() => onStartDemo('coordinator')} className="block text-royal-700 hover:text-royal-900 font-semibold">
                Interactive Sandbox
              </button>
            </div>

            {/* Col 4: Roles */}
            <div className="space-y-2.5">
              <strong className="text-slate-900 text-xs block mb-3 font-bold">Role Workspaces</strong>
              <button onClick={() => onStartDemo('admin')} className="block hover:text-slate-950 transition-colors font-medium">
                Family Admin
              </button>
              <button onClick={() => onStartDemo('coordinator')} className="block hover:text-slate-950 transition-colors font-medium">
                Care Coordinator
              </button>
              <button onClick={() => onStartDemo('caregiver')} className="block hover:text-slate-950 transition-colors font-medium">
                Professional Caregiver
              </button>
              <button onClick={onNavigateToLogin} className="block hover:text-slate-950 transition-colors font-medium">
                Sign In
              </button>
            </div>

            {/* Col 5: Security & Governance */}
            <div className="space-y-2.5">
              <strong className="text-slate-900 text-xs block mb-3 font-bold">Safety & Trust</strong>
              <span className="block text-slate-600 font-medium">Non-Clinical Boundary</span>
              <span className="block text-slate-600 font-medium">Audit Trail Verification</span>
              <span className="block text-slate-600 font-medium">Role-Based Access (RBAC)</span>
              <span className="block text-slate-600 font-medium">Human-in-the-Loop AI</span>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500 font-medium">
            <p>© {new Date().getFullYear()} CareLoop AI Technologies Inc. All rights reserved.</p>
            <p className="text-center sm:text-right">
              Non-clinical daily operational assistance only. Not intended for emergency or medical diagnostic use.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
