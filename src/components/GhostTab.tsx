import React, { useState, useEffect, useRef } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  Mic, 
  Square, 
  Trash2, 
  Play, 
  Pause, 
  Upload, 
  Lock, 
  Globe, 
  Clock, 
  Share2, 
  Sliders, 
  AlertTriangle,
  Flame,
  Bomb,
  Copy,
  Check,
  MapPin,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import CryptoJS from 'crypto-js';

export function GhostTab({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];

  // Active micro-sub-workspace: 'audio' | 'link' | 'decoy' | 'lock'
  const [activeZone, setActiveZone] = useState<'audio' | 'link' | 'decoy' | 'lock'>('audio');

  // Common UI indicators
  const [globalError, setGlobalError] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // 1. Audio Crypt State
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string>('');
  const [recordedAudioBase64, setRecordedAudioBase64] = useState<string>('');
  const [audioKey, setAudioKey] = useState<string>('AudioSecureLock99!');
  
  // Decrypting files
  const [uploadedAudioFile, setUploadedAudioFile] = useState<File | null>(null);
  const [uploadedEncryptedBase64, setUploadedEncryptedBase64] = useState<string>('');
  const [decryptedAudioUrl, setDecryptedAudioUrl] = useState<string>('');
  
  // Audio Player states
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  // 2. Self-Destruct State (Drop Generator)
  const [dropMessage, setDropMessage] = useState<string>('');
  const [dropKey, setDropKey] = useState<string>('');
  const [generatedDropUrl, setGeneratedDropUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // 3. Decoy Password State
  const [decoyRealKey, setDecoyRealKey] = useState<string>('SafeMasterKey');
  const [decoyRealMsg, setDecoyRealMsg] = useState<string>('The real meeting coordinates are 31.7683° N, 35.2137° E (Jerusalem). Code: DOME.');
  const [decoyFakeKey, setDecoyFakeKey] = useState<string>('DecoyPass123');
  const [decoyFakeMsg, setDecoyFakeMsg] = useState<string>('The monthly project review meeting has been scheduled for tomorrow 11:00 AM via ordinary Teams call.');
  const [decoyInputKey, setDecoyInputKey] = useState<string>('');
  const [decoyResultText, setDecoyResultText] = useState<string>('');
  const [decoyMessageType, setDecoyMessageType] = useState<'none' | 'real' | 'fake'>('none');

  // 4. Quantum Locks (Time & Geo Lock)
  const [lockMessage, setLockMessage] = useState<string>('');
  const [lockKey, setLockKey] = useState<string>('QuantumLockPass');
  const [lockReleaseDate, setLockReleaseDate] = useState<string>(() => {
    // Default to +24 hours
    const d = new Date();
    d.setHours(d.getHours() + 24);
    return d.toISOString().slice(0, 16);
  });
  const [lockGeoFencePalestine, setLockGeoFencePalestine] = useState<boolean>(true);
  const [lockEncryptedOutput, setLockEncryptedOutput] = useState<string>('');
  const [lockInputKey, setLockInputKey] = useState<string>('');
  const [lockInputCiphertext, setLockInputCiphertext] = useState<string>('');
  const [lockUnlockedResult, setLockUnlockedResult] = useState<string>('');
  const [lockLogs, setLockLogs] = useState<string[]>([]);

  // Logs helper for locks
  const addLockLog = (msg: string) => {
    setLockLogs(prev => [...prev, `[LOG] ${msg}`]);
  };

  // Setup Audio recording lifecycle
  const startRecording = async () => {
    setGlobalError('');
    setSuccessMsg('');
    setRecordedAudioUrl('');
    setRecordedAudioBase64('');
    setAudioChunks([]);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setGlobalError(t.ghostAudioErrSecureContext);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const localChunks: Blob[] = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          localChunks.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(localChunks, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(audioUrl);
        setAudioChunks(localChunks);

        // Convert blob to Base64 read strings
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) {
            setRecordedAudioBase64(reader.result as string);
          }
        };
        reader.readAsDataURL(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err: any) {
      console.error(err);
      setGlobalError(lang === 'ar' ? 'فشل الوصول للميكروفون. يرجى إعطاء الصلاحية.' : 'Microphone Access Denied. Please approve device constraints.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      // Stop the trailing tracks safely
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  // Encrypt recorded audio base64 using AES-256
  const encryptRecordedAudio = () => {
    if (!recordedAudioBase64) {
      setGlobalError(lang === 'ar' ? 'قم بتسجيل مقطع أولاً!' : 'Please capture a memo first!');
      return;
    }

    try {
      setIsProcessing(true);
      setGlobalError('');

      // AES encrypt
      const encrypted = CryptoJS.AES.encrypt(recordedAudioBase64, audioKey).toString();
      
      // Standard header wrapping to identify file format
      const finalPayload = `GHOST_REC_SECURE:${encrypted}`;

      // Create downloadable text/binary bundle
      const blob = new Blob([finalPayload], { type: 'text/plain' });
      const element = document.createElement('a');
      element.href = URL.createObjectURL(blob);
      element.download = `voice_memo_secured_${Date.now()}.enc-audio`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      setSuccessMsg(lang === 'ar' ? 'تم تشفير وتحميل ملف الصوت بنجاح!' : 'Audio voice log successfully compiled and downloaded!');
    } catch (err) {
      setGlobalError(lang === 'ar' ? 'حدث خطأ في التشفير.' : 'Encryption error encountered.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle uploaded encrypted audio parsing
  const handleUploadedAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedAudioFile(file);
      setDecryptedAudioUrl('');
      setGlobalError('');

      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedEncryptedBase64(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const decryptUploadedAudio = () => {
    if (!uploadedEncryptedBase64) {
      setGlobalError(lang === 'ar' ? 'تحميل ملف الصوت المشفر أولاً!' : 'Upload locked audio first!');
      return;
    }

    try {
      setGlobalError('');
      setIsProcessing(true);

      if (!uploadedEncryptedBase64.startsWith('GHOST_REC_SECURE:')) {
        throw new Error('Format Mismatch');
      }

      const ciphertext = uploadedEncryptedBase64.substring(17);
      const decryptedBytes = CryptoJS.AES.decrypt(ciphertext, audioKey);
      const recoveredBase64 = decryptedBytes.toString(CryptoJS.enc.Utf8);

      if (!recoveredBase64 || !recoveredBase64.startsWith('data:audio')) {
        throw new Error('Key Mismatch');
      }

      // Reconstruct audio blob URL play
      setDecryptedAudioUrl(recoveredBase64);
      setSuccessMsg(lang === 'ar' ? 'تم فك حماية الصوت بنجاح!' : 'Audio voice memo liberated and cached!');
    } catch {
      setGlobalError(lang === 'ar' ? 'فشل فك تشفير الصوت! تأكد من مفتاح فك الأمان.' : 'Halted: Decryption failure. Double-check master key.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Toggle player helper
  const toggleAudioPlayback = () => {
    if (audioPlayerRef.current) {
      if (isPlaying) {
        audioPlayerRef.current.pause();
        setIsPlaying(false);
      } else {
        audioPlayerRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  // 2. Self-Destruct Generator Link
  const generateSelfDestructLink = () => {
    if (!dropMessage) {
      setGlobalError(lang === 'ar' ? 'يرجى كتابة رسالة الصدمة أولاً!' : 'Write your payload message first!');
      return;
    }

    try {
      setGlobalError('');
      setSuccessMsg('');

      // Encrypt message inside link
      const encKey = dropKey || 'DefaultPassDropKeys';
      const ciphertext = CryptoJS.AES.encrypt(dropMessage, encKey).toString();

      // Bundle structure: text, whether key is required, and unique random identifier
      // Encapsulate everything in a standard JSON packed object
      const packet = {
        payload: ciphertext,
        hasCustomKey: dropKey !== '',
        timestamp: Date.now()
      };

      const base64Packet = btoa(encodeURIComponent(JSON.stringify(packet)));
      
      // Merge with URL anchor hash
      const link = `${window.location.origin}${window.location.pathname}#drop=${base64Packet}`;
      setGeneratedDropUrl(link);
      setSuccessMsg(lang === 'ar' ? 'تم إنشاء الرابط المدمر الشبهي بنجاح!' : 'Burn-After-Reading Drop Link Generated successfully!');
    } catch {
      setGlobalError('Failed generating link.');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(generatedDropUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // 3. Fake Password Mode (Decoy mode simulation)
  const testDecoySimulation = () => {
    setGlobalError('');
    setDecoyMessageType('none');
    setDecoyResultText('');

    if (!decoyInputKey) {
      setGlobalError(lang === 'ar' ? 'أدخل الرمز للمحاكاة أولاً!' : 'Input trial key first!');
      return;
    }

    setIsProcessing(true);
    
    setTimeout(() => {
      if (decoyInputKey === decoyRealKey) {
        setDecoyResultText(decoyRealMsg);
        setDecoyMessageType('real');
      } else if (decoyInputKey === decoyFakeKey) {
        setDecoyResultText(decoyFakeMsg);
        setDecoyMessageType('fake');
      } else {
        setGlobalError(lang === 'ar' ? 'رمز فك تجريبي غير معروف للمحاكاة!' : 'Unknown trial decryption key for decoy matrix!');
      }
      setIsProcessing(false);
    }, 450);
  };

  // 4. Time & Geolocation Locks
  const encryptLockSecret = () => {
    if (!lockMessage) {
      setGlobalError(lang === 'ar' ? 'اكتب رسالة القفل المتقدمة!' : 'Enter your locked secret payload!');
      return;
    }

    try {
      setGlobalError('');
      setSuccessMsg('');
      setLockLogs([]);

      addLockLog('Encrypting message text with AES-256...');
      const rawEncryptedBytes = CryptoJS.AES.encrypt(lockMessage, lockKey).toString();

      // Serialize locks and metadata
      // Prefix design: TIMELOCK:{epochOffset}:GEOLOCK:{isGeoPalestineActive}:ENCPAYLOAD:{cipher}
      const epochSeconds = Math.floor(new Date(lockReleaseDate).getTime() / 1000);
      const finalEnvelope = `TIMELOCK:${epochSeconds}:GEOLOCK:${lockGeoFencePalestine ? 'Y' : 'N'}:PAYLOAD:${rawEncryptedBytes}`;

      setLockEncryptedOutput(finalEnvelope);
      addLockLog(`Locks mapped successfully! Locked until Epoch: ${epochSeconds}`);
      addLockLog(`Palette Geofencing bound to Palestine: ${lockGeoFencePalestine ? 'Y' : 'N'}`);
      addLockLog('Envelope compiled. Share with recipient.');

      setSuccessMsg(lang === 'ar' ? 'تم قفل وتوليد البصومة المقيدة التوقيتية!' : 'Quantum locked envelope generated successfully!');
    } catch {
      setGlobalError('Error locks compilation.');
    }
  };

  const decryptLockSecret = () => {
    if (!lockInputCiphertext) {
      setGlobalError(lang === 'ar' ? 'أدخل الغلاف المقفل أولاً!' : 'Insert locked envelope first!');
      return;
    }

    setGlobalError('');
    setLockUnlockedResult('');
    setLockLogs([]);
    setIsProcessing(true);

    addLockLog('Parsing advanced lock envelope signatures...');

    setTimeout(() => {
      try {
        const parts = lockInputCiphertext.split(':');
        if (parts[0] !== 'TIMELOCK' || parts[2] !== 'GEOLOCK' || parts[4] !== 'PAYLOAD') {
          throw new Error('Incompatible Envelope');
        }

        const releaseEpoch = parseInt(parts[1]);
        const isGeoPalestine = parts[3] === 'Y';
        const ciphertext = parts.slice(5).join(':'); // Handle trailing colons

        addLockLog('1. Evaluation of Time-Lock...');
        const currentEpoch = Math.floor(Date.now() / 1000);
        
        if (currentEpoch < releaseEpoch) {
          const remainingSeconds = releaseEpoch - currentEpoch;
          const days = Math.floor(remainingSeconds / 86400);
          const hours = Math.floor((remainingSeconds % 86400) / 3600);
          const minutes = Math.ceil((remainingSeconds % 3600) / 60);

          addLockLog(`❌ ACCESS DENIED (Time Lock violation)`);
          addLockLog(`Release is scheduled in: ${days}d, ${hours}h, ${minutes}m`);
          
          setGlobalError(
            lang === 'ar' 
              ? `الوصول معلق! لا تزال الرسالة مقفلة زمنياً. المتبقي: ${days} يوم و ${hours} ساعة و ${minutes} دقيقة فتية.`
              : `Access Denied! Time lock is still active. Remaining: ${days}d, ${hours}h, ${minutes}m.`
          );
          setIsProcessing(false);
          return;
        }
        addLockLog('✓ Time-Lock threshold successfully cleared.');

        // 2. Verify Geofencing Coordinates
        if (isGeoPalestine) {
          addLockLog('2. Spotting Geolocation boundaries...');
          addLockLog('Requesting browser geolocation sensor coordinates...');

          if (!navigator.geolocation) {
            addLockLog('❌ Sensor blocked: Geolocation api missing on target client.');
            setGlobalError(
              lang === 'ar'
                ? 'يتعذر التحقق من القفل الجغرافي لعدم توفر متتبع GPS بنظام جهازك.'
                : 'Geolocation services are disabled or unavailable on this device.'
            );
            setIsProcessing(false);
            return;
          }

          navigator.geolocation.getCurrentPosition(
            (pos) => {
              const lat = pos.coords.latitude;
              const lon = pos.coords.longitude;
              addLockLog(`Detected GPS telemetry: Latitude ${lat.toFixed(4)}, Longitude ${lon.toFixed(4)}.`);

              // Define latitude/longitude bounds representing Palestine borders:
              // Typical bounding box coordinates: Lat [29.4 to 33.5], Lon [34.0 to 36.6]
              // Check if browser matches geo boundary limit
              const isInsidePalestine = (lat >= 29.4 && lat <= 33.5) && (lon >= 34.0 && lon <= 36.6);

              if (!isInsidePalestine) {
                addLockLog('❌ ACCESS DENIED: Physical bounds mismatch. Outside Palestine boundary.');
                setGlobalError(
                  lang === 'ar'
                    ? 'فشل التحقق الجيومكاني! لا يمكن فتح هذا المستند المشفر إلا داخل أرض فلسطين المباركة.'
                    : 'Access Denied: Geographical boundary mismatch. This document is localized exclusively for access within Palestine.'
                );
                setIsProcessing(false);
                return;
              }

              addLockLog('✓ physical boundaries passed successfully.');
              
              // Proceed with AES Decryption
              decryptAndReveal(ciphertext);
            },
            (err) => {
              addLockLog('❌ Geolocation sensor request was refused by the browser/user.');
              setGlobalError(
                lang === 'ar'
                  ? 'برجاء تفعيل الصلاحية والسماح بالوصول لموقعك الجغرافي بالمتصفح للتحقق من أذونات السيرفر الفلسطيني.'
                  : 'Please grant Geolocation permissions to verify physical boundary constraints.'
              );
              setIsProcessing(false);
            },
            { enableHighAccuracy: true, timeout: 6000 }
          );
        } else {
          // No GeoLock, proceed with AES decrypt directly
          addLockLog('2. Geo-Fence verification bypassed (None).');
          decryptAndReveal(ciphertext);
        }

      } catch (err: any) {
        setGlobalError(lang === 'ar' ? 'فشل معالجة الغلاف الزمني الجغرافي!' : 'Corrupted advanced lock envelope framework.');
        setIsProcessing(false);
      }
    }, 450);

    // Sub-helper decryption
    const decryptAndReveal = (ciphertext: string) => {
      addLockLog('Proceeding to decryption round...');
      try {
        const decryptedBytes = CryptoJS.AES.decrypt(ciphertext, lockInputKey);
        const text = decryptedBytes.toString(CryptoJS.enc.Utf8);
        if (!text) throw new Error('Incorrect Key');

        setLockUnlockedResult(text);
        addLockLog('✓ Message unlocked. Cryptography successfully parsed.');
        setSuccessMsg(lang === 'ar' ? 'تم تحرير قفل الرسالة السرية ومطابقتها بنجاح!' : 'Secret message liberated from Quantum enclosure!');
      } catch {
        addLockLog('❌ AES decryption failed. Credential key mismatch.');
        setGlobalError(lang === 'ar' ? 'المفتاح السري غير صحيح!' : 'Incorrect decryption password.');
      } finally {
        setIsProcessing(false);
      }
    };
  };

  return (
    <div id="ghost_operations_workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
      
      {/* Side selection menu */}
      <div className="lg:col-span-3 space-y-2 flex flex-col">
        <div className={`flex items-center gap-2 mb-3 ${lang === 'ar' ? '' : 'flex-row-reverse justify-end'}`}>
          <ShieldAlert className="w-5 h-5 text-emerald-400" />
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">{lang === 'ar' ? 'فئات العمليات 🚨' : 'Command Center'}</h3>
        </div>

        <button
          onClick={() => { setActiveZone('audio'); setGlobalError(''); setSuccessMsg(''); }}
          className={`w-full py-3 px-4 rounded-xl text-xs font-bold text-slate-300 transition-all cursor-pointer flex items-center justify-between text-right ${
            activeZone === 'audio' 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-md' 
              : 'bg-slate-950/40 border border-slate-900/60 hover:bg-slate-900/40'
          }`}
        >
          <span>🎤 {lang === 'ar' ? 'قبو مذكرات الصوت' : 'Audio Lock-Box'}</span>
        </button>

        <button
          onClick={() => { setActiveZone('link'); setGlobalError(''); setSuccessMsg(''); }}
          className={`w-full py-3 px-4 rounded-xl text-xs font-bold text-slate-300 transition-all cursor-pointer flex items-center justify-between text-right ${
            activeZone === 'link' 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-md' 
              : 'bg-slate-950/40 border border-slate-900/60 hover:bg-slate-900/40'
          }`}
        >
          <span>🔥 {lang === 'ar' ? 'روابط التدمير الذاتي' : 'Self-Destruct Link'}</span>
        </button>

        <button
          onClick={() => { setActiveZone('decoy'); setGlobalError(''); setSuccessMsg(''); }}
          className={`w-full py-3 px-4 rounded-xl text-xs font-bold text-slate-300 transition-all cursor-pointer flex items-center justify-between text-right ${
            activeZone === 'decoy' 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-md' 
              : 'bg-slate-950/40 border border-slate-900/60 hover:bg-slate-900/40'
          }`}
        >
          <span>😳 {lang === 'ar' ? 'فخ كلمات السر المزيفة' : 'Decoy Password Trap'}</span>
        </button>

        <button
          onClick={() => { setActiveZone('lock'); setGlobalError(''); setSuccessMsg(''); }}
          className={`w-full py-3 px-4 rounded-xl text-xs font-bold text-slate-300 transition-all cursor-pointer flex items-center justify-between text-right ${
            activeZone === 'lock' 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-md' 
              : 'bg-slate-950/40 border border-slate-900/60 hover:bg-slate-900/40'
          }`}
        >
          <span>⏱️📍 {lang === 'ar' ? 'أقفال التوقيت والجغرافيا' : 'Quantum Constraints'}</span>
        </button>
      </div>

      {/* Main Sandbox Interactive Box Area */}
      <div className="lg:col-span-9 space-y-4">
        
        <div className="bg-slate-950/60 border border-slate-850 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="border-b border-slate-900 pb-3">
            <h2 className={`text-base font-bold text-slate-100 flex items-center gap-2 ${lang === 'ar' ? '' : 'flex-row-reverse justify-end'}`}>
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <span>{lang === 'ar' ? 'غرفة العمليات العبقرية الشبحية' : 'Ghost Space Command Ops'}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              {t.ghostSubtitle}
            </p>
          </div>

          {/* Conditional Workspaces Active Render */}
          <AnimatePresence mode="wait">
            
            {/* 1. AUDIO CRITICAL BLOCK */}
            {activeZone === 'audio' && (
              <motion.div
                key="audio"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-100 mb-1">{t.ghostAudioTitle}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{t.ghostAudioDesc}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Recorder panel */}
                  <div className="bg-slate-950 border border-slate-900 p-4 rounded-xl flex flex-col justify-between space-y-3">
                    <span className="text-xs text-slate-400 font-semibold">{lang === 'ar' ? 'سجل صوت عاجل بالميكروفون:' : 'Mute Voice Memo Microphone Recording:'}</span>
                    
                    <div className="flex items-center gap-3">
                      {!isRecording ? (
                        <button
                          onClick={startRecording}
                          className="flex-1 py-3 px-4 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                          <Mic className="w-4 h-4 text-slate-950" />
                          <span>{t.ghostAudioRec}</span>
                        </button>
                      ) : (
                        <button
                          onClick={stopRecording}
                          className="flex-1 py-3 px-4 bg-rose-500 hover:bg-rose-400 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all animate-pulse cursor-pointer"
                        >
                          <Square className="w-4 h-4 text-white" />
                          <span>{t.ghostAudioStop}</span>
                        </button>
                      )}
                    </div>

                    {recordedAudioUrl && (
                      <div className="p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10 space-y-2">
                        <span className="text-[10px] text-emerald-400 block font-mono">✓ {t.ghostAudioPlaying}</span>
                        <audio src={recordedAudioUrl} controls className="w-full h-8 object-contain" />
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-500 font-semibold block">{t.ghostAudioKey}</label>
                      <input 
                        type="password"
                        value={audioKey}
                        onChange={(e) => setAudioKey(e.target.value)}
                        placeholder="معامل حماية ملف الصوت..."
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg py-2 px-3 text-xs text-slate-200 font-mono focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <button
                      onClick={encryptRecordedAudio}
                      disabled={!recordedAudioBase64}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        recordedAudioBase64 
                          ? 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800' 
                          : 'bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      {t.ghostAudioEncryptAction}
                    </button>
                  </div>

                  {/* Player decryption panel */}
                  <div className="bg-slate-950 border border-slate-900 p-4 rounded-xl flex flex-col justify-between space-y-3">
                    <span className="text-xs text-slate-400 font-semibold">{t.ghostAudioInputFile}</span>

                    <div className="border border-dashed border-slate-850 p-4 rounded-xl text-center bg-slate-950/50 hover:bg-slate-900/40 relative">
                      <input 
                        type="file" 
                        accept=".enc-audio" 
                        onChange={handleUploadedAudioFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <Upload className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                      {uploadedAudioFile ? (
                        <span className="text-xs text-emerald-400 font-bold block">{uploadedAudioFile.name}</span>
                      ) : (
                        <span className="text-[10px] text-slate-500 block">{lang === 'ar' ? 'انقر لرفع ملف .enc-audio' : 'Click to select locked audio memo.'}</span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-500 font-semibold block">{t.ghostAudioKey}</label>
                      <input 
                        type="password"
                        value={audioKey}
                        onChange={(e) => setAudioKey(e.target.value)}
                        placeholder="معامل حماية ملف الصوت..."
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg py-2 px-3 text-xs text-slate-200 font-mono focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <button
                      onClick={decryptUploadedAudio}
                      disabled={!uploadedEncryptedBase64}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        uploadedEncryptedBase64
                          ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300 shadow-md shadow-emerald-500/10'
                          : 'bg-slate-950 text-slate-600 border border-slate-900 cursor-not-allowed'
                      }`}
                    >
                      {t.ghostAudioDecryptAction}
                    </button>

                    {decryptedAudioUrl && (
                      <div className="p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                        <span className="text-[10px] text-emerald-400 block font-mono mb-1.5">🔊 {t.ghostAudioPlayLabel}</span>
                        <audio src={decryptedAudioUrl} controls className="w-full h-8 object-contain" />
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* 2. SELF-DESTRUCT INJECTOR */}
            {activeZone === 'link' && (
              <motion.div
                key="link"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-100 mb-1">{t.ghostDropTitle}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{t.ghostDropDesc}</p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-400 font-semibold">{lang === 'ar' ? 'الرسالة السرية السائلة الطائرة:' : 'Secret Burn Text Payload:'}</label>
                    <textarea
                      value={dropMessage}
                      onChange={(e) => setDropMessage(e.target.value)}
                      placeholder="اكتب هنا الرسالة السرية. الطرف الآخر سيقرأها بمجرد الضغط فوق التفجير لتدمر وتزول للأبد..."
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none resize-none leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-slate-400 font-semibold">{t.ghostDropKeyLabel}</label>
                    <input 
                      type="password"
                      value={dropKey}
                      onChange={(e) => setDropKey(e.target.value)}
                      placeholder="اختياري: أضف كلمة مرور لزيادة التعقيد والضربة..."
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 font-mono focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={generateSelfDestructLink}
                    className="w-full py-3 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold rounded-xl text-xs transition-all cursor-pointer"
                  >
                    {t.ghostDropCreate}
                  </button>

                  {generatedDropUrl && (
                    <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl space-y-2.5">
                      <span className="text-xs font-semibold text-slate-300 block">{t.ghostDropOutput}</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={generatedDropUrl}
                          className="flex-1 bg-slate-950/60 border border-slate-850 p-2.5 rounded-lg text-[10px] text-slate-400 font-mono focus:outline-none"
                        />
                        <button
                          onClick={handleCopyLink}
                          className="px-4 py-2.5 bg-emerald-400 text-slate-950 font-bold hover:bg-emerald-300 rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                        >
                          {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedLink ? t.copiedSuccess : (lang === 'ar' ? 'نسخ' : 'Copy')}</span>
                        </button>
                      </div>
                      <span className="text-[10px] text-amber-500 block">⚠️ {t.ghostDropWarning}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* 3. DECOY TRAP SCREEN */}
            {activeZone === 'decoy' && (
              <motion.div
                key="decoy"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-100 mb-1">{t.ghostDecoyTitle}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{t.ghostDecoyDesc}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* REAL config */}
                  <div className="bg-slate-950 border border-slate-900 p-4 rounded-xl space-y-2.5">
                    <span className="text-xs text-emerald-400 font-bold block">🛡️ {t.ghostDecoyRealKey}</span>
                    <input 
                      type="text"
                      value={decoyRealKey}
                      onChange={(e) => setDecoyRealKey(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg py-2 px-3 text-xs text-emerald-300 font-mono focus:outline-none focus:border-emerald-500"
                    />
                    
                    <span className="text-xs text-slate-500 block font-semibold">{t.ghostDecoyRealMsg}</span>
                    <textarea
                      value={decoyRealMsg}
                      onChange={(e) => setDecoyRealMsg(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-300 leading-relaxed focus:outline-none focus:border-emerald-500 resize-none"
                    />
                  </div>

                  {/* DECOY config */}
                  <div className="bg-slate-950 border border-slate-900 p-4 rounded-xl space-y-2.5">
                    <span className="text-xs text-amber-500 font-bold block">🤡 {t.ghostDecoyFakeKey}</span>
                    <input 
                      type="text"
                      value={decoyFakeKey}
                      onChange={(e) => setDecoyFakeKey(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg py-2 px-3 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-500"
                    />
                    
                    <span className="text-xs text-slate-500 block font-semibold">{t.ghostDecoyFakeMsg}</span>
                    <textarea
                      value={decoyFakeMsg}
                      onChange={(e) => setDecoyFakeMsg(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-300 leading-relaxed focus:outline-none focus:border-amber-500 resize-none"
                    />
                  </div>
                </div>

                {/* Simulated Decryption Interactive Test box */}
                <div className="mt-4 p-4 border border-dashed border-slate-850 rounded-xl space-y-3 bg-slate-950/40">
                  <span className="text-xs font-bold text-slate-300 block">{lang === 'ar' ? 'مختبر فحص فخ كلمات التشفير المزدوج:' : 'Decoy Encryption Simulator sandbox:'}</span>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 space-y-1">
                      <label className="text-[10px] text-slate-500 block">{t.ghostDecoyInputLabel}</label>
                      <input 
                        type="text"
                        value={decoyInputKey}
                        onChange={(e) => {
                          setDecoyInputKey(e.target.value);
                          setGlobalError('');
                          setDecoyMessageType('none');
                        }}
                        placeholder="جرب كتابة المفتاح الحقيقي أو المفتاح الوهمي..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-250 font-mono focus:outline-none"
                      />
                    </div>
                    
                    <button
                      onClick={testDecoySimulation}
                      className="px-6 py-2.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer self-end"
                    >
                      <span>{t.ghostDecoyDecryptAction}</span>
                    </button>
                  </div>

                  {decoyResultText && (
                    <div className={`p-4 rounded-xl border transition-all ${
                      decoyMessageType === 'real' 
                        ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-300' 
                        : 'bg-amber-500/5 border-amber-500/20 text-amber-300'
                    }`}>
                      <span className="text-[10px] font-mono block uppercase tracking-wider mb-1.5">
                        {decoyMessageType === 'real' ? '✓ TRUE SECRET MSG UNCOVERED' : '✓ DECOY TRAP SCHEME REVEALED'}
                      </span>
                      <p className="text-xs leading-relaxed font-sans select-all">{decoyResultText}</p>
                    </div>
                  )}

                  {!decoyResultText && !globalError && (
                    <div className="text-[11px] text-slate-500 text-center py-2">
                      {t.ghostDecoyStatusReady}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* 4. QUANTUM LOCKS (Time, GPS) */}
            {activeZone === 'lock' && (
              <motion.div
                key="lock"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-100 mb-1">{t.ghostLocksTitle}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{t.ghostLocksDesc}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Lock Creator */}
                  <div className="bg-slate-950 border border-slate-900 p-4 rounded-xl space-y-4">
                    <span className="text-xs text-slate-400 font-bold block">{lang === 'ar' ? '1. تعيين قيود الرسالة المقيدة:' : '1. Configure locked packet constraints:'}</span>
                    
                    <div className="space-y-1.5">
                      <label className="text-[11px] text-slate-500 block">{lang === 'ar' ? 'الرسالة الدفينة:' : 'Payload Secret Message:'}</label>
                      <textarea
                        value={lockMessage}
                        onChange={(e) => setLockMessage(e.target.value)}
                        placeholder="اكتب هنا الرسالة التي تود ربطها بالقيد..."
                        rows={2}
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-300 leading-relaxed focus:outline-none resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 block">🔒 {lang === 'ar' ? 'مفتاح المرور:' : 'Password Key:'}</label>
                        <input
                          type="text"
                          value={lockKey}
                          onChange={(e) => setLockKey(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 rounded-lg py-1.5 px-2.5 text-xs font-mono text-slate-200 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 block">⏱️ {t.ghostLockTimeLabel}</label>
                        <input
                          type="datetime-local"
                          value={lockReleaseDate}
                          onChange={(e) => setLockReleaseDate(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 rounded-lg py-1.5 px-2.5 text-[10px] font-mono text-slate-200 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 py-1">
                      <input 
                        type="checkbox" 
                        id="lock_geo_check"
                        checked={lockGeoFencePalestine}
                        onChange={(e) => setLockGeoFencePalestine(e.target.checked)}
                        className="rounded border-slate-800 text-emerald-500 focus:ring-emerald-500 h-4 w-4 bg-slate-950"
                      />
                      <label htmlFor="lock_geo_check" className="text-[11px] text-slate-400 font-semibold cursor-pointer select-none">
                        📍 {t.ghostLockGeoLabel}
                      </label>
                    </div>

                    <button
                      onClick={encryptLockSecret}
                      className="w-full py-2.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold rounded-xl text-xs transition-all cursor-pointer"
                    >
                      {lang === 'ar' ? 'قفل وتوليد الغلاف المتقدم ⏱️📍' : 'Compile Restricted Envelope ⏱️📍'}
                    </button>

                    {lockEncryptedOutput && (
                      <div className="space-y-1 p-2.5 bg-slate-950/80 border border-slate-900 rounded-lg">
                        <span className="text-[9px] text-slate-500 block font-mono">ENVELOPE PACKET (SHARE WITH RECIPIENT):</span>
                        <textarea
                          readOnly
                          value={lockEncryptedOutput}
                          className="w-full bg-slate-950/40 p-1.5 border border-slate-850 rounded text-[9px] text-emerald-500 font-mono h-16 leading-relaxed focus:outline-none resize-none select-all"
                        />
                      </div>
                    )}
                  </div>

                  {/* Lock Decoder */}
                  <div className="bg-slate-950 border border-slate-900 p-4 rounded-xl space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <span className="text-xs text-slate-400 font-bold block">{lang === 'ar' ? '2. فك القفل التوقيتي والجغرافي:' : '2. Unlock restricted envelope:'}</span>

                      <div className="space-y-1">
                        <label className="text-[11px] text-slate-500 block">{lang === 'ar' ? 'ألصق طرد الغلاف المدخل هنا:' : 'Paste Envelope Packet here:'}</label>
                        <textarea
                          value={lockInputCiphertext}
                          onChange={(e) => {
                            setLockInputCiphertext(e.target.value);
                            setGlobalError('');
                            setLockUnlockedResult('');
                          }}
                          placeholder="الرسائل التي تبدأ بمصفوفة TIMELOCK:..."
                          rows={2}
                          className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-300 leading-relaxed focus:outline-none resize-none font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] text-slate-500 block">{lang === 'ar' ? 'مفتاح التامين لفك القفل:' : 'Security key to resolve:'}</label>
                        <input
                          type="text"
                          value={lockInputKey}
                          onChange={(e) => setLockInputKey(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 rounded-lg py-2 px-3 text-xs text-slate-250 font-mono"
                        />
                      </div>

                      <button
                        onClick={decryptLockSecret}
                        disabled={isProcessing}
                        className="w-full py-2.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-500/5"
                      >
                        {isProcessing && <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />}
                        <span>{lang === 'ar' ? 'سحق الأذونات وفك القيد' : 'Submit Telemetry & Decrypt'}</span>
                      </button>
                    </div>

                    {lockUnlockedResult && (
                      <div className="p-3 bg-emerald-500/5 border border-emerald-500/25 rounded-xl space-y-1">
                        <span className="text-[10px] text-emerald-400 block font-mono">✓ EXTRACTED UNRESTRICTED PACKET:</span>
                        <p className="text-xs leading-relaxed text-slate-200 select-all font-sans">{lockUnlockedResult}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Micro Locks Telemetry Logger Console */}
                <div className="bg-slate-950 p-3 h-32 rounded-xl border border-slate-900 flex flex-col justify-between font-mono">
                  <div className="text-[9px] text-slate-600 border-b border-slate-900 pb-1 mb-1 uppercase">Quantum Constraint Inspector Log Stream:</div>
                  <div className="flex-1 overflow-y-auto text-[9px] text-slate-400 space-y-1 scrollbar-thin">
                    {lockLogs.length > 0 ? (
                      lockLogs.map((log, idx) => <div key={idx}>{log}</div>)
                    ) : (
                      <div className="text-slate-650 text-slate-600">{lang === 'ar' ? '> تتبع حساسات القياسات ومقاييس الطور متهيئة...' : '> Coordinate array telemetry pending lock testing...'}</div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

          {/* Feedback logs error / success */}
          {globalError && (
            <div className={`p-3 bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 rounded-xl flex items-center gap-2 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-500" />
              <span>{globalError}</span>
            </div>
          )}

          {successMsg && (
            <div className={`p-3 bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 rounded-xl flex items-center gap-2 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
              <Sparkles className="w-4 h-4 flex-shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default GhostTab;
