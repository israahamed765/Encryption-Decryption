import { useState, useEffect } from 'react';
import { computeHashSHA256, computeHashMD5 } from '../utils/ciphers';
import { Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';
import { 
  Key, 
  Copy, 
  Check, 
  RefreshCw, 
  ShieldCheck, 
  Fingerprint, 
  Eye, 
  EyeOff,
  Info 
} from 'lucide-react';

export default function PasswordGenerator({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const [length, setLength] = useState<number>(16);
  const [includeUpper, setIncludeUpper] = useState<boolean>(true);
  const [includeLower, setIncludeLower] = useState<boolean>(true);
  const [includeNumbers, setIncludeNumbers] = useState<boolean>(true);
  const [includeSymbols, setIncludeSymbols] = useState<boolean>(true);
  const [password, setPassword] = useState<string>('');
  const [strengthText, setStrengthText] = useState<string>(lang === 'ar' ? 'قوي جداً' : 'Very Strong');
  const [strengthScore, setStrengthScore] = useState<number>(4); // 1-5 scale
  const [copied, setCopied] = useState<boolean>(false);
  const [hashSelected, setHashSelected] = useState<'none' | 'sha' | 'md5'>('none');
  const [hashOutput, setHashOutput] = useState<string>('');
  const [showRawPassword, setShowRawPassword] = useState<boolean>(true);

  const generatePassword = () => {
    let charset = '';
    if (includeLower) charset += 'abcdefghijklmnopqrstuvwxyz';
    if (includeUpper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (includeNumbers) charset += '0123456789';
    if (includeSymbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (!charset) {
      setPassword(lang === 'ar' ? '⚠️ الرجاء تحديد خيار واحد على الأقل!' : '⚠️ Please select at least one character set!');
      return;
    }

    let result = '';
    
    // Cryptographically secure random values
    if (window.crypto && window.crypto.getRandomValues) {
      const array = new Uint32Array(length);
      window.crypto.getRandomValues(array);
      for (let i = 0; i < length; i++) {
        result += charset[array[i] % charset.length];
      }
    } else {
      // Fallback
      for (let i = 0; i < length; i++) {
        result += charset[Math.floor(Math.random() * charset.length)];
      }
    }

    setPassword(result);
    setHashSelected('none');
    setHashOutput('');
  };

  // Check password strength based on entropy/criteria
  const checkStrength = (pass: string) => {
    if (!pass || pass.startsWith('⚠️')) {
      setStrengthScore(0);
      setStrengthText(lang === 'ar' ? 'بلا قيمة' : 'Empty');
      return;
    }

    let score = 0;
    if (pass.length >= 8) score += 1;
    if (pass.length >= 14) score += 1;
    if (/[a-z]/.test(pass)) score += 0.5;
    if (/[A-Z]/.test(pass)) score += 0.5;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[!@#$%^&*()_+\-=[\]{}|;:,.<>?]/.test(pass)) score += 1;

    const finalScore = Math.min(Math.ceil(score), 5); // Max of 5
    setStrengthScore(finalScore);

    switch (finalScore) {
      case 1:
        setStrengthText(lang === 'ar' ? 'ضعيف جداً (سهل الاختراق) ❌' : 'Very Weak (Easy crack) ❌');
        break;
      case 2:
        setStrengthText(lang === 'ar' ? 'ضعيف (يحتاج أحرف إضافية) ⚠️' : 'Weak (Add more elements) ⚠️');
        break;
      case 3:
        setStrengthText(lang === 'ar' ? 'متوسط الأمان (مقبول للمنتديات) ⚙️' : 'Medium Security (Good for forums) ⚙️');
        break;
      case 4:
        setStrengthText(lang === 'ar' ? 'قوي جداً وملائم للحسابات المهنية ✅' : 'Very Strong (Safe for professional accounts) ✅');
        break;
      case 5:
        setStrengthText(lang === 'ar' ? 'حماية تضاهي الأنظمة العسكرية المنيعة 🛡️🛡️' : 'Military-Grade Core Security 🛡️🛡️');
        break;
      default:
        setStrengthText(lang === 'ar' ? 'غير محدد' : 'Undefined');
    }
  };

  useEffect(() => {
    generatePassword();
  }, [length, includeUpper, includeLower, includeNumbers, includeSymbols]);

  // Regenerate password when lang switches too to update error message if empty
  useEffect(() => {
    generatePassword();
  }, [lang]);

  useEffect(() => {
    checkStrength(password);
  }, [password, lang]);

  const handleCopy = async (textToCopy: string) => {
    if (!textToCopy || textToCopy.startsWith('⚠️')) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {}
  };

  // Convert the generated password immediately to its Hash form
  const handleHashConvert = (type: 'sha' | 'md5') => {
    if (!password || password.startsWith('⚠️')) return;
    setHashSelected(type);
    if (type === 'sha') {
      setHashOutput(computeHashSHA256(password));
    } else {
      setHashOutput(computeHashMD5(password));
    }
  };

  return (
    <div id="password_generator_workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Settings Grid Panel (Col-7) */}
      <div className="lg:col-span-7 space-y-5">
        
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-cyan-500/10 rounded-lg text-cyan-400">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">مولد كلمات المرور المنيعة</h2>
            <p className="text-xs text-slate-400 mt-0.5">توليد عشوائي غامض ومقاوم لهجمات التخمين الشرسة</p>
          </div>
        </div>

        {/* Options pane card */}
        <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-5 space-y-5">
          
          {/* Length Slider Controls */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">طول كلمة المرور المعتمدة:</span>
              <span className="text-sm font-bold font-mono text-cyan-450 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/10">
                {length} حرف
              </span>
            </div>
            
            <input
              type="range"
              min={8}
              max={32}
              value={length}
              onChange={(e) => setLength(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-905 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] text-slate-550 font-mono">
              <span>8 أحرف (الحد الأدنى للسلامة)</span>
              <span>32 حرف (أقصى حماية)</span>
            </div>
          </div>

          {/* Config checkboxes */}
          <div className="space-y-3 pt-2">
            <label className="text-xs font-semibold text-slate-400 block pb-1 border-b border-slate-900">
              تخصيص بنية الحروف والرموز المسحوبة:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              
              <label className="flex items-center gap-3 cursor-pointer group text-slate-350 select-none">
                <input
                  type="checkbox"
                  checked={includeUpper}
                  onChange={(e) => setIncludeUpper(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950 focus:ring-slate-700"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-200 block">حروف إنجليزية كبيرة (A-Z)</span>
                  <span className="text-[10px] text-slate-500">تمكن تشعب المفاتيح الحركية</span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group text-slate-350 select-none">
                <input
                  type="checkbox"
                  checked={includeLower}
                  onChange={(e) => setIncludeLower(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950 focus:ring-slate-700"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-200 block">حروف إنجليزية صغيرة (a-z)</span>
                  <span className="text-[10px] text-slate-500">الجذع الاسترشادي للكلمات</span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group text-slate-350 select-none">
                <input
                  type="checkbox"
                  checked={includeNumbers}
                  onChange={(e) => setIncludeNumbers(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950 focus:ring-slate-700"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-200 block">الأرقام العددية (0-9)</span>
                  <span className="text-[10px] text-slate-500">تزيد صعوبة تخمين القوالب الإحصائية</span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group text-slate-350 select-none">
                <input
                  type="checkbox"
                  checked={includeSymbols}
                  onChange={(e) => setIncludeSymbols(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950 focus:ring-slate-700"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-200 block">الرموز الخاصة (!@#$...)</span>
                  <span className="text-[10px] text-slate-500">تقضي على هجمات جداول قوس قزح</span>
                </div>
              </label>

            </div>
          </div>

        </div>

        {/* Informative educational hint */}
        <div className="p-3.5 bg-indigo-500/5 border border-indigo-550/10 rounded-xl flex items-start gap-2 text-xs text-slate-400">
          <Info className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            👨‍💻 <strong>توضيح للمطورين:</strong> هل تحتاج لحفظ كلمة المرور بشكل آمن في قواعد البيانات ومواقع الويب؟ ننصحك بعدم تخزين كلمات المرور كنصوص عادية، بل استخدم خيار <span className="text-indigo-400">تحويل التجزئة (Hash Convert)</span> في الجانب المقابل لنسخ بصمة الكلمة مشفرة وبدون رجعة قبل إدراجها بالداتابيز.
          </p>
        </div>

      </div>

      {/* Output Console & Entropy display (Col-5) */}
      <div className="lg:col-span-5 flex flex-col">
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl flex-1 flex flex-col justify-between min-h-[400px]">
          
          <div className="space-y-5 flex-1">
            
            <div className="flex justify-between items-center pb-2 border-b border-slate-900 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                مواصفات التشفير المستنتجة
              </span>
              
              {/* Trigger generator directly */}
              <button
                type="button"
                onClick={generatePassword}
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                توليد بديل
              </button>
            </div>

            {/* Generated pass container displaying */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">الرمز المولد حالياً:</label>
                <button
                  onClick={() => setShowRawPassword(!showRawPassword)}
                  className="text-[10px] text-gray-500 hover:text-slate-200 transition-colors"
                >
                  {showRawPassword ? 'إخفاء الحروف' : 'كشف الأحرف المخبأة'}
                </button>
              </div>

              <div className="relative bg-slate-950 border border-slate-850 rounded-xl p-3.5 flex items-center justify-between min-h-[58px]">
                <span className="font-mono text-sm tracking-wide text-cyan-300 select-all font-bold break-all max-w-[80%]">
                  {showRawPassword ? password : '•'.repeat(length)}
                </span>
                
                <button
                  onClick={() => handleCopy(password)}
                  className="p-2 bg-slate-900 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-cyan-400 border border-slate-850/80 transition-all ml-1 flex-shrink-0"
                  type="button"
                  title="نسخ كلمة المرور"
                >
                  {copied && hashSelected === 'none' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Password strength meter and feedback */}
            <div className="space-y-2 bg-slate-950/80 p-3.5 rounded-xl border border-slate-900">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">معيار المقاومة الإجمالية:</span>
                <span className="text-slate-300 font-bold text-right text-[11px]">
                  {strengthText}
                </span>
              </div>

              {/* Strength Meter lines */}
              <div className="grid grid-cols-5 gap-1 pt-1">
                {[1, 2, 3, 4, 5].map((step) => (
                  <div
                    key={step}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      step <= strengthScore
                        ? strengthScore <= 2
                          ? 'bg-rose-500 shadow-sm shadow-rose-500/10'
                          : strengthScore <= 3
                            ? 'bg-amber-500 shadow-sm shadow-amber-500/10'
                            : strengthScore <= 4
                              ? 'bg-emerald-500 shadow-sm shadow-emerald-500/10'
                              : 'bg-cyan-450 shadow-sm shadow-cyan-450/25 animate-pulse'
                        : 'bg-slate-900'
                    }`}
                  ></div>
                ))}
              </div>
            </div>

            {/* Developer Hashes box */}
            <div className="space-y-3 pt-3 border-t border-slate-900">
              <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">
                توليد سريع لبصمة الكود للمطورين (Hash Shortcuts):
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleHashConvert('sha')}
                  className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg border transition-all ${
                    hashSelected === 'sha'
                      ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400'
                      : 'bg-slate-900 text-slate-500 border-slate-850 hover:border-slate-800'
                  }`}
                >
                  SHA-256 Hash
                </button>
                <button
                  type="button"
                  onClick={() => handleHashConvert('md5')}
                  className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg border transition-all ${
                    hashSelected === 'md5'
                      ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400'
                      : 'bg-slate-900 text-slate-500 border-slate-850 hover:border-slate-800'
                  }`}
                >
                  MD5 Digest
                </button>
              </div>

              {/* Show the hash result copy block */}
              {hashSelected !== 'none' && hashOutput && (
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl space-y-1.5 font-mono text-[11px] leading-relaxed relative animate-fadeIn">
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>بصمة {hashSelected === 'sha' ? 'SHA-256' : 'MD5'} الناتجة عن الكلمة:</span>
                    <button
                      onClick={() => handleCopy(hashOutput)}
                      className="text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                      {copied && hashSelected !== 'none' ? 'تم النسخ!' : 'نسخ الهاش'}
                    </button>
                  </div>
                  <p className="text-slate-300 select-all break-all pr-1 py-0.5">
                    {hashOutput}
                  </p>
                </div>
              )}

            </div>

          </div>

          <div className="text-[10px] text-slate-600 text-center leading-normal pt-4 font-sans">
             تمت جميع العمليات على جهاز المضيف بطريقة مؤمنة (Client-Side). لن يتسرب أي رمز مرئي إلى الشبكة الخارجية.
          </div>

        </div>
      </div>

    </div>
  );
}
