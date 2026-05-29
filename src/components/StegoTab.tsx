import React, { useState, useRef } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';
import { motion } from 'motion/react';
import { 
  FileImage, 
  Download, 
  Search, 
  Sparkles, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import CryptoJS from 'crypto-js';

export default function StegoTab({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [secretText, setSecretText] = useState<string>('');
  const [stegoKey, setStegoKey] = useState<string>('StegoShieldPass!');
  const [isHideMode, setIsHideMode] = useState<boolean>(true);
  const [showKey, setShowKey] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  
  // Results
  const [encodedImageSrc, setEncodedImageSrc] = useState<string>('');
  const [extractedPayload, setExtractedPayload] = useState<string>('');
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [errorText, setErrorText] = useState<string>('');
  const [dragActive, setDragActive] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Helper to add terminal styled logs
  const addLog = (msg: string) => {
    setTerminalLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  // Drag and drop handlers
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
      if (file.type.match('image.*')) {
        handleImageSelect(file);
      } else {
        setErrorText(lang === 'ar' ? 'يرجى تحميل ملف صورة صالح (PNG).' : 'Please upload a valid image file (PNG).');
      }
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleImageSelect(e.target.files[0]);
    }
  };

  const handleImageSelect = (file: File) => {
    setImageFile(file);
    setErrorText('');
    setEncodedImageSrc('');
    setExtractedPayload('');
    
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImagePreview(event.target.result as string);
        setTerminalLogs([]);
        addLog(lang === 'ar' ? `تم استيراد الصورة بنجاح: ${file.name}` : `Imported image successfully: ${file.name}`);
        addLog(lang === 'ar' ? `الأبعاد ونظام الألوان: RGB channels standard` : `Dimensions and color scheme: RGB channels standard`);
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerBrowse = () => {
    fileInputRef.current?.click();
  };

  // Classic LSB Steganography core routines
  const executeStegoHide = () => {
    if (!imageFile || !imagePreview) {
      setErrorText(t.stegoNoImgErr);
      return;
    }
    if (!secretText) {
      setErrorText(t.stegoNoTextErr);
      return;
    }

    setIsProcessing(true);
    setTerminalLogs([]);
    addLog(lang === 'ar' ? 'بدء إعداد مصفوفة البيانات الرديفة...' : 'Initializing underlying payload matrices...');

    // 1. Encrypt secret payload first if a password key is present to guarantee ultimate security
    let payloadToHide = secretText;
    if (stegoKey) {
      addLog(lang === 'ar' ? `تشغيل التشفير المسبق AES-256 لحماية النطاق...` : `Running AES-256 pre-encryption to protect scope...`);
      payloadToHide = `SECURE_STEG:${CryptoJS.AES.encrypt(secretText, stegoKey).toString()}`;
    } else {
      payloadToHide = `PLAIN_STEG:${secretText}`;
    }

    // Add Null EOF Sentinel so reader knows exactly where payload terminates
    payloadToHide += '\0';
    
    addLog(lang === 'ar' ? `تحويل النص إلى تدفق بتّات ثنائي (Binary Bitstream)...` : `Converting character string to binary bitstream...`);
    
    // Convert string to binary array of bits
    const bits: number[] = [];
    for (let i = 0; i < payloadToHide.length; i++) {
      const code = payloadToHide.charCodeAt(i);
      for (let bit = 7; bit >= 0; bit--) {
        bits.push((code >> bit) & 1);
      }
    }

    addLog(lang === 'ar' ? `إجمالي البتات المراد حشوها: ${bits.length} بت` : `Total bits to conceal: ${bits.length} bits`);

    // Create an Image node to load onto canvas safely
    const img = new Image();
    img.src = imagePreview;
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Match canvas dimensions to actual image scale
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const maxBits = img.width * img.height * 3; // LSB on RGB of each pixel
      if (bits.length > maxBits) {
        setErrorText(
          lang === 'ar' 
            ? 'حجم الرسالة كبير جداً بالنسبة لأبعاد هذه الصورة الطفيفة!' 
            : 'Payload is too massive for this specific image dimension!'
        );
        setIsProcessing(false);
        return;
      }

      addLog(lang === 'ar' ? `الوصول لقنوات الـ RGB لـ ${img.width}x${img.height} بكسل...` : `Scanning RGB buffers of ${img.width}x${img.height} pixels...`);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      addLog(lang === 'ar' ? `تعديل البتات الدنيا (LSB Modulation)...` : `Modulating low-order vector indices (LSB Insertion)...`);
      let bitIdx = 0;
      
      // We only touch R, G, B channels of each pixel (skipping Alpha channels which is standard for PNG stego)
      for (let i = 0; i < data.length && bitIdx < bits.length; i++) {
        if ((i + 1) % 4 === 0) continue; // Skip Alpha
        
        // Zero out the lowest bit, then replacement with our message bit
        data[i] = (data[i] & 0xFE) | bits[bitIdx];
        bitIdx++;
      }

      // Write updated pixels back to Canvas
      ctx.putImageData(imgData, 0, 0);
      
      // Convert canvas to PNG (JPEG compression alters values and violates stego integrity)
      const encodedUrl = canvas.toDataURL('image/png');
      setEncodedImageSrc(encodedUrl);
      
      addLog(lang === 'ar' ? `تم تفريغ المصفوفة وحفظ الصورة كـ PNG لعدم فقد البتات.` : `PNG losslessly encoded and exported from stack.`);
      addLog(lang === 'ar' ? `رأس الحزمة جاهز بنجاح!` : `Vector packet successfully generated!`);
      
      setIsProcessing(false);
    };
  };

  const executeStegoReveal = () => {
    if (!imageFile || !imagePreview) {
      setErrorText(t.stegoNoImgErr);
      return;
    }

    setIsProcessing(true);
    setTerminalLogs([]);
    addLog(lang === 'ar' ? 'بدء فحص قنوات الصورة المرسلة...' : 'Starting frame telemetry inspection...');

    const img = new Image();
    img.src = imagePreview;
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      addLog(lang === 'ar' ? `استخراج قوالب الألوان لـ ${img.width}x${img.height} بكسل...` : `Extracting color matrices for ${img.width}x${img.height} pixels...`);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      addLog(lang === 'ar' ? `تجميع قنوات البتات المتتالية واكتشاف البذرة...` : `Reconstructing serial bit array and spotting seed...`);
      
      const bits: number[] = [];
      for (let i = 0; i < data.length; i++) {
        if ((i + 1) % 4 === 0) continue; // Skip Alpha
        bits.push(data[i] & 1);
      }

      // Group bits to 8-bit characters
      let binaryString = '';
      let currentByte = 0;
      let charsFound: string[] = [];

      for (let i = 0; i < bits.length; i++) {
        const bitOffset = i % 8;
        if (bitOffset === 0 && i > 0) {
          const char = String.fromCharCode(currentByte);
          if (char === '\0') {
            addLog(lang === 'ar' ? `تم الوصول للبت الختامي النهائي (NULL Segment).` : `Sentinel NULL found, closing streams.`);
            break;
          }
          charsFound.push(char);
          currentByte = 0;
        }
        currentByte = (currentByte << 1) | bits[i];
      }

      const recoveredMessage = charsFound.join('');
      addLog(lang === 'ar' ? `تحليل البنية المستعادة ونسب الكلمات...` : `Decoupling recovered boundaries...`);

      if (recoveredMessage.startsWith('SECURE_STEG:')) {
        const ciphertext = recoveredMessage.substring(12);
        addLog(lang === 'ar' ? `تم اكتشاف غشاء تشفيري AES. جاري فكه بمفاتيحك...` : `AES cryptography envelope discovered. Attempting reveal with credentials...`);
        try {
          const bytes = CryptoJS.AES.decrypt(ciphertext, stegoKey);
          const originalText = bytes.toString(CryptoJS.enc.Utf8);
          if (!originalText) {
            throw new Error('Wrong Key');
          }
          setExtractedPayload(originalText);
          addLog(lang === 'ar' ? `تم التحرير وكشف الكنز بنجاح!` : `Payload extracted and decompiled successfully!`);
        } catch {
          setErrorText(t.stegoRevealErr);
          addLog(lang === 'ar' ? `فشل فك الرموز! تحقق من كلمة التشفير المعتمدة.` : `Inspection halted due to unauthorized decryption key.`);
        }
      } else if (recoveredMessage.startsWith('PLAIN_STEG:')) {
        const originalText = recoveredMessage.substring(11);
        setExtractedPayload(originalText);
        addLog(lang === 'ar' ? `تم الكشف عن نص صريح بدون تعتيم قسري.` : `Unconcealed text segment parsed safely.`);
      } else {
        setErrorText(t.stegoRevealErr);
        addLog(lang === 'ar' ? `لم يتم العثور على أي معلومات مشفرة بالكامل في الصورة.` : `Pixel evaluation yielded baseline zeros (no hidden metadata).`);
      }

      setIsProcessing(false);
    };
  };

  return (
    <div id="stego_workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
      
      {/* Settings Grid Panel */}
      <div className="lg:col-span-7 space-y-5">
        
        {/* Toggle Workspace Action Mode */}
        <div className="flex bg-slate-900 border border-slate-800 rounded-2xl p-1.5 gap-2">
          <button
            onClick={() => {
              setIsHideMode(true);
              setErrorText('');
            }}
            id="stego_btn_hidemode"
            className={`flex-1 py-3 text-xs font-bold transition-all duration-300 rounded-xl flex items-center justify-center gap-2 cursor-pointer ${
              isHideMode 
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.stegoModeHide}</span>
          </button>
          <button
            onClick={() => {
              setIsHideMode(false);
              setErrorText('');
            }}
            id="stego_btn_revealmode"
            className={`flex-1 py-3 text-xs font-bold transition-all duration-300 rounded-xl flex items-center justify-center gap-2 cursor-pointer ${
              !isHideMode 
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>{t.stegoModeReveal}</span>
          </button>
        </div>

        {/* Content Block */}
        <div className="bg-slate-950/60 border border-slate-850 rounded-2xl p-6 space-y-5 shadow-lg">
          <div>
            <h2 className={`text-base font-bold text-slate-100 flex items-center gap-2 ${lang === 'ar' ? '' : 'flex-row-reverse justify-end'}`}>
              <FileImage className="w-5 h-5 text-emerald-400" />
              <span>{t.stegoTitle}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              {t.stegoSubtitle}
            </p>
          </div>

          {/* Interactive Drag & Drop Area */}
          <div className="space-y-2">
            <label className="text-xs text-slate-400 font-semibold">{t.stegoImageSelect}</label>
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={triggerBrowse}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                dragActive 
                  ? 'border-emerald-500 bg-emerald-500/5' 
                  : imageFile 
                    ? 'border-emerald-500/30 bg-slate-910 bg-slate-900/30' 
                    : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
              }`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={onFileInputChange} 
                accept="image/*.png"
                className="hidden" 
              />
              {imagePreview ? (
                <div className="space-y-3">
                  <div className="mx-auto w-32 h-32 rounded-lg border border-slate-800 overflow-hidden bg-slate-950 flex items-center justify-center relative group">
                    <img src={imagePreview} className="object-contain w-full h-full max-h-32" alt="Selected Preview" />
                    <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all text-[11px] text-slate-300 font-bold">
                      {lang === 'ar' ? 'تبديل الصورة' : 'Change Image'}
                    </div>
                  </div>
                  <div className="text-xs text-emerald-400 font-bold">{imageFile?.name} <span className="text-slate-500 font-normal">({Math.ceil((imageFile?.size || 0) / 1024)} KB)</span></div>
                </div>
              ) : (
                <div className="space-y-3 py-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center mx-auto text-slate-400">
                    <FileImage className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-300 font-boldHeading">{t.stegoImgDrag}</p>
                    <p className="text-[10px] text-slate-500">{t.stegoImgBrowse}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dual Layer Passphrase Key */}
          <div className="space-y-1.5">
            <div className={`flex items-center justify-between ${lang === 'ar' ? '' : 'flex-row-reverse'}`}>
              <label className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                <span>🔑 {t.stegoPromptKey}</span>
              </label>
              <button 
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="text-[10px] text-emerald-400 font-bold hover:underline cursor-pointer"
              >
                {showKey ? t.hideKey : t.showKey}
              </button>
            </div>
            <input
              type={showKey ? "text" : "password"}
              value={stegoKey}
              onChange={(e) => setStegoKey(e.target.value)}
              placeholder="اكتب كلمة سر آمنة لحشوها معاً..."
              className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3.5 text-xs text-slate-200 font-mono focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Mode conditional input streams */}
          {isHideMode ? (
            <div className="space-y-1.5">
              <div className={`flex justify-between items-center text-xs text-slate-400 font-semibold ${lang === 'ar' ? '' : 'flex-row-reverse'}`}>
                <label>{t.stegoSecretText}</label>
                <span className="text-[10px] font-mono text-slate-500">{secretText.length} {t.charCount}</span>
              </div>
              <textarea
                value={secretText}
                onChange={(e) => {
                  setSecretText(e.target.value.slice(0, 1500));
                  setErrorText('');
                }}
                maxLength={1500}
                placeholder="اكتب هنا الرسالة التي تود إخفاءها ودمجها بعمق بداخل الصورة..."
                rows={4}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3.5 text-xs text-slate-200 font-sans focus:border-emerald-500 focus:outline-none placeholder:text-slate-600 leading-relaxed resize-none"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold block">{lang === 'ar' ? 'الرسالة المستخلصة المحررة:' : 'Extracted Converted Secret payload:'}</label>
              <div className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3.5 min-h-[100px] text-xs text-emerald-400 font-mono select-all leading-relaxed whitespace-pre-wrap break-all relative">
                {extractedPayload ? (
                  extractedPayload
                ) : (
                  <span className="text-slate-600 max-w-md block">{t.stegoPayloadPlaceholder}</span>
                )}
              </div>
            </div>
          )}

          {/* Feedback & Actions */}
          {errorText && (
            <div className={`p-3 bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-400 rounded-xl flex items-center gap-2 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
              <span>{errorText}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              onClick={isHideMode ? executeStegoHide : executeStegoReveal}
              disabled={isProcessing}
              id="stego_btn_action"
              className={`w-full py-3.5 rounded-xl text-xs font-bold transition-all shadow-lg text-slate-950 cursor-pointer ${
                isProcessing
                  ? 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-400 hover:bg-emerald-300 font-boldHeading flex items-center justify-center gap-2 shadow-emerald-500/15'
              }`}
            >
              {isProcessing && <RefreshCw className="w-4 h-4 animate-spin text-emerald-500" />}
              <span>{isProcessing ? t.stegoHidingProgress : isHideMode ? t.stegoHideAction : t.stegoRevealAction}</span>
            </button>
          </div>

        </div>

      </div>

      {/* Forensics analysis panel */}
      <div className="lg:col-span-5 space-y-5 flex flex-col justify-between">
        
        {/* Lossless PNG generator download card */}
        <div className="bg-slate-950/60 border border-slate-850 rounded-2xl p-5 shadow-lg flex-1 flex flex-col justify-between space-y-4">
          <div>
            <div className={`flex items-center gap-2 mb-3 ${lang === 'ar' ? '' : 'flex-row-reverse'}`}>
              <Download className="w-4.5 h-4.5 text-emerald-400" />
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide font-mono">{lang === 'ar' ? 'تجهيز التحميل الآمن' : 'Secure Carrier Payload Output'}</h3>
            </div>
            
            <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
              {lang === 'ar' 
                ? 'عند الإخفاء، يتم إنتاج صورة PNG مطابقة تماماً للصورة الحاملة بالكامل وتتميز بالمقاومة من الكشف بالبصر المجرد.'
                : 'Stego images are generated lossless. Modulated byte signatures remain immutable unless the carrier is compressed or reformatted.'}
            </p>

            {encodedImageSrc && isHideMode ? (
              <div className="space-y-3 p-3.5 bg-emerald-500/5 rounded-xl border border-emerald-500/15 text-center">
                <span className="text-[11px] text-emerald-300 font-bold block">✓ {t.stegoSuccessHide}</span>
                <div className="mx-auto w-32 h-32 rounded-lg overflow-hidden border border-emerald-500/20 max-w-full bg-slate-900/60 p-1">
                  <img src={encodedImageSrc} className="object-contain w-full h-full" alt="Encoded Result Output" />
                </div>
                <a
                  href={encodedImageSrc}
                  download={`stego_carrier_secured_${Date.now()}.png`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg shadow-lg transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.stegoDownloadBtn}</span>
                </a>
              </div>
            ) : (
              <div className="p-8 border border-dashed border-slate-850 rounded-xl text-center text-slate-600 text-xs flex flex-col items-center justify-center space-y-2">
                <FileImage className="w-8 h-8 opacity-40 text-slate-600" />
                <span>{lang === 'ar' ? 'لا يوجد ملف مدمج حالي للتصدير' : 'Awaiting Stego injection sequence...'}</span>
              </div>
            )}
          </div>

          {/* Small Sandbox Educational Footer */}
          <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl space-y-1.5 flex items-start gap-2 text-[10px] text-slate-500 leading-relaxed">
            <HelpCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <p>
              <strong>{lang === 'ar' ? 'كيف تعمل تكنولوجيا الـ LSB؟' : 'How does LSB work?'}</strong> {lang === 'ar' 
                ? 'نقوم بأخذ بايتات الرسالة وتوزيع بتاتها الـ 8 بالتفصيل على البتات الأقل وزناً (أقل أهمية) للألوان الأساسية للأبكسلات. بما أنها تمثل تغير بدرجة واحدة من أصل 256 مستوى، لن تلحظ العين البشرية ولا الشاشات أي بهتان أو لمعان أو فرق!'
                : 'Least Significant Bit (LSB) hides payloads inside the rightmost bit of binary colors. A offset of 1/256 is fully invisible to standard eyes and screens.'}
            </p>
          </div>
        </div>

        {/* Real-time Telemetry console log */}
        <div className="bg-slate-950/80 border border-slate-900 rounded-2xl p-4 h-44 flex flex-col justify-between font-mono shadow-inner">
          <div className="flex items-center justify-between text-[10px] text-slate-500 border-b border-slate-900 pb-2 mb-2">
            <span>TERMINAL CONSOLE // LSB VECTOR_LOGS_ACTIVE</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-md animate-pulse"></span>
          </div>
          
          <div className="flex-1 overflow-y-auto text-[10px] space-y-1.5 text-slate-400 scrollbar-thin leading-normal select-text">
            {terminalLogs.length > 0 ? (
              terminalLogs.map((log, idx) => (
                <div key={idx} className="transition-all duration-300">{log}</div>
              ))
            ) : (
              <div className="text-slate-600">{lang === 'ar' ? '> محاورة مجهرية المعالجة الحية لعمليات البكسل مجهزة لبدء الحقن...' : '> Live micro-pixel tracing debugger ready for encoding operations...'}</div>
            )}
          </div>
        </div>

      </div>

      {/* Hidden layout canvas element for stego data extraction */}
      <canvas ref={canvasRef} className="hidden" />

    </div>
  );
}
