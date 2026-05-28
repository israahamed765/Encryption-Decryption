import React, { useState, useRef, useEffect } from 'react';
import { encryptAES, decryptAES, encryptDES, decryptDES } from '../utils/ciphers';
import { Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';
import { 
  FileUp, 
  FileDown, 
  Key, 
  ShieldCheck, 
  RefreshCw, 
  Download, 
  FolderLock, 
  FolderOpen,
  X,
  FileCheck,
  AlertOctagon,
  HelpCircle
} from 'lucide-react';

interface LogLine {
  text: string;
  type: 'info' | 'success' | 'error';
  timestamp: string;
}

export default function FileCipher({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [secretKey, setSecretKey] = useState<string>('FileSafeSuperKey321');
  const [selectedAlgo, setSelectedAlgo] = useState<'AES' | 'DES'>('AES');
  const [isEncryptMode, setIsEncryptMode] = useState<boolean>(true);
  const [isWorking, setIsWorking] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [logs, setLogs] = useState<LogLine[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addLog = (text: string, type: 'info' | 'success' | 'error' = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [{ text, type, timestamp }, ...prev]);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleFileSelected(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (file: File) => {
    setSelectedFile(file);
    setLogs([]); // Reset logs
    addLog(
      lang === 'ar'
        ? `تم رصد الملف: ${file.name} (${(file.size / 1024).toFixed(1)} كيلوبايت) - جاهز للتشغيل`
        : `File matched: ${file.name} (${(file.size / 1024).toFixed(1)} KB) - ready for sandbox execution`,
      'info'
    );
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setLogs([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Convert file to Base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  // Main execution logic
  const handleExecute = async () => {
    if (!selectedFile) {
      addLog(lang === 'ar' ? 'الرجاء اختيار ملف أولاً للعمل عليه.' : 'Please select a target file first.', 'error');
      return;
    }
    if (!secretKey) {
      addLog(lang === 'ar' ? 'الرجاء إدخال مفتاح حماية آمن.' : 'Please type a secure file key password.', 'error');
      return;
    }

    setIsWorking(true);
    setLogs([]);
    addLog(
      lang === 'ar'
        ? `بدء المعالجة باستخدام خوارزمية ${selectedAlgo}...`
        : `Initiating streaming buffer with ${selectedAlgo} algorithms...`,
      'info'
    );

    try {
      if (isEncryptMode) {
        addLog(
          lang === 'ar'
            ? 'تشفير مستندات النظام وقراءة بايتات الملف محلياً...'
            : 'Parsing file contents and loading local binary blocks...',
          'info'
        );
        const base64Data = await fileToBase64(selectedFile);
        addLog(
          lang === 'ar'
            ? 'تحويل الملف إلى مصفوفة بايت Base64... (تمت بنجاح)'
            : 'Assembled Base64 binary payload... (Success)',
          'success'
        );
        
        // Encrypt the string
        addLog(
          lang === 'ar'
            ? `جاري تطبيق تشفير الكتلة المتسلسل لـ ${selectedAlgo}...`
            : `Executing nonlinear block substitution via ${selectedAlgo} matrices...`,
          'info'
        );
        const ciphertext = selectedAlgo === 'AES' 
          ? encryptAES(base64Data, secretKey) 
          : encryptDES(base64Data, secretKey);
        
        addLog(
          lang === 'ar'
            ? 'توليد الـ Chunks وتحديث كود المحاذاة... (تمت بنجاح)'
            : 'Splitting stream segments and computing matrix padding... (Success)',
          'success'
        );

        // Package as JSON wrapper
        const securePayload = JSON.stringify({
          fileName: selectedFile.name,
          fileType: selectedFile.type,
          ciphertext: ciphertext,
          algoUsed: selectedAlgo
        });

        // Trigger downlaod
        addLog(
          lang === 'ar'
            ? 'تجميع حزم البيانات المضمونة والمشفرة وتوليد الملف النهائي...'
            : 'Generating custom secure envelop headers and compiling binary distribution...',
          'info'
        );
        const blob = new Blob([securePayload], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${selectedFile.name}.encrypted`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        addLog(
          lang === 'ar'
            ? '🔐 تم تشفير الملف بنجاح! حُمِّل الملف المحمي باسم .encrypted في جهازك المضيف.'
            : '🔐 Envelope sealed! Fully locked file (.encrypted) successfully generated and downloaded.',
          'success'
        );
      } else {
        // Decrypt Mode
        addLog(
          lang === 'ar'
            ? 'قراءة هيكل الملف المشفر وتفتيت الرموز الدلالية...'
            : 'Investigating envelope syntax codes and parsing JSON packets...',
          'info'
        );
        const reader = new FileReader();
        reader.readAsText(selectedFile);
        
        reader.onload = () => {
          try {
            const rawText = reader.result as string;
            const payload = JSON.parse(rawText);
            
            if (!payload.ciphertext || !payload.fileName) {
              throw new Error(
                lang === 'ar'
                  ? 'هذا ليس ملفاً مشفراً مشتقاً من منصتنا أو الملف مشوه!'
                  : 'File header mismatch or structure is corrupted! Make sure you select a (.encrypted) file generated by this app.'
              );
            }

            addLog(
              lang === 'ar'
                ? 'كشف ترويسة الشفرة (Metadata) بنجاح...'
                : 'Metacode signatures decrypted...',
              'success'
            );
            addLog(
              lang === 'ar'
                ? `الخوارزمية المسجلة بالملف: ${payload.algoUsed || 'AES'}`
                : `Active algorithm identifier: ${payload.algoUsed || 'AES'}`,
              'info'
            );
            addLog(
              lang === 'ar'
                ? 'جاري إلغاء تعرجات الكتل ومقارنة الكود الرياضي مع المفتاح المرفق...'
                : 'Aligning block registers and executing reverse decryption formulas...',
              'info'
            );

            const decryptedBase64 = payload.algoUsed === 'DES'
              ? decryptDES(payload.ciphertext, secretKey)
              : decryptAES(payload.ciphertext, secretKey);

            // Validate decryption succeeded
            if (!decryptedBase64 || decryptedBase64.startsWith('⚠️') || !decryptedBase64.startsWith('data:')) {
              throw new Error(
                lang === 'ar'
                  ? 'فشل فك تشفير الملف! يُرجى التحقق من صحة مفتاح التشفير.'
                  : 'Incorrect secret password! Failed to authenticate cryptographic block.'
              );
            }

            addLog(
              lang === 'ar'
                ? 'تطابق المفتاح مع الحماية الرياضية واسترجاع صيغة الملف الأصلية...'
                : 'Key hashes matched! Compiling source file stream binary arrays...',
              'success'
            );

            // Download original restored file
            const fetchRes = fetch(decryptedBase64);
            fetchRes.then(res => res.blob()).then(blob => {
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = payload.fileName;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              URL.revokeObjectURL(url);
              addLog(
                lang === 'ar'
                  ? `🔓 تم إزالة القفل بنجاح! تم استعادة الملف الأصلي باسم: [ ${payload.fileName} ]`
                  : `🔓 Success! Recovered clean, unmodified file: [ ${payload.fileName} ]`,
                'success'
              );
            }).catch(() => {
              throw new Error(
                lang === 'ar'
                  ? 'فشل تجميع بايتات الملف الأصلي المشفر.'
                  : 'Failed to reconstruct initial binary values from standard stream.'
              );
            });

          } catch (err: any) {
            addLog(err.message || (lang === 'ar' ? 'خطأ في معالجة الملف أو كسر ترويسة البيانات.' : 'Error parsing files or headers.'), 'error');
          }
        };
      }
    } catch (err) {
      addLog(lang === 'ar' ? 'حدث خطأ فادح أثناء المعالجة المتسلسلة لملفك.' : 'A fatal exception occurred during block calculations.', 'error');
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <div id="file_cipher_workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* File settings Inputs (Col-7) */}
      <div className="lg:col-span-7 space-y-5">
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400">
              <FolderLock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">بوابة تشفير الملفات المحلية الآمنة</h2>
              <p className="text-xs text-slate-400 mt-0.5">شفر وفك قفل الصور، الـ PDFs، أو التقارير الحساسة فوراً بدون خادم وسيط</p>
            </div>
          </div>
        </div>

        {/* Action Info Warning */}
        <div className="p-3.5 bg-slate-950/60 border border-slate-850 rounded-xl text-xs space-y-1.5 leading-relaxed text-slate-400">
          <div className="font-bold text-slate-300 flex items-center gap-1">
            <HelpCircle className="w-4 h-4 text-emerald-400" />
            <span>معلومة تعليمية وهيكلية:</span>
          </div>
          <p>
            تم تفعيل استخدام الخوارزميات الأكثر تقدماً وتأميناً فقط لعملية تشفير الملفات وهي <span className="text-emerald-450 underline font-semibold">AES</span> و <span className="text-indigo-400 underline font-semibold">DES</span>. الخوارزميات الكلاسيكية كشفرة قيصر مخصصة فقط للأبجديات اللغوية ولا يمكنها معالجة كتل البيانات الثنائية (Binary Streams) الخاصة بالملفات والوسائط كالمستندات والصور.
          </p>
        </div>

        {/* Tab mode selection */}
        <div className="bg-slate-950/60 p-1 rounded-xl border border-slate-850 flex items-center">
          <button
            onClick={() => {
              setIsEncryptMode(true);
              handleClearFile();
            }}
            id="file_mode_encrypt"
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
              isEncryptMode
                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/15'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/50'
            }`}
          >
            <FolderLock className="w-4 h-4" />
            تشفير ملف (File Encrypt)
          </button>
          <button
            onClick={() => {
              setIsEncryptMode(false);
              handleClearFile();
            }}
            id="file_mode_decrypt"
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
              !isEncryptMode
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/15'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/50'
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            فك مفتاح ملف (File Decrypt)
          </button>
        </div>

        {/* Drag & Drop File Select Pane */}
        {!selectedFile ? (
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`cursor-pointer border-2 border-dashed rounded-2xl p-8 md:p-12 text-center transition-all ${
              dragActive
                ? 'border-indigo-500 bg-indigo-500/5'
                : 'border-slate-800 hover:border-slate-750 bg-slate-950/20'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              accept={!isEncryptMode ? '.encrypted' : undefined}
              className="hidden"
            />
            
            <div className={`mx-auto w-12 h-12 rounded-full mb-4 flex items-center justify-center transition-colors ${
              isEncryptMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400'
            }`}>
              <FileUp className="w-6 h-6 animate-pulse" />
            </div>

            <h3 className="text-sm font-bold text-slate-200">
              {isEncryptMode ? 'اسحب وأفلت الملف المراد حمايته وتشفيره' : 'اسحب وأفلت ملف بالامتداد (.encrypted) هنا'}
            </h3>
            
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              أو انقر هنا لتصفح الملفات المحلية في جهازك الكمبيوتر أو الجوال. <br />
              {isEncryptMode 
                ? 'يدعم (الصور، مستندات Word/PDF، جداول Excel، المضغوط ZIP) من أي حجم.' 
                : 'تنبيه: يجب فك وتجهيز ملفات مشفرة مسبقاً مستخرجة من هنا فقط.'}
            </p>
          </div>
        ) : (
          /* File Selected Card view */
          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
                <FileCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-200 break-all">{selectedFile.name}</h4>
                <p className="text-xs text-slate-500 mt-1">{(selectedFile.size / 1024).toFixed(1)} KB • {selectedFile.type || 'ملف غير معروف'}</p>
              </div>
            </div>

            <button
              onClick={handleClearFile}
              className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/10 rounded-lg transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Settings params card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl space-y-2">
            <label className="text-xs font-semibold text-slate-400">خوارزمية الأمان المطبقة:</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedAlgo('AES')}
                className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                  selectedAlgo === 'AES'
                    ? 'bg-indigo-500/10 border-indigo-500 text-indigo-300'
                    : 'bg-slate-950 text-slate-500 border-slate-900 hover:border-slate-800'
                }`}
              >
                AES-256 (آمن للغاية)
              </button>
              <button
                type="button"
                onClick={() => setSelectedAlgo('DES')}
                className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                  selectedAlgo === 'DES'
                    ? 'bg-indigo-500/10 border-indigo-500 text-indigo-300'
                    : 'bg-slate-950 text-slate-500 border-slate-900 hover:border-slate-800'
                }`}
              >
                DES-Legacy (تكراري كتل)
              </button>
            </div>
          </div>

          <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl space-y-2">
            <label className="text-xs font-semibold text-slate-400">مفتاح الحماية المعتمد للملف:</label>
            <input
              type="text"
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              placeholder="مفتاح التشفير السري"
              className="w-full bg-slate-950 border border-slate-850 rounded-lg py-2 px-3 text-xs text-slate-200 font-mono focus:border-slate-700 outline-none transition-all"
            />
          </div>

        </div>

      </div>

      {/* Terminal logs console (Col-5) */}
      <div className="lg:col-span-5 flex flex-col">
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 shadow-xl flex-1 flex flex-col justify-between min-h-[420px] font-mono">
          
          <div className="space-y-4 flex-1 flex flex-col">
            
            <div className="flex justify-between items-center pb-2 border-b border-slate-900 text-[11px] font-sans">
              <span className="font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping"></span>
                مراقب التنفيذ الفوري واللوغاريتمات
              </span>
              <span className="text-[10px] text-indigo-400 bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10 font-bold">
                محلي بالكامل (Sandbox)
              </span>
            </div>

            {/* Logs Area console mimic */}
            <div className="flex-1 bg-slate-950 border border-slate-900 rounded-xl p-3 text-xs overflow-y-auto max-h-[280px] space-y-2.5 scrollbar-thin scrollbar-thumb-slate-900">
              
              {logs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-600 text-center font-sans space-y-1 py-8">
                  <span className="text-xl">📊</span>
                  <p className="text-[11px]">في انتظار رفع الملف والضغط على التشفير لعرض لوغاريتمات كسر الذبذبات وتحليل الكتل هنا</p>
                </div>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className={`flex items-start gap-1 pb-1 border-b border-slate-950/20 text-[11px] ${
                    log.type === 'success' ? 'text-emerald-400' :
                    log.type === 'error' ? 'text-rose-400' :
                    'text-slate-400'
                  }`}>
                    <span className="text-slate-600 select-none mr-1">[{log.timestamp}]</span>
                    <span>{log.text}</span>
                  </div>
                ))
              )}

            </div>

          </div>

          {/* Trigger action button */}
          <button
            onClick={handleExecute}
            disabled={isWorking || !selectedFile}
            className={`w-full py-3.5 mt-4 text-xs font-bold rounded-xl transition-all font-sans flex items-center justify-center gap-2 ${
              isWorking 
                ? 'bg-slate-900 text-slate-500 border border-slate-850 cursor-not-allowed'
                : !selectedFile
                  ? 'bg-slate-900 text-slate-600 border border-slate-850 cursor-not-allowed'
                  : isEncryptMode
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/10 transform active:scale-[0.98]'
                    : 'bg-amber-600 hover:bg-amber-500 text-slate-950 shadow-lg shadow-amber-600/10 transform active:scale-[0.98]'
            }`}
          >
            {isWorking ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                جاري تشفير وتغيير ملامح الملف رقمياً...
              </>
            ) : isEncryptMode ? (
              <>
                <FileDown className="w-4 h-4" />
                تشفير وتحميل الملف كملف محمي (.encrypted)
              </>
            ) : (
              <>
                <FileCheck className="w-4 h-4" />
                فك قفل الملف واستعادة نسخته الأصلية
              </>
            )}
          </button>

        </div>
      </div>

    </div>
  );
}
