import { useState, useEffect } from 'react';
import { 
  ALGORITHMS, 
  encryptAES, 
  decryptAES, 
  encryptDES, 
  decryptDES, 
  encryptCaesar, 
  decryptCaesar, 
  encryptVigenere, 
  decryptVigenere, 
  computeHashSHA256, 
  computeHashMD5 
} from '../utils/ciphers';
import { AlgorithmId, Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, 
  Unlock, 
  Copy, 
  Check, 
  Trash2, 
  Share2, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  Info,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle
} from 'lucide-react';

export default function TextCipher({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const [inputText, setInputText] = useState<string>('');
  const [secretKey, setSecretKey] = useState<string>('SafeKeySecure123');
  const [selectedAlgoId, setSelectedAlgoId] = useState<AlgorithmId>('aes');
  const [isEncryptMode, setIsEncryptMode] = useState<boolean>(true);
  const [showKey, setShowKey] = useState<boolean>(false);
  const [outputText, setOutputText] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [scrambleProgress, setScrambleProgress] = useState<string>('');

  const selectedAlgo = ALGORITHMS.find(a => a.id === selectedAlgoId) || ALGORITHMS[0];

  // Auto-switch key rules or default keys when algorithm changes
  const handleAlgoChange = (id: AlgorithmId) => {
    setSelectedAlgoId(id);
    const algo = ALGORITHMS.find(a => a.id === id);
    if (algo) {
      setSecretKey(algo.defaultKey);
    }
  };

  // Beautiful glitch/scramble animation during crypto operation
  const triggerScrambleAnimation = (finalResult: string) => {
    if (!finalResult) {
      setOutputText('');
      return;
    }
    
    setIsProcessing(true);
    let iteration = 0;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+';
    
    const interval = setInterval(() => {
      setScrambleProgress(
        finalResult
          .split('')
          .map((char, index) => {
            if (index < iteration) {
              return finalResult[index];
            }
            if (char === ' ' || char === '\n') return char;
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('')
      );
      
      iteration += Math.ceil(finalResult.length / 10) || 1;
      if (iteration >= finalResult.length + 1) {
        clearInterval(interval);
        setOutputText(finalResult);
        setIsProcessing(false);
      }
    }, 45);
  };

  // Trigger cryptographic processing
  const handleProcess = () => {
    if (!inputText) {
      setOutputText('');
      setScrambleProgress('');
      return;
    }

    let result = '';

    if (isEncryptMode) {
      switch (selectedAlgoId) {
        case 'aes':
          result = encryptAES(inputText, secretKey);
          break;
        case 'des':
          result = encryptDES(inputText, secretKey);
          break;
        case 'caesar':
          result = encryptCaesar(inputText, secretKey);
          break;
        case 'vigenere':
          result = encryptVigenere(inputText, secretKey);
          break;
        case 'sha256':
          result = computeHashSHA256(inputText);
          break;
        case 'md5':
          result = computeHashMD5(inputText);
          break;
        default:
          result = inputText;
      }
    } else {
      // Decrypt Mode
      switch (selectedAlgoId) {
        case 'aes':
          result = decryptAES(inputText, secretKey);
          break;
        case 'des':
          result = decryptDES(inputText, secretKey);
          break;
        case 'caesar':
          result = decryptCaesar(inputText, secretKey);
          break;
        case 'vigenere':
          result = decryptVigenere(inputText, secretKey);
          break;
        case 'sha256':
        case 'md5':
          result = lang === 'ar' 
            ? '⚠️ تنبيه تعليمي: قمت بالتحويل إلى فك التشفير، ولكن خوارزميات الهاش هي خوارزميات أحادية الاتجاه (One-way) ويستحيل رياضياً فك تشفيرها!'
            : '⚠️ Educational warning: Hash functions are unidirectional (One-way) operations and remain mathematically impossible to decrypt/reverse-engineer!';
          break;
        default:
          result = inputText;
      }
    }

    triggerScrambleAnimation(result);
  };

  // Re-run whenever relevant input changes for responsive sandbox feeling
  useEffect(() => {
    handleProcess();
  }, [inputText, secretKey, selectedAlgoId, isEncryptMode, lang]);

  const handleCopy = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback
    }
  };

  const handleClear = () => {
    setInputText('');
    setOutputText('');
    setScrambleProgress('');
  };

  const handleShare = () => {
    if (!outputText) return;
    if (navigator.share) {
      navigator.share({
        title: lang === 'ar' ? 'نص مشفر مرسل من خوارزمية التشفير' : 'Encrypted text payload',
        text: outputText,
      }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  return (
    <div id="text_cipher_workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Settings Panel & Inputs (Col-7) */}
      <div className="lg:col-span-7 space-y-5">
        
        {/* Module Title */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">{t.textTitle}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{t.textSubtitle}</p>
            </div>
          </div>
        </div>

        {/* Tab Selector: Encrypt / Decrypt */}
        <div className="bg-slate-950/60 p-1 rounded-xl border border-slate-850 flex items-center">
          <button
            onClick={() => setIsEncryptMode(true)}
            id="btn_mode_encrypt"
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
              isEncryptMode
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/50'
            }`}
          >
            <Lock className="w-4 h-4" />
            {t.modeEncrypt}
          </button>
          <button
            onClick={() => setIsEncryptMode(false)}
            id="btn_mode_decrypt"
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
              !isEncryptMode
                ? 'bg-blue-500/10 text-blue-400 border border-blue-500/15'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/50'
            }`}
          >
            <Unlock className="w-4 h-4" />
            {t.modeDecrypt}
          </button>
        </div>

        {/* Algorithm Grid Selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 tracking-wider flex items-center gap-1">
            {t.algoSelectLabel}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ALGORITHMS.map((algo) => {
              const name = lang === 'ar' ? algo.nameAr : algo.nameEn;
              const nameParts = name.split(' ');
              const heading = nameParts[0] + ' ' + (nameParts[1] || '');
              const subhead = nameParts.slice(2).join(' ') || algo.id.toUpperCase();
              
              return (
                <button
                  key={algo.id}
                  onClick={() => handleAlgoChange(algo.id)}
                  id={`algo_select_${algo.id}`}
                  className={`p-3 rounded-xl border transition-all duration-200 flex flex-col justify-between h-[85px] relative overflow-hidden group ${lang === 'ar' ? 'text-right' : 'text-left'} ${
                    selectedAlgoId === algo.id
                      ? isEncryptMode 
                        ? 'bg-emerald-500/5 border-emerald-500 text-emerald-300 shadow-sm shadow-emerald-500/5'
                        : 'bg-blue-500/5 border-blue-500 text-blue-300 shadow-sm shadow-blue-500/5'
                      : 'bg-slate-950/40 border-slate-850 hover:bg-slate-900/40 hover:border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="z-10 w-full overflow-hidden">
                    <span className="text-xs font-bold block truncate">{heading}</span>
                    <span className="text-[10px] text-slate-500 font-mono block mt-1 truncate">{subhead}</span>
                  </div>
                  
                  <span className={`text-[9px] px-1.5 py-0.5 rounded border self-start z-10 ${
                    algo.type === 'modern' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                    algo.type === 'classical' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {algo.type === 'modern' ? t.algoTypeModern : algo.type === 'classical' ? t.algoTypeClassical : t.algoTypeHash}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Text Area */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs">
            <label className="font-semibold text-slate-300">
              {isEncryptMode ? t.inputTextLabelEncrypt : t.inputTextLabelDecrypt}
            </label>
            <span className="text-slate-500">{inputText.length} {t.charCount}</span>
          </div>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            id="cipher_input_textarea"
            rows={5}
            placeholder={
              isEncryptMode
                ? t.inputTextPlaceholderEncrypt
                : t.inputTextPlaceholderDecrypt
            }
            className={`w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 focus:border-slate-700 focus:ring-1 focus:ring-slate-700 outline-none transition-all duration-300 resize-none font-mono ${lang === 'ar' ? 'text-right' : 'text-left'}`}
          />
        </div>

        {/* Secret Key Input (Only if required by algo) */}
        {selectedAlgo.keyRequired && (
          <div className="p-4 bg-slate-950/50 border border-slate-850/60 rounded-xl space-y-2 mt-2">
            <div className={`flex justify-between items-center flex-wrap gap-2 ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 flex-wrap">
                <span>{t.secretKeyLabel}</span>
                <span className="text-[10px] text-gray-500">{t.secretKeyPlaceholderInfo}</span>
              </label>
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 transition-colors"
              >
                {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showKey ? t.hideKey : t.showKey}
              </button>
            </div>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                id="secret_key_input"
                placeholder={lang === 'ar' ? selectedAlgo.keyPlaceholderAr : selectedAlgo.keyPlaceholderEn}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-sm text-slate-200 font-mono focus:border-slate-700 outline-none transition-all"
              />
            </div>
            
            {/* Context-aware key instructions */}
            <p className="text-[11px] text-slate-500 leading-normal">
              {t.keyNote}
            </p>
          </div>
        )}

      </div>

      {/* Output Console Section (Col-5) */}
      <div className="lg:col-span-5 flex flex-col">
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl flex-1 flex flex-col justify-between min-h-[400px]">
          
          <div className="space-y-4 flex-1">
            <div className="flex justify-between items-center pb-2 border-b border-slate-900">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isEncryptMode ? 'bg-emerald-500' : 'bg-blue-500'}`}></span>
                {t.outputConsoleTitle}
              </span>
              
              {/* Clear action */}
              {inputText && (
                <button
                  onClick={handleClear}
                  className="p-1 px-2.5 text-[10px] text-slate-500 hover:text-rose-400 bg-slate-900 hover:bg-rose-500/5 rounded border border-slate-850/80 transition-all flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  {t.clearAll}
                </button>
              )}
            </div>

            {/* Algorithm Info Block */}
            <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
              selectedAlgo.type === 'hash' ? 'bg-amber-500/5 border-amber-500/10 text-amber-300' :
              (lang === 'ar' ? selectedAlgo.securityLevelAr : selectedAlgo.securityLevelEn).includes('عالي') || (lang === 'ar' ? selectedAlgo.securityLevelAr : selectedAlgo.securityLevelEn).includes('High') ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-300' :
              'bg-blue-500/5 border-blue-500/10 text-blue-300'
            }`}>
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <Info className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{t.learnSecurityTitle}</span>
              </div>
              <p className="text-[11px] text-slate-400 text-justify">
                {lang === 'ar' ? 'تستخدم حالياً' : 'Currently applying'}{' '}
                <span className="font-bold underline">{lang === 'ar' ? selectedAlgo.nameAr : selectedAlgo.nameEn}</span>.
                {selectedAlgo.type === 'hash' 
                  ? (lang === 'ar' 
                      ? ' يرجى الحذر من أن ناتج التجزئة نهائي ولا يمكن سحبه عكسياً، وتغيير حرف واحد يبدد البصمة كلياً.'
                      : ' Notice that hash digests are absolutely irreversible. Adjusting even a tiny symbol will completely scramble the signature.')
                  : (lang === 'ar'
                      ? ` مستوى الأمان المسجل لهذه الخوارزمية يعتبر ${selectedAlgo.securityLevelAr}. تأكد دائماً من استخدام مفاتيح آمنة.`
                      : ` The rated security metrics for this standard are ${selectedAlgo.securityLevelEn}. Secure your secret key carefully.`)}
              </p>
            </div>

            {/* Live Scrambled Encryption / Decryption Box */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-500 uppercase font-bold">{t.outputLabel}</label>
              <div className="relative min-h-[160px] bg-slate-950 border border-slate-850 rounded-xl p-4 font-mono text-sm leading-relaxed text-slate-300 select-all overflow-y-auto break-all scrollbar-thin scrollbar-thumb-slate-850 max-h-[250px]">
                
                {/* Fallback info when empty */}
                {!inputText && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                    <span className="text-2xl mb-1.5 opacity-40">⚙️</span>
                    <span className="text-xs text-slate-600 font-sans font-semibold">{t.outputPlaceholder}</span>
                  </div>
                )}

                {/* Show scramble simulation during calculation */}
                {inputText && isProcessing && (
                  <span className="text-emerald-400 font-semibold">{scrambleProgress}</span>
                )}

                {/* Show final output once calculated */}
                {inputText && !isProcessing && (
                  <span className={copied ? 'text-emerald-400' : ''}>{outputText}</span>
                )}
                
              </div>
            </div>

            {/* Specific Warning for hash algorithms in dec mode */}
            {!isEncryptMode && selectedAlgo.type === 'hash' && (
              <div className="p-3 bg-rose-500/5 border border-rose-500/15 text-rose-300 text-xs rounded-xl flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold block">{t.hashWarningTitle}</span>
                  <span className="text-[11px] text-slate-400 leading-normal block">
                    {t.hashWarningText}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          {outputText && !isProcessing && (
            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-900">
              <button
                onClick={handleCopy}
                id="btn_copy_output"
                className="py-2 px-4 bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
                {copied ? t.copiedSuccess : t.copyResult}
              </button>
              <button
                onClick={handleShare}
                id="btn_share_output"
                className="py-2 px-4 bg-slate-900 border border-slate-850 hover:border-slate-700 text-slate-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-slate-400" />
                {t.shareCode}
              </button>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
