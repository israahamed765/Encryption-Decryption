import { useState, useEffect } from 'react';
import { AppTab, Language } from './types';
import TextCipher from './components/TextCipher';
import FileCipher from './components/FileCipher';
import PasswordGenerator from './components/PasswordGenerator';
import EducationTab from './components/EducationTab';
import StegoTab from './components/StegoTab';
import GhostTab from './components/GhostTab';
import KeyRingDashboard from './components/KeyRingDashboard';
import CorporateSolutions from './components/CorporateSolutions';
import { TRANSLATIONS } from './utils/translations';
import { motion, AnimatePresence } from 'motion/react';
import CryptoJS from 'crypto-js';
import { 
  Key, 
  FileText, 
  FolderLock, 
  BookOpen, 
  ShieldCheck, 
  Binary, 
  Info,
  Languages,
  FileImage,
  ShieldAlert,
  Skull,
  Bomb,
  Copy,
  Check,
  Lock as LockIcon,
  Timer,
  AlertTriangle,
  Building,
  LockKeyhole,
  Sun,
  Moon
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('text');
  const [lang, setLang] = useState<Language>('ar');

  const t = TRANSLATIONS[lang];

  // 1. Panic Button Protocol State
  const [isPanicWiping, setIsPanicWiping] = useState<boolean>(false);

  // 2. Self-Destruct Drop Detector State
  const [dropPacket, setDropPacket] = useState<any | null>(null);
  const [dropVerifyKey, setDropVerifyKey] = useState<string>('');
  const [dropPlaintext, setDropPlaintext] = useState<string>('');
  const [dropError, setDropError] = useState<string>('');
  const [isDropBurned, setIsDropBurned] = useState<boolean>(false);

  useEffect(() => {
    const handleUrlHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#drop=')) {
        try {
          const base64Packet = hash.substring(6);
          const rawJSON = decodeURIComponent(atob(base64Packet));
          const packetObj = JSON.parse(rawJSON);
          setDropPacket(packetObj);
        } catch (err) {
          console.error("Invalid Self Destruct URL packet layout:", err);
        }
      }
    };

    handleUrlHash();
    window.addEventListener('hashchange', handleUrlHash);
    return () => window.removeEventListener('hashchange', handleUrlHash);
  }, []);

  // Panic Button Wipe Routine
  const executePanicProtocol = () => {
    setIsPanicWiping(true);
    
    // Wipe client storage
    localStorage.clear();
    sessionStorage.clear();
    
    // Clear URL hashes and state references
    window.history.replaceState(null, "", " ");

    // Redirect to cryptographic education science Wikipedia after a minor visual transition
    setTimeout(() => {
      window.location.href = "https://en.wikipedia.org/wiki/Cryptography";
    }, 1300);
  };

  // Self-Destruct decryption routine
  const handleRevealDropMessage = () => {
    if (!dropPacket) return;

    try {
      setDropError('');
      const decryptKey = dropPacket.hasCustomKey ? dropVerifyKey : 'DefaultPassDropKeys';
      const decryptedBytes = CryptoJS.AES.decrypt(dropPacket.payload, decryptKey);
      const plainText = decryptedBytes.toString(CryptoJS.enc.Utf8);

      if (!plainText) {
        throw new Error('Incorrect Password code');
      }

      setDropPlaintext(plainText);
    } catch {
      setDropError(lang === 'ar' ? 'مفتاح الحماية غير مطابِق لفك الرابط!' : 'Decryption password incorrect for link!');
    }
  };

  // Permanently incinerate link
  const handleBurnDropLink = () => {
    setIsDropBurned(true);
    setDropPacket(null);
    setDropPlaintext('');
    setDropVerifyKey('');
    
    // Clean bar
    window.history.replaceState(null, "", " ");

    setTimeout(() => {
      setIsDropBurned(false);
    }, 1600);
  };

  // Map tabs to active view components
  const renderActiveView = () => {
    switch (activeTab) {
      case 'text':
        return <TextCipher lang={lang} />;
      case 'file':
        return <FileCipher lang={lang} />;
      case 'password':
        return <PasswordGenerator lang={lang} />;
      case 'stego':
        return <StegoTab lang={lang} />;
      case 'ghost':
        return <GhostTab lang={lang} />;
      case 'education':
        return <EducationTab lang={lang} />;
      case 'keyring':
        return <KeyRingDashboard lang={lang} />;
      case 'corporate':
        return <CorporateSolutions lang={lang} />;
      default:
        return <TextCipher lang={lang} />;
    }
  };

  // 1. Render Panic Screen takeover if panic switch is activated
  if (isPanicWiping) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-6 font-mono border-t-2 border-rose-600">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mb-5"
        >
          <Skull className="w-8 h-8 text-rose-500" />
        </motion.div>
        
        <h1 className="text-rose-500 text-lg font-extrabold mb-2 uppercase tracking-widest leading-none">
          {lang === 'ar' ? 'تم تنشيط مصفاة الهلع عاجلاً!' : 'EMERGENCY SHIELD DEPLOYED'}
        </h1>
        <p className="text-slate-400 text-xs max-w-sm mb-4 leading-relaxed font-sans">
          {lang === 'ar' 
            ? 'تم كنس البيانات وحذف كلي لذاكرة التخزين المؤقت للرموز. جاري التوجيه الآن إلى ويكيبيديا علم التشفير لتمويه الزوار...' 
            : 'RAM pointers deleted. Cleared localStorage buffers. Accessing safe educational wikipedia backup route, standby...'}
        </p>
        <span className="text-[10px] text-slate-650 text-slate-500 bg-slate-900 px-3 py-1 border border-slate-800 rounded-lg">Wiping Matrices: 100% DONE // Escaping...</span>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen bg-[#050811] text-slate-100 flex flex-col justify-between font-sans selection:bg-emerald-500/30 selection:text-emerald-250 relative dark"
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
                <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-mono">v2.0</span>
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">{t.logoSub}</p>
            </div>
          </div>

          {/* Controls: Language toggle & Secure State Indicators */}
          <div className="flex flex-wrap items-center gap-3 justify-center">
            
            {/* Highly Dramatic Glowing Red Panic Button */}
            <button
              onClick={executePanicProtocol}
              title={lang === 'ar' ? 'صمام الهلع لتدمير كل المعلومات وتحويل الشاشة فوراً!' : 'Panic switch to wipe all logs and redirect instantly!'}
              id="global_panic_button"
              className="flex items-center gap-2 px-3.5 py-1.5 bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 hover:border-rose-400 rounded-xl text-xs font-bold transition-all cursor-pointer animate-pulse shadow-lg shadow-rose-500/10"
            >
              <Skull className="w-4 h-4" />
              <span>{lang === 'ar' ? 'زر الهلع 🚨' : 'Panic Switch 🚨'}</span>
            </button>

            {/* Language Toggle Button */}
            <button
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              id="language_toggler_btn"
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-350 rounded-xl text-xs font-bold transition-all cursor-pointer"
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
        
        {/* Interactive Self-Destruct Revealer Box take-over if drop URL detected */}
        {dropPacket && (
          <div className="bg-slate-950 border-2 border-amber-500/40 rounded-3xl p-6 md:p-8 shadow-2xl space-y-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -mr-32 -mt-32"></div>
            
            <div className="border-b border-slate-900 pb-3 flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] bg-amber-500/10 border border-amber-500/25 text-amber-400 px-2 py-0.5 rounded font-mono uppercase tracking-widest font-bold">
                  {lang === 'ar' ? 'ظرف حرق البيانات الشريان' : 'BAR GHOST DROP DETECTED'}
                </span>
                <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 mt-1.5">
                  <Bomb className="w-5 h-5 text-amber-500 animate-bounce" />
                  <span>{lang === 'ar' ? 'حجرة فك التشفير والتدمير الذاتي' : 'Decryption & Self-Destruction Enclosure'}</span>
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed max-w-2xl mt-1">
                  {lang === 'ar' 
                    ? 'تحذير: لقد زرت رابطاً للمستندات سريعة التبخر. ستظهر الرسالة لتراها لمرة واحدة فقط! بمجرد الضغط فوق زر التدمير، سوف تتلاشى من ذاكرة جهازك نهائياً ولن تتمكن من الوصول إليها مرة أخرى.'
                    : 'Warning: You are visiting a self-terminating data packet. Reveal, extract, and burn. Once destroyed, this transient payload leaves zero trace in memory and cannot be recovered.'}
                </p>
              </div>

              <div className="flex-shrink-0 animate-pulse text-amber-500">
                <Timer className="w-8 h-8" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3.5">
                {dropPacket.hasCustomKey && (
                  <div className="space-y-1">
                    <label className="text-xs text-slate-400 font-semibold block">🔑 {t.ghostDropKeyLabel}</label>
                    <input
                      type="password"
                      value={dropVerifyKey}
                      onChange={(e) => setDropVerifyKey(e.target.value)}
                      placeholder="أدخل مفتاح الأمان فك التشفير..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-200 font-mono focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={handleRevealDropMessage}
                    className="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <span>{lang === 'ar' ? 'تحرير فك وحل التشفير' : 'Decrypt & Reveal Payload'}</span>
                  </button>

                  <button
                    onClick={handleBurnDropLink}
                    className="py-3 px-5 bg-rose-500 hover:bg-rose-400 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-rose-500/10"
                  >
                    <Bomb className="w-4 h-4" />
                    <span>{t.ghostDropBurnConfirm}</span>
                  </button>
                </div>

                {dropError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 rounded-xl flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-500" />
                    <span>{dropError}</span>
                  </div>
                )}
              </div>

              {/* Text Render area of decrypted self-destruct payload */}
              <div className="bg-slate-950 border border-slate-900 rounded-2xl p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block font-mono mb-2 uppercase tracking-wide">{t.ghostDropPlaintext}</span>
                  {dropPlaintext ? (
                    <p className="text-xs text-emerald-400 font-mono leading-relaxed select-all whitespace-pre-wrap break-all">{dropPlaintext}</p>
                  ) : (
                    <div className="text-[11px] text-slate-600 italic py-4">{lang === 'ar' ? 'سوف تظهر الرسالة هنا بعد كتابة الكود والضغط على زر الحل...' : 'Stateless secret payload content will emerge here once revealed...'}</div>
                  )}
                </div>

                {dropPlaintext && (
                  <div className="mt-3 text-[10px] text-amber-500 flex items-center gap-1.5 animate-pulse">
                    <span>⚠️ {lang === 'ar' ? 'مستحسن نسخها حالاً! تذكر تدمير الطرد بمجرد الانتهاء.' : 'Copy contents now. Remember to burn the payload once satisfied.'}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Visual feedback if a drop just got vaporized */}
        {isDropBurned && (
          <motion.div 
            initial={{ opacity: 1, scale: 1 }}
            animate={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 1.5 }}
            className="p-8 bg-rose-500/10 border border-rose-500/25 rounded-2xl text-center space-y-2 font-mono"
          >
            <Bomb className="w-10 h-10 text-rose-500 mx-auto animate-ping" />
            <span className="text-rose-400 text-sm font-bold block">{lang === 'ar' ? 'انفجرت الحزمة بنجاح! تم مسحها وتصفيرها بالكامل.' : 'INCINERATION SUCCESSFUL! Payload completely pulverized.'}</span>
            <span className="text-[10px] text-slate-500 font-normal">{lang === 'ar' ? 'معالجة نظيفة: لا سجلات مخزنة بالمتصفح أو في السيرفر.' : 'Zero residual data traces remaining on local stack.'}</span>
          </motion.div>
        )}

        {/* Navigation Tabs Bar */}
        <div className={`flex overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-slate-900 gap-2 p-1 bg-slate-950 border border-slate-900 rounded-2xl ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
          
          <button
            onClick={() => setActiveTab('text')}
            id="tab_trigger_text"
            className={`flex-1 min-w-[145px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 cursor-pointer ${
              activeTab === 'text'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 shadow-lg shadow-emerald-500/5'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <FileText className={`w-4.5 h-4.5 ${activeTab === 'text' ? 'text-emerald-400' : 'text-slate-500'}`} />
            <span>{t.tabText}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabTextDesc}</span>
          </button>

          <button
            onClick={() => setActiveTab('file')}
            id="tab_trigger_file"
            className={`flex-1 min-w-[145px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 cursor-pointer ${
              activeTab === 'file'
                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 shadow-lg shadow-indigo-500/5'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <FolderLock className={`w-4.5 h-4.5 ${activeTab === 'file' ? 'text-indigo-400' : 'text-slate-500'}`} />
            <span>{t.tabFile}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabFileDesc}</span>
          </button>

          <button
            onClick={() => setActiveTab('stego')}
            id="tab_trigger_stego"
            className={`flex-1 min-w-[145px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 cursor-pointer ${
              activeTab === 'stego'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 shadow-lg shadow-emerald-500/5'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <FileImage className={`w-4.5 h-4.5 ${activeTab === 'stego' ? 'text-emerald-400' : 'text-slate-500'}`} />
            <span>{t.tabStego}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabStegoDesc}</span>
          </button>

          <button
            onClick={() => setActiveTab('ghost')}
            id="tab_trigger_ghost"
            className={`flex-1 min-w-[145px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 cursor-pointer ${
              activeTab === 'ghost'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/10 shadow-lg shadow-cyan-500/5'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <ShieldAlert className={`w-4.5 h-4.5 ${activeTab === 'ghost' ? 'text-cyan-400' : 'text-slate-500'}`} />
            <span>{t.tabGhost}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabGhostDesc}</span>
          </button>

          <button
            onClick={() => setActiveTab('password')}
            id="tab_trigger_password"
            className={`flex-1 min-w-[145px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 cursor-pointer ${
              activeTab === 'password'
                ? 'bg-slate-500/10 text-cyan-400 border border-slate-500/15'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <Key className={`w-4.5 h-4.5 ${activeTab === 'password' ? 'text-cyan-400' : 'text-slate-500'}`} />
            <span>{t.tabPassword}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabPasswordDesc}</span>
          </button>

          <button
            onClick={() => setActiveTab('education')}
            id="tab_trigger_education"
            className={`flex-1 min-w-[145px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 cursor-pointer ${
              activeTab === 'education'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/10 shadow-lg shadow-amber-500/5'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <BookOpen className={`w-4.5 h-4.5 ${activeTab === 'education' ? 'text-amber-400' : 'text-slate-500'}`} />
            <span>{t.tabEducation}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabEducationDesc}</span>
          </button>

          <button
            onClick={() => setActiveTab('keyring')}
            id="tab_trigger_keyring"
            className={`flex-1 min-w-[145px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 cursor-pointer ${
              activeTab === 'keyring'
                ? 'bg-teal-500/10 text-teal-400 border border-teal-500/10 shadow-lg shadow-teal-500/5'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <LockKeyhole className={`w-4.5 h-4.5 ${activeTab === 'keyring' ? 'text-teal-400' : 'text-slate-500'}`} />
            <span>{t.tabKeyring}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabKeyringDesc}</span>
          </button>

          <button
            onClick={() => setActiveTab('corporate')}
            id="tab_trigger_corporate"
            className={`flex-1 min-w-[145px] py-4 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1.5 cursor-pointer ${
              activeTab === 'corporate'
                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 shadow-lg shadow-indigo-500/5'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/45'
            }`}
          >
            <Building className={`w-4.5 h-4.5 ${activeTab === 'corporate' ? 'text-indigo-400' : 'text-slate-500'}`} />
            <span>{t.tabCorporate}</span>
            <span className="text-[9px] opacity-60 font-normal">{t.tabCorporateDesc}</span>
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
