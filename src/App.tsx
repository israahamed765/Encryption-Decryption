import { useState } from 'react';
import { AppTab, Language } from './types';
import TextCipher from './components/TextCipher';
import FileCipher from './components/FileCipher';
import PasswordGenerator from './components/PasswordGenerator';
import EducationTab from './components/EducationTab';
import { TRANSLATIONS } from './utils/translations';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Key, 
  FileText, 
  FolderLock, 
  BookOpen, 
  ShieldCheck, 
  Binary, 
  Info,
  Languages
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('text');
  const [lang, setLang] = useState<Language>('ar');

  const t = TRANSLATIONS[lang];

  // Map tabs to active view components
  const renderActiveView = () => {
    switch (activeTab) {
      case 'text':
        return <TextCipher lang={lang} />;
      case 'file':
        return <FileCipher lang={lang} />;
      case 'password':
        return <PasswordGenerator lang={lang} />;
      case 'education':
        return <EducationTab lang={lang} />;
      default:
        return <TextCipher lang={lang} />;
    }
  };

  return (
    <div 
      className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between font-sans selection:bg-emerald-500/30 selection:text-emerald-250 relative"
      style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}
    >
      
      {/* Decorative top ambient grids/glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-10 right-1/4 w-80 h-80 bg-indigo-500/5 rounded-full blur-[90px] pointer-events-none"></div>

      {/* Primary Header bar */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand section */}
          <div className={`flex items-center gap-3 ${lang === 'ar' ? '' : 'flex-row-reverse text-right'}`}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <Binary className="w-5.5 h-5.5 text-slate-100 animate-pulse" />
            </div>
            <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
              <h1 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
                <span>{t.logoTitle}</span>
                <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-mono">v1.2</span>
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">{t.logoSub}</p>
            </div>
          </div>

          {/* Controls: Language toggle & Secure State Indicators */}
          <div className="flex flex-wrap items-center gap-3 justify-center">
            
            {/* Beautiful Language Toggle Button */}
            <button
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              id="language_toggler_btn"
              className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-910 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5 text-emerald-400" />
              <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
            </button>

            <div className={`flex items-center gap-3 text-xs bg-slate-900/50 p-1.5 rounded-xl border border-slate-850/80 ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-950 rounded-lg border border-slate-800 text-[11px]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span className="text-slate-500">{t.securityLabel}</span>
                <span className="text-slate-300 font-bold">{t.securityStatus}</span>
              </div>
              
              <div className={`flex items-center gap-1 text-slate-400 px-1 ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{t.securityDetails}</span>
              </div>
            </div>

          </div>

        </div>
      </header>

      {/* Main Container Wrapper */}
      <main className="max-w-7xl w-full mx-auto px-4 md:px-8 py-8 flex-1 space-y-6">
        
        {/* Navigation Tabs Bar */}
        <div className={`flex overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-slate-900 gap-2 p-1 bg-slate-950 border border-slate-900 rounded-2xl ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
          
          <button
            onClick={() => setActiveTab('text')}
            id="tab_trigger_text"
            className={`flex-1 min-w-[140px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 ${
              activeTab === 'text'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 shadow-lg shadow-emerald-500/5'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <FileText className={`w-4 h-4 ${activeTab === 'text' ? 'text-emerald-400' : 'text-slate-500'}`} />
            <span>{t.tabText}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabTextDesc}</span>
          </button>

          <button
            onClick={() => setActiveTab('file')}
            id="tab_trigger_file"
            className={`flex-1 min-w-[140px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 ${
              activeTab === 'file'
                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 shadow-lg shadow-indigo-500/5'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <FolderLock className={`w-4 h-4 ${activeTab === 'file' ? 'text-indigo-400' : 'text-slate-500'}`} />
            <span>{t.tabFile}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabFileDesc}</span>
          </button>

          <button
            onClick={() => setActiveTab('password')}
            id="tab_trigger_password"
            className={`flex-1 min-w-[140px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 ${
              activeTab === 'password'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/10 shadow-lg shadow-cyan-500/5'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <Key className={`w-4 h-4 ${activeTab === 'password' ? 'text-cyan-400' : 'text-slate-500'}`} />
            <span>{t.tabPassword}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabPasswordDesc}</span>
          </button>

          <button
            onClick={() => setActiveTab('education')}
            id="tab_trigger_education"
            className={`flex-1 min-w-[140px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 ${
              activeTab === 'education'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/10 shadow-lg shadow-amber-500/5'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <BookOpen className={`w-4 h-4 ${activeTab === 'education' ? 'text-amber-400' : 'text-slate-500'}`} />
            <span>{t.tabEducation}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabEducationDesc}</span>
          </button>

        </div>

        {/* Dynamic Inner Workspace Renderer with transition animations */}
        <div className="bg-slate-950 border border-slate-900 rounded-3xl p-6 md:p-8 min-h-[500px] shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-slate-900/10 rounded-full blur-[120px] pointer-events-none -mr-96 -mt-96"></div>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              {renderActiveView()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Informative Security Banner */}
        <div className={`p-4 bg-slate-950/40 border border-slate-900 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 text-xs ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
          <div className={`flex items-center gap-2 text-slate-400 ${lang === 'ar' ? '' : 'flex-row-reverse'}`}>
            <Info className="w-4.5 h-4.5 text-emerald-400 flex-shrink-0" />
            <p className="leading-relaxed">
              <strong>{lang === 'ar' ? 'ملاحظة أمنية:' : 'Security Notice:'}</strong> {t.securityAlertBanner}
            </p>
          </div>
          
          <div className="text-[10px] text-slate-500 font-mono">
            Secure Cryptography • Fully Sandboxed
          </div>
        </div>

      </main>

      {/* Aesthetic Footer */}
      <footer className="border-t border-slate-900 py-6 bg-slate-950 text-slate-500 text-xs">
        <div className={`max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-4 ${lang === 'ar' ? '' : 'md:flex-row-reverse'}`}>
          <div className="flex items-center gap-1">
            <span>{t.footerCopyright}</span>
          </div>
          <div className={`flex items-center gap-4 ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
            <span className="hover:text-slate-350 cursor-help">{t.footerPrivacy}</span>
            <span>•</span>
            <span className="hover:text-slate-350">{t.footerAlgos}</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
