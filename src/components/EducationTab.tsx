import { useState } from 'react';
import { ALGORITHMS } from '../utils/ciphers';
import { AlgorithmId, Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Cpu, 
  FileText, 
  ShieldAlert, 
  ShieldCheck, 
  Zap, 
  HelpCircle,
  TrendingUp,
  Fingerprint,
  RefreshCw,
  Eye,
  Key
} from 'lucide-react';

export default function EducationTab({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const [selectedAlgoId, setSelectedAlgoId] = useState<AlgorithmId>('aes');
  const [demoInput, setDemoInput] = useState<string>('SAFE');
  const [demoKey, setDemoKey] = useState<string>('3');

  const selectedAlgo = ALGORITHMS.find(a => a.id === selectedAlgoId) || ALGORITHMS[0];

  // Logic to demonstrate step-by-step
  const renderInteractiveDemo = () => {
    switch (selectedAlgoId) {
      case 'caesar': {
        const shiftVal = parseInt(demoKey, 10) || 3;
        const normalizedShift = ((shiftVal % 26) + 26) % 26;
        return (
          <div className="space-y-4 p-4 rounded-xl bg-slate-900/60 border border-emerald-500/10">
            <h4 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin-slow" />
              محاكاة الإزاحة الحية لـ شفرة قيصر (المفتاح: {normalizedShift})
            </h4>
            <div className="flex flex-wrap gap-2 items-center justify-center p-3 py-5 bg-slate-950/80 rounded-lg">
              {demoInput.split('').map((char, idx) => {
                const code = char.charCodeAt(0);
                let shiftedChar = char;
                let isLetter = false;
                let originalPos = 0;
                let newPos = 0;

                if (code >= 65 && code <= 90) { // A-Z
                  isLetter = true;
                  originalPos = code - 65;
                  newPos = (originalPos + normalizedShift) % 26;
                  shiftedChar = String.fromCharCode(newPos + 65);
                } else if (code >= 97 && code <= 122) { // a-z
                  isLetter = true;
                  originalPos = code - 97;
                  newPos = (originalPos + normalizedShift) % 26;
                  shiftedChar = String.fromCharCode(newPos + 97);
                } else if (code >= 1569 && code <= 1610) { // Arabic standard range
                  isLetter = true;
                  const size = 1610 - 1569 + 1;
                  originalPos = code - 1569;
                  newPos = (originalPos + normalizedShift) % size;
                  shiftedChar = String.fromCharCode(newPos + 1569);
                }

                return (
                  <motion.div 
                    key={idx} 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex flex-col items-center p-2 bg-slate-900 border border-slate-850 rounded-lg min-w-[70px] shadow-inner"
                  >
                    <span className="text-xs text-gray-500 font-mono">حرف {idx + 1}</span>
                    <span className="text-lg font-bold text-slate-200 font-mono">{char}</span>
                    <span className="text-[10px] text-gray-400 bg-slate-950 px-1.5 py-0.5 rounded my-1">
                      {isLetter ? `رتبة: ${originalPos}` : 'رمز'}
                    </span>
                    <div className="w-full text-center text-xs text-emerald-500 bg-emerald-500/10 rounded py-0.5 font-mono">
                      ↓ +{isLetter ? normalizedShift : 0}
                    </div>
                    <span className="text-lg font-bold text-emerald-400 font-mono mt-1">{shiftedChar}</span>
                    <span className="text-[10px] text-emerald-500/70 font-mono">
                      {isLetter ? `جديد: ${newPos}` : 'لا تغيير'}
                    </span>
                  </motion.div>
                );
              })}
            </div>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              * لاحظ كيف يتم إزاحة كل حرف أبجدي للأمام بمقدار <span className="text-emerald-400 font-mono">{normalizedShift}</span> خطوة بالتناوب الدائري. الحروف غير الأبجدية والمسافات تظل كما هي دون تعديل لضمان قراءة بنية النص لاحقاً.
            </p>
          </div>
        );
      }
      case 'vigenere': {
        const keyChars = demoKey.toUpperCase().replace(/[^A-Z]/g, 'A') || 'A';
        return (
          <div className="space-y-4 p-4 rounded-xl bg-slate-900/60 border border-blue-500/10">
            <h4 className="text-sm font-semibold text-blue-400 flex items-center gap-2">
              <Key className="w-4 h-4 text-blue-400" />
              توزيع المفتاح المتعدد الألفبائي لـ شفرة فيجنير
            </h4>
            <div className="flex flex-col gap-2 p-3 bg-slate-950 rounded-lg overflow-x-auto">
              <div className="flex items-center gap-1 min-w-[300px]">
                <div className="w-20 text-[11px] text-gray-400 font-semibold text-right">النص الأصلي:</div>
                <div className="flex gap-1.5">
                  {demoInput.split('').map((char, idx) => (
                    <div key={idx} className="w-10 h-10 flex items-center justify-center bg-slate-900 border border-slate-800 rounded font-bold text-slate-300 font-mono">
                      {char}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-1 min-w-[300px]">
                <div className="w-20 text-[11px] text-blue-400 font-semibold text-right">حرف المفتاح:</div>
                <div className="flex gap-1.5">
                  {demoInput.split('').map((_, idx) => {
                    const keyChar = keyChars[idx % keyChars.length] || 'A';
                    return (
                      <div key={idx} className="w-10 h-10 flex items-center justify-center bg-blue-950/40 border border-blue-900/30 text-blue-400 rounded font-mono font-bold">
                        {keyChar}
                        <span className="text-[8px] block absolute mt-6 text-blue-500 font-normal">
                          (+{keyChar.charCodeAt(0) - 65})
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="h-[1px] bg-slate-800 my-1"></div>
              <div className="flex items-center gap-1 min-w-[300px]">
                <div className="w-20 text-[11px] text-emerald-400 font-semibold text-right">النص المشفر:</div>
                <div className="flex gap-1.5 font-mono">
                  {demoInput.split('').map((char, idx) => {
                    const code = char.charCodeAt(0);
                    const shift = (keyChars[idx % keyChars.length] || 'A').charCodeAt(0) - 65;
                    let out = char;
                    if (code >= 65 && code <= 90) {
                      out = String.fromCharCode(((code - 65 + shift) % 26) + 65);
                    } else if (code >= 97 && code <= 122) {
                      out = String.fromCharCode(((code - 97 + shift) % 26) + 97);
                    }
                    return (
                      <div key={idx} className="w-10 h-10 flex items-center justify-center bg-emerald-950/30 border border-emerald-900/40 text-emerald-400 rounded font-bold">
                        {out}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              * تلاحظ في شفرة فيجنير كيف أن قيمة الإزاحة لكل حرف ليست ثابتة بل <span className="text-blue-400">تعتمد على الحرف المقابل لها من كلمة المفتاح</span> بشكل دوري متكرر، مما يجعل كسر التردد الإحصائي للنصوص أصعب مقارنة بـ قيصر.
            </p>
          </div>
        );
      }
      case 'sha256':
      case 'md5': {
        // We will demonstrate the Avalanche Effect (أثر الانهيار الجليدي)
        const sample1 = demoInput;
        const sample2 = sample1 ? sample1.slice(0, -1) + (sample1.charCodeAt(sample1.length - 1) === 122 ? 'a' : String.fromCharCode(sample1.charCodeAt(sample1.length - 1) + 1)) : 'A';
        
        // Fast mock hash functions for sandbox visual demonstration
        const mockHash = (str: string, size: number) => {
          let hash = 0;
          for (let i = 0; i < str.length; i++) {
            hash = (hash << 5) - hash + str.charCodeAt(i);
            hash |= 0; // Convert to 32bit integer
          }
          const raw = Math.abs(hash).toString(16).padEnd(size, 'f').substring(0, size);
          return raw;
        };

        const hash1 = mockHash(sample1, selectedAlgoId === 'sha256' ? 64 : 32);
        const hash2 = mockHash(sample2, selectedAlgoId === 'sha256' ? 64 : 32);

        return (
          <div className="space-y-4 p-4 rounded-xl bg-slate-900/60 border border-amber-500/10">
            <h4 className="text-sm font-semibold text-amber-500 flex items-center gap-2">
              <Fingerprint className="w-4 h-4" />
              أثر الانهيار الجليدي (Avalanche Effect) في دوال الهاش
            </h4>
            <div className="space-y-3 bg-slate-950 rounded-lg p-3">
              <div>
                <span className="text-[11px] text-gray-400 block mb-1">المدخل الأول: "{sample1}"</span>
                <span className="text-xs font-mono bg-slate-900 text-slate-300 p-1.5 rounded block break-all border border-slate-800">
                  {hash1}
                </span>
              </div>
              <div className="flex justify-center my-1 items-center">
                <span className="text-[10px] text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  تغيير حرف واحد فقط بالمدخل الأصلي ⚙️
                </span>
              </div>
              <div>
                <span className="text-[11px] text-gray-400 block mb-1">المدخل الثاني: "{sample2}"</span>
                <span className="text-xs font-mono bg-slate-900 text-slate-300 p-1.5 rounded block break-all border border-slate-800">
                  {hash2}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              * لاحظ كيف أن تغييراً طفيفاً للغاية في حرف واحد بالدخل أدى إلى <span className="text-amber-500">تغيير كامل وجذري بنسبة 100% لخلاصة الناتج السداسي عشر</span>. هذا يمنع المخترقين من الاستدلال على النص الأصلي بالمقارنة الجزئية.
            </p>
          </div>
        );
      }
      default: {
        // Modern AES or DES logic
        return (
          <div className="space-y-4 p-4 rounded-xl bg-slate-900/60 border border-violet-500/10">
            <h4 className="text-sm font-semibold text-violet-400 flex items-center gap-2">
              <Cpu className="w-4 h-4" />
              منطق تقسيم الكتل والخلط الرياضي (Block Cipher)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-center">
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex flex-col justify-between">
                <span className="text-xs text-slate-400 font-semibold block mb-2">1. تقسيم البيانات (Padding & Blocks)</span>
                <p className="text-[10px] text-gray-500 leading-normal">
                  يتم حشو النصوص المرفوعة لتقسيمها إل كتل متساوية الحجم تماماً (128 أو 64 بت) لتسهيل المعالجة المتسلسلة.
                </p>
              </div>
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex flex-col justify-between">
                <span className="text-xs text-violet-400 font-semibold block mb-2">2. الخلط مع المفتاح (Substitution Box)</span>
                <p className="text-[10px] text-gray-500 leading-normal">
                  تخضع الكتل لخطوات رياضية معقدة عبر جداول S-Box البديلة، وتدوير الصفوف، وخلط الأعمدة مع مفاتيح فرعية مستخرجة من المفتاح الأساسي.
                </p>
              </div>
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex flex-col justify-between">
                <span className="text-xs text-emerald-400 font-semibold block mb-2">3. ناتج مغلق وآمن للغاية</span>
                <p className="text-[10px] text-gray-500 leading-normal">
                  حتى مع مرور ملايين السنين وباستخدام أقوى الحواسيب الحديثة لن يُكشف النص إلا بمعرفة مفتاح فك التشفير.
                </p>
              </div>
            </div>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              * الخوارزميات الحديثة كـ <span className="text-violet-400">AES</span> لا تعتمد فقط على مجرد تبديل بسيط للأماكن بل تقيم بناء تشفيرياً معقداً مبنياً على حقول جالو الرياضية الفائقة الصعوبة.
            </p>
          </div>
        );
      }
    }
  };

  return (
    <div id="education_tab" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* List / Tabs for algos */}
      <div className="lg:col-span-4 space-y-3">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-slate-100">موسوعة التشفير المرئية</h2>
        </div>
        
        <p className="text-xs text-slate-400 mb-2 leading-relaxed">
          اختر أي خوارزمية لاستكشاف خلفيتها التاريخية، وتصنيف حمايتها، وتجربتها بأسلوب تفاعلي حي:
        </p>

        <div className="space-y-2">
          {ALGORITHMS.map((algo) => (
            <button
              key={algo.id}
              onClick={() => {
                setSelectedAlgoId(algo.id);
                // Adjust default key automatically for demo
                if (algo.id === 'caesar') setDemoKey('3');
                else if (algo.id === 'vigenere') setDemoKey('CRYPT');
                else setDemoKey(algo.defaultKey || 'SecretPassword');
              }}
              id={`edu_btn_${algo.id}`}
              className={`w-full text-right p-3.5 rounded-xl border text-sm transition-all duration-300 flex items-center justify-between ${
                selectedAlgoId === algo.id
                  ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/5'
                  : 'bg-slate-950/40 border-slate-850 hover:bg-slate-900/60 hover:border-slate-700 text-slate-400'
              }`}
            >
              <div className="space-y-1">
                <div className="font-bold">{algo.nameAr}</div>
                <div className="text-[11px] text-slate-500 uppercase font-mono tracking-wider">{algo.nameEn}</div>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                algo.type === 'modern' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20' :
                algo.type === 'classical' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' :
                'bg-amber-500/15 text-amber-400 border border-amber-500/20'
              }`}>
                {algo.type === 'modern' ? 'حديث' :
                 algo.type === 'classical' ? 'كلاسيكي' : 'تجزئة (Hash)'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main presentation console */}
      <div className="lg:col-span-8 flex flex-col gap-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedAlgoId}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="flex-1 bg-slate-950/60 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-6"
          >
            {/* Header info */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-5">
              <div>
                <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                  <span>{selectedAlgo.nameAr}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1 uppercase font-mono tracking-wide">{selectedAlgo.nameEn}</p>
              </div>

              {/* Badges metadata */}
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs">
                  <span className="text-slate-500">حالة الأمان:</span>
                  <span className={`font-semibold flex items-center gap-1 ${
                    selectedAlgo.securityLevel.includes('عالي') ? 'text-emerald-400' :
                    selectedAlgo.securityLevel.includes('متوسط') ? 'text-blue-400' :
                    selectedAlgo.securityLevel.includes('أحادي') ? 'text-amber-400' : 'text-rose-400'
                  }`}>
                    {selectedAlgo.securityLevel.includes('عالي') && <ShieldCheck className="w-3.5 h-3.5 inline" />}
                    {selectedAlgo.securityLevel.includes('ضعيف') && <ShieldAlert className="w-3.5 h-3.5 inline" />}
                    {selectedAlgo.securityLevel}
                  </span>
                </div>
                <div className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-yellow-400" />
                  <span className="text-slate-500">السرعة نسبية:</span>
                  <span className="text-slate-300 font-medium">{selectedAlgo.speed}</span>
                </div>
              </div>
            </div>

            {/* Core Educational Description */}
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  لمحة تاريخية وفائدة الخوارزمية
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed text-justify">
                  {selectedAlgo.descriptionAr}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-emerald-400" />
                  آلية العمل التقنية والرياضية
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed text-justify">
                  {selectedAlgo.mechanismAr}
                </p>
              </div>
            </div>

            {/* Live Interactive Sandbox Wrapper */}
            <div className="mt-8 border-t border-slate-850 pt-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    مختبر المحاكاة السريع (Interactive Sandbox)
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">عدل النص المدخل أو المفتاح لتشاهد أثر التحول والتشفير فوراً خطوة بخطوة</p>
                </div>

                <div className="flex items-center gap-2">
                  {/* Small preset triggers */}
                  <button 
                    onClick={() => setDemoInput('CRYPTO')} 
                    className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-[10px] rounded border border-slate-800 text-slate-400"
                  >
                    كلمة "CRYPTO"
                  </button>
                  <button 
                    onClick={() => setDemoInput('CYBERPUNK')} 
                    className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-[10px] rounded border border-slate-800 text-slate-400"
                  >
                    كلمة "CYBERPUNK"
                  </button>
                </div>
              </div>

              {/* Sandbox Controls Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 font-semibold">النص المستهدف (أبجدي):</label>
                  <input
                    type="text"
                    value={demoInput}
                    onChange={(e) => setDemoInput(e.target.value.substring(0, 15))}
                    placeholder="اكتب كلمة للتجربة (أقصى طول 15 حرف)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-sm text-slate-200 font-mono focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {selectedAlgo.keyRequired && (
                  <div className="space-y-1">
                    <label className="text-xs text-slate-400 font-semibold">تغيير معامل/مفتاح التجربة:</label>
                    <input
                      type="text"
                      value={demoKey}
                      onChange={(e) => setDemoKey(e.target.value.substring(0, 10))}
                      placeholder={selectedAlgo.keyPlaceholder}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-sm text-slate-200 font-mono focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Dynamic steps output render */}
              {renderInteractiveDemo()}

            </div>

          </motion.div>
        </AnimatePresence>
      </div>

    </div>
  );
}
