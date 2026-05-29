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
              {lang === 'ar' ? `محاكاة الإزاحة الحية لـ شفرة قيصر (المفتاح: ${normalizedShift})` : `Caesar Linear Alphabet Shifting simulation (Key: ${normalizedShift})`}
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
                    <span className="text-xs text-gray-500 font-mono">{t.eduCaesarChar} {idx + 1}</span>
                    <span className="text-lg font-bold text-slate-200 font-mono">{char}</span>
                    <span className="text-[10px] text-gray-400 bg-slate-950 px-1.5 py-0.5 rounded my-1">
                      {isLetter ? `${t.eduCaesarOrder}: ${originalPos}` : t.eduCaesarSymbol}
                    </span>
                    <div className="w-full text-center text-xs text-emerald-500 bg-emerald-500/10 rounded py-0.5 font-mono">
                      ↓ +{isLetter ? normalizedShift : 0}
                    </div>
                    <span className="text-lg font-bold text-emerald-400 font-mono mt-1">{shiftedChar}</span>
                    <span className="text-[10px] text-emerald-500/70 font-mono font-sans text-center">
                      {isLetter ? `${t.eduCaesarOffset}: ${newPos}` : t.eduCaesarNoChange}
                    </span>
                  </motion.div>
                );
              })}
            </div>
            <p className="text-[11px] text-gray-450 text-gray-400 leading-relaxed text-right md:text-justify" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
              {t.eduCaesarExpl}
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
              {t.eduVigenereTitle}
            </h4>
            <div className="flex flex-col gap-2 p-3 bg-slate-950 rounded-lg overflow-x-auto">
              <div className={`flex items-center gap-1 min-w-[300px] ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className="w-24 text-[11px] text-gray-450 text-gray-450/80 font-semibold">{t.eduVigenereOriginalText}</div>
                <div className="flex gap-1.5">
                  {demoInput.split('').map((char, idx) => (
                    <div key={idx} className="w-10 h-10 flex items-center justify-center bg-slate-900 border border-slate-800 rounded font-bold text-slate-300 font-mono">
                      {char}
                    </div>
                  ))}
                </div>
              </div>
              <div className={`flex items-center gap-1 min-w-[300px] ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className="w-24 text-[11px] text-blue-400 font-semibold">{t.eduVigenereKeyChar}</div>
                <div className="flex gap-1.5 font-sans">
                  {demoInput.split('').map((_, idx) => {
                    const keyChar = keyChars[idx % keyChars.length] || 'A';
                    return (
                      <div key={idx} className="w-10 h-10 flex items-center justify-center bg-blue-955/40 bg-blue-950/40 border border-blue-900/30 text-blue-450 text-blue-400 rounded font-mono font-bold">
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
              <div className={`flex items-center gap-1 min-w-[300px] ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className="w-24 text-[11px] text-emerald-450 text-emerald-400 font-semibold">{t.eduVigenereCipherText}</div>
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
            <p className="text-[11px] text-gray-400 leading-relaxed text-right md:text-justify" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
              {t.eduVigenereExpl}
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
              {t.eduHashTitle}
            </h4>
            <div className="space-y-3 bg-slate-950 rounded-lg p-3">
              <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
                <span className="text-[11px] text-gray-405 text-gray-400 block mb-1">{t.eduHashInput1} "{sample1}"</span>
                <span className="text-xs font-mono bg-slate-900 text-slate-300 p-1.5 rounded block break-all border border-slate-800">
                  {hash1}
                </span>
              </div>
              <div className="flex justify-center my-1 items-center">
                <span className="text-[10px] text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  {t.eduHashChangingChar}
                </span>
              </div>
              <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
                <span className="text-[11px] text-gray-405 text-gray-400 block mb-1">{t.eduHashInput2} "{sample2}"</span>
                <span className="text-xs font-mono bg-slate-900 text-slate-300 p-1.5 rounded block break-all border border-slate-800">
                  {hash2}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-gray-400 leading-relaxed text-right md:text-justify" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
              {t.eduHashExpl}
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
              {t.eduBlockTitle}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-center font-sans">
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex flex-col justify-between">
                <span className="text-xs text-slate-400 font-semibold block mb-2">{t.eduBlockHeader1}</span>
                <p className="text-[10px] text-gray-500 leading-normal">
                  {t.eduBlockBody1}
                </p>
              </div>
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex flex-col justify-between">
                <span className="text-xs text-violet-400 font-semibold block mb-2">{t.eduBlockHeader2}</span>
                <p className="text-[10px] text-gray-500 leading-normal">
                  {t.eduBlockBody2}
                </p>
              </div>
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex flex-col justify-between">
                <span className="text-xs text-emerald-500 text-emerald-400 font-semibold block mb-2">{t.eduBlockHeader3}</span>
                <p className="text-[10px] text-gray-500 leading-normal">
                  {t.eduBlockBody3}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-gray-400 leading-relaxed text-right md:text-justify" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
              {t.eduBlockExpl}
            </p>
          </div>
        );
      }
    }
  };

  return (
    <div id="education_tab" className="grid grid-cols-1 lg:grid-cols-12 gap-6" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
      
      {/* List / Tabs for algos */}
      <div className="lg:col-span-4 space-y-3">
        <div className={`flex items-center gap-2 mb-4 ${lang === 'ar' ? '' : 'flex-row-reverse justify-end'}`}>
          <BookOpen className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-slate-100">{t.eduTitle}</h2>
        </div>
        
        <p className={`text-xs text-slate-400 mb-2 leading-relaxed ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
          {t.eduSubtitle}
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
              className={`w-full p-3.5 rounded-xl border text-sm transition-all duration-300 flex items-center justify-between ${
                lang === 'ar' ? 'text-right flex-row' : 'text-left flex-row-reverse'
              } ${
                selectedAlgoId === algo.id
                  ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/5'
                  : 'bg-slate-950/40 border-slate-850 hover:bg-slate-900/60 hover:border-slate-700 text-slate-400'
              }`}
            >
              <div className="space-y-1">
                <div className="font-bold">{lang === 'ar' ? algo.nameAr : algo.nameEn}</div>
                <div className="text-[11px] text-slate-500 uppercase font-mono tracking-wider">
                  {lang === 'ar' ? algo.nameEn : algo.nameAr}
                </div>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                algo.type === 'modern' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20' :
                algo.type === 'classical' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' :
                'bg-amber-500/15 text-amber-400 border border-amber-500/20'
              }`}>
                {algo.type === 'modern' ? t.eduTypeModern :
                 algo.type === 'classical' ? t.eduTypeClassical : t.eduTypeHash}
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
            className={`flex-1 bg-slate-950/60 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-6 ${lang === 'ar' ? 'text-right' : 'text-left'}`}
          >
            {/* Header info */}
            <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-5 ${lang === 'ar' ? '' : 'md:flex-row-reverse'}`}>
              <div>
                <h3 className={`text-xl font-bold text-slate-100 flex items-center gap-2 ${lang === 'ar' ? '' : 'flex-row-reverse justify-end'}`}>
                  <span>{lang === 'ar' ? selectedAlgo.nameAr : selectedAlgo.nameEn}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1 uppercase font-mono tracking-wide">{lang === 'ar' ? selectedAlgo.nameEn : selectedAlgo.nameAr}</p>
              </div>

              {/* Badges metadata */}
              <div className="flex flex-wrap gap-2">
                <div className={`flex items-center gap-1.5 px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs ${lang === 'ar' ? '' : 'flex-row-reverse'}`}>
                  <span className="text-slate-500">{t.eduSecurityLevelLabel}</span>
                  <span className={`font-semibold flex items-center gap-1 ${
                    selectedAlgo.securityLevelAr.includes('عالي') || selectedAlgo.securityLevelEn.includes('High') ? 'text-emerald-400' :
                    selectedAlgo.securityLevelAr.includes('متوسط') || selectedAlgo.securityLevelEn.includes('Moderate') ? 'text-blue-400' :
                    selectedAlgo.securityLevelAr.includes('أحادي') || selectedAlgo.securityLevelEn.includes('Irreversible') ? 'text-amber-400' : 'text-rose-400'
                  }`}>
                    {(selectedAlgo.securityLevelAr.includes('عالي') || selectedAlgo.securityLevelEn.includes('High')) && <ShieldCheck className="w-3.5 h-3.5 inline" />}
                    {!(selectedAlgo.securityLevelAr.includes('عالي') || selectedAlgo.securityLevelEn.includes('High') || selectedAlgo.securityLevelAr.includes('متوسط') || selectedAlgo.securityLevelEn.includes('Moderate') || selectedAlgo.securityLevelAr.includes('أحادي') || selectedAlgo.securityLevelEn.includes('Digest')) && <ShieldAlert className="w-3.5 h-3.5 inline" />}
                    {lang === 'ar' ? selectedAlgo.securityLevelAr : selectedAlgo.securityLevelEn}
                  </span>
                </div>
                <div className={`px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs flex items-center gap-1.5 ${lang === 'ar' ? '' : 'flex-row-reverse'}`}>
                  <Zap className="w-3.5 h-3.5 text-yellow-400" />
                  <span className="text-slate-500">{t.eduSpeedLabel}</span>
                  <span className="text-slate-300 font-medium">{lang === 'ar' ? selectedAlgo.speedAr : selectedAlgo.speedEn}</span>
                </div>
              </div>
            </div>

            {/* Core Educational Description */}
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className={`text-sm font-bold text-slate-300 flex items-center gap-2 ${lang === 'ar' ? '' : 'flex-row-reverse justify-end'}`}>
                  <FileText className="w-4 h-4 text-emerald-400" />
                  {t.eduHistoryTab}
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed text-justify">
                  {lang === 'ar' ? selectedAlgo.descriptionAr : selectedAlgo.descriptionEn}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className={`text-sm font-bold text-slate-300 flex items-center gap-2 ${lang === 'ar' ? '' : 'flex-row-reverse justify-end'}`}>
                  <Cpu className="w-4 h-4 text-emerald-400" />
                  {t.eduMechanismTab}
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed text-justify">
                  {lang === 'ar' ? selectedAlgo.mechanismAr : selectedAlgo.mechanismEn}
                </p>
              </div>
            </div>

            {/* Live Interactive Sandbox Wrapper */}
            <div className="mt-8 border-t border-slate-850 pt-5 space-y-4">
              <div className={`flex flex-col md:flex-row md:items-center justify-between gap-3 ${lang === 'ar' ? '' : 'md:flex-row-reverse'}`}>
                <div>
                  <h4 className={`text-sm font-bold text-slate-200 flex items-center gap-1.5 ${lang === 'ar' ? '' : 'flex-row-reverse justify-end'}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    {t.eduSandboxTitle}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">{t.eduSandboxSubtitle}</p>
                </div>

                <div className="flex items-center gap-2">
                  {/* Small preset triggers */}
                  <button 
                    onClick={() => setDemoInput('CRYPTO')} 
                    className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-[10px] rounded border border-slate-800 text-slate-400 cursor-pointer"
                  >
                    {lang === 'ar' ? 'كلمة "CRYPTO"' : 'Word "CRYPTO"'}
                  </button>
                  <button 
                    onClick={() => setDemoInput('CYBERPUNK')} 
                    className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-[10px] rounded border border-slate-800 text-slate-400 cursor-pointer"
                  >
                    {lang === 'ar' ? 'كلمة "CYBERPUNK"' : 'Word "CYBERPUNK"'}
                  </button>
                </div>
              </div>

              {/* Sandbox Controls Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 font-semibold">{t.eduInputLabel}</label>
                  <input
                    type="text"
                    value={demoInput}
                    onChange={(e) => setDemoInput(e.target.value.substring(0, 15))}
                    placeholder={t.eduLabelPlaceholder}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-sm text-slate-200 font-mono focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {selectedAlgo.keyRequired && (
                  <div className="space-y-1">
                    <label className="text-xs text-slate-400 font-semibold">{t.eduKeyLabel}</label>
                    <input
                      type="text"
                      value={demoKey}
                      onChange={(e) => setDemoKey(e.target.value.substring(0, 10))}
                      placeholder={lang === 'ar' ? selectedAlgo.keyPlaceholderAr : selectedAlgo.keyPlaceholderEn}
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
