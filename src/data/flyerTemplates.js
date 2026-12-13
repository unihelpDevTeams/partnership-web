export const FLYER_RESOLUTIONS = [
  { id: 'wide', label: 'Wide (16:9)', width: 1600, height: 900 },
  { id: 'square', label: 'Square (1:1)', width: 1080, height: 1080 },
  { id: 'portrait', label: 'Portrait (4:5)', width: 1080, height: 1350 },
  { id: 'story', label: 'Story / Status (9:16)', width: 1080, height: 1920 },
];

// Every feature a partner can put on the flyer. The first four are on by default.
export const FLYER_FEATURE_OPTIONS = [
  'AI Tutor',
  'Past Questions',
  'GPA Tracker',
  'CBT Practice',
  'Formula Hub',
  'Study Streaks',
  'Campus Feed & Groups',
  'Hostel Finder',
  'Marketplace',
];

export const FLYER_FEATURES = FLYER_FEATURE_OPTIONS.slice(0, 4);

export const FLYER_TEMPLATES = [
  { id: 'campus-blue', name: 'Campus Blue', headlineTop: 'HAVE YOU DOWNLOADED', headlineAccent: 'UNIHELP YET?', subhead: 'Your campus. Your tools. One app.', bg: '#f8fafc', bgEnd: '#dbeafe', titleColor: '#0f172a', accentColor: '#1d4ed8', subColor: '#475569', pillBg: '#eff6ff', pillText: '#1e3a8a', footerBg: '#0f172a', footerText: '#ffffff' },
  { id: 'midnight-violet', name: 'Midnight Violet', headlineTop: 'STUDY SMARTER.', headlineAccent: 'ACHIEVE MORE.', subhead: 'Built for university students.', bg: '#1e1b4b', bgEnd: '#5b21b6', titleColor: '#ffffff', accentColor: '#c4b5fd', subColor: '#e0e7ff', pillBg: 'rgba(255,255,255,0.14)', pillText: '#ffffff', footerBg: '#0f0d2e', footerText: '#ffffff' },
  { id: 'emerald-campus', name: 'Emerald Campus', headlineTop: 'YOUR CAMPUS.', headlineAccent: 'ONE SMART APP.', subhead: 'Ace your exams with UniHelp.', bg: '#ecfdf5', bgEnd: '#a7f3d0', titleColor: '#064e3b', accentColor: '#059669', subColor: '#047857', pillBg: '#ffffff', pillText: '#065f46', footerBg: '#064e3b', footerText: '#ffffff' },
  { id: 'sunset-coral', name: 'Sunset Coral', headlineTop: 'LEVEL UP YOUR', headlineAccent: 'GRADES TODAY.', subhead: 'Past questions & AI Tutor in one tap.', bg: '#fff7ed', bgEnd: '#fed7aa', titleColor: '#431407', accentColor: '#ea580c', subColor: '#9a3412', pillBg: '#ffffff', pillText: '#7c2d12', footerBg: '#431407', footerText: '#ffffff' },
  { id: 'royal-gold', name: 'Royal Gold', headlineTop: 'STUDY LIKE A', headlineAccent: 'FIRST-CLASS PRO.', subhead: 'Smart tools for serious students.', bg: '#18181b', bgEnd: '#27272a', titleColor: '#fafafa', accentColor: '#facc15', subColor: '#d4d4d8', pillBg: 'rgba(250,204,21,0.14)', pillText: '#fef08a', footerBg: '#09090b', footerText: '#ffffff' },
  { id: 'sky-minimal', name: 'Sky Minimal', headlineTop: 'EVERYTHING YOU', headlineAccent: 'NEED TO PASS.', subhead: 'Clean, fast, and student-first.', bg: '#f0f9ff', bgEnd: '#bae6fd', titleColor: '#0c4a6e', accentColor: '#0284c7', subColor: '#0369a1', pillBg: '#ffffff', pillText: '#0c4a6e', footerBg: '#0c4a6e', footerText: '#ffffff' },
  { id: 'crimson-scholar', name: 'Crimson Scholar', headlineTop: 'EXAM SEASON?', headlineAccent: 'NO STRESS.', subhead: 'Practice CBT & past questions anytime.', bg: '#fff1f2', bgEnd: '#fecdd3', titleColor: '#4c0519', accentColor: '#e11d48', subColor: '#881337', pillBg: '#ffffff', pillText: '#881337', footerBg: '#4c0519', footerText: '#ffffff' },
  { id: 'cyber-teal', name: 'Cyber Teal', headlineTop: 'YOUR POCKET', headlineAccent: 'STUDY BUDDY.', subhead: 'AI-powered answers in seconds.', bg: '#042f2e', bgEnd: '#115e59', titleColor: '#f0fdfa', accentColor: '#2dd4bf', subColor: '#99f6e4', pillBg: 'rgba(45,212,191,0.16)', pillText: '#ccfbf1', footerBg: '#022c22', footerText: '#ffffff' },
  { id: 'indigo-wave', name: 'Indigo Wave', headlineTop: 'JOIN THOUSANDS', headlineAccent: 'ON UNIHELP.', subhead: 'Connect, study, and grow together.', bg: '#eef2ff', bgEnd: '#c7d2fe', titleColor: '#1e1b4b', accentColor: '#4f46e5', subColor: '#3730a3', pillBg: '#ffffff', pillText: '#312e81', footerBg: '#1e1b4b', footerText: '#ffffff' },
  { id: 'obsidian-pro', name: 'Obsidian Pro', headlineTop: 'SMARTER STUDY.', headlineAccent: 'BETTER GPA.', subhead: 'Track your CGPA & study streaks.', bg: '#09090b', bgEnd: '#18181b', titleColor: '#ffffff', accentColor: '#38bdf8', subColor: '#a1a1aa', pillBg: 'rgba(56,189,248,0.14)', pillText: '#bae6fd', footerBg: '#000000', footerText: '#ffffff' },
  { id: 'mint-fresh', name: 'Mint Fresh', headlineTop: 'READY FOR', headlineAccent: 'YOUR NEXT EXAM?', subhead: 'Get instant help with UniHelp.', bg: '#f0fdf4', bgEnd: '#bbf7d0', titleColor: '#14532d', accentColor: '#16a34a', subColor: '#166534', pillBg: '#ffffff', pillText: '#14532d', footerBg: '#14532d', footerText: '#ffffff' },
  { id: 'amber-spark', name: 'Amber Spark', headlineTop: 'DON’T STUDY', headlineAccent: 'ALONE AGAIN.', subhead: 'Campus feed, groups & AI Tutor.', bg: '#fffbeb', bgEnd: '#fde68a', titleColor: '#451a03', accentColor: '#d97706', subColor: '#92400e', pillBg: '#ffffff', pillText: '#78350f', footerBg: '#451a03', footerText: '#ffffff' },
  { id: 'plum-studio', name: 'Plum Studio', headlineTop: 'BUILT FOR', headlineAccent: 'UNI STUDENTS.', subhead: 'Notes, formulas, and CBT practice.', bg: '#3b0764', bgEnd: '#7e22ce', titleColor: '#faf5ff', accentColor: '#f0abfc', subColor: '#e9d5ff', pillBg: 'rgba(255,255,255,0.14)', pillText: '#ffffff', footerBg: '#2e1065', footerText: '#ffffff' },
  { id: 'slate-classic', name: 'Slate Classic', headlineTop: 'ALL YOUR', headlineAccent: 'COURSES. ONE APP.', subhead: 'Organized, fast, and free to start.', bg: '#f1f5f9', bgEnd: '#cbd5e1', titleColor: '#0f172a', accentColor: '#334155', subColor: '#475569', pillBg: '#ffffff', pillText: '#1e293b', footerBg: '#0f172a', footerText: '#ffffff' },
  { id: 'ocean-deep', name: 'Ocean Deep', headlineTop: 'UNLOCK YOUR', headlineAccent: 'FULL POTENTIAL.', subhead: 'Study smarter every single day.', bg: '#082f49', bgEnd: '#0369a1', titleColor: '#f0f9ff', accentColor: '#7dd3fc', subColor: '#bae6fd', pillBg: 'rgba(255,255,255,0.14)', pillText: '#ffffff', footerBg: '#0c4a6e', footerText: '#ffffff' },
  { id: 'rose-quartz', name: 'Rose Quartz', headlineTop: 'MAKE THIS', headlineAccent: 'SEMESTER COUNT.', subhead: 'Your daily academic companion.', bg: '#fdf2f8', bgEnd: '#fbcfe8', titleColor: '#500724', accentColor: '#db2777', subColor: '#9d174d', pillBg: '#ffffff', pillText: '#831843', footerBg: '#500724', footerText: '#ffffff' },
  { id: 'forest-night', name: 'Forest Night', headlineTop: 'MASTER EVERY', headlineAccent: 'COURSE FAST.', subhead: 'AI Tutor + Past Questions + CBT.', bg: '#052e16', bgEnd: '#15803d', titleColor: '#f0fdf4', accentColor: '#86efac', subColor: '#bbf7d0', pillBg: 'rgba(255,255,255,0.14)', pillText: '#ffffff', footerBg: '#022c22', footerText: '#ffffff' },
  { id: 'electric-blue', name: 'Electric Blue', headlineTop: 'DOWNLOAD', headlineAccent: 'UNIHELP NOW.', subhead: 'Your campus. Your tools. One app.', bg: '#172554', bgEnd: '#1d4ed8', titleColor: '#ffffff', accentColor: '#60a5fa', subColor: '#dbeafe', pillBg: 'rgba(255,255,255,0.15)', pillText: '#ffffff', footerBg: '#0f172a', footerText: '#ffffff' },
  { id: 'warm-sand', name: 'Warm Sand', headlineTop: 'STUDY WITH', headlineAccent: 'CONFIDENCE.', subhead: 'Everything you need for exams.', bg: '#fafaf9', bgEnd: '#e7e5e4', titleColor: '#1c1917', accentColor: '#b45309', subColor: '#57534e', pillBg: '#ffffff', pillText: '#292524', footerBg: '#1c1917', footerText: '#ffffff' },
  { id: 'aurora-dark', name: 'Aurora Dark', headlineTop: 'THE SMARTEST', headlineAccent: 'CAMPUS APP.', subhead: 'Join your friends on UniHelp.', bg: '#0f172a', bgEnd: '#312e81', titleColor: '#f8fafc', accentColor: '#34d399', subColor: '#cbd5e1', pillBg: 'rgba(52,211,153,0.14)', pillText: '#a7f3d0', footerBg: '#020617', footerText: '#ffffff' },
];
