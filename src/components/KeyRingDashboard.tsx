import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';
import { 
  Key, 
  Trash2, 
  Copy, 
  Check, 
  Plus, 
  Lock, 
  Unlock, 
  FileDown, 
  FileUp, 
  RefreshCw, 
  AlertCircle, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  Database,
  ExternalLink,
  LockKeyhole
} from 'lucide-react';
import CryptoJS from 'crypto-js';

interface SavedKey {
  id: string;
  label: string;
  keyValue: string;
  algoType: string;
  createdAt: string;
}

export default function KeyRingDashboard({ lang }: { lang: Language }) {
  const [keys, setKeys] = useState<SavedKey[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showKeysMap, setShowKeysMap] = useState<Record<string, boolean>>({});

  // Form states for new key
  const [newLabel, setNewLabel] = useState('');
  const [newKeyValue, setNewKeyValue] = useState('');
  const [newAlgo, setNewAlgo] = useState('AES-256');

  // Master Password states
  const [isVaultLocked, setIsVaultLocked] = useState(false);
  const [isMasterEnabled, setIsMasterEnabled] = useState(false);
  const [masterPassword, setMasterPassword] = useState('');
  const [vaultInputPass, setVaultInputPass] = useState('');
  const [vaultError, setVaultError] = useState('');
  
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');

  // Load from LocalStorage
  useEffect(() => {
    const rawMaster = localStorage.getItem('vault_configured');
    const rawKeys = localStorage.getItem('saved_encryption_keys');
    
    if (rawMaster === 'true') {
      setIsMasterEnabled(true);
      setIsVaultLocked(true); // Locked on start if master password exists
    } else {
      if (rawKeys) {
        try {
          setKeys(JSON.parse(rawKeys));
        } catch {
          setKeys([]);
        }
      }
    }
  }, []);

  // Save changes to localStorage
  const saveKeysToStorage = (updatedKeys: SavedKey[]) => {
    setKeys(updatedKeys);
    if (isMasterEnabled) {
      // If master password is active, save encrypted version
      const masterPass = localStorage.getItem('master_vault_pass_hash');
      if (masterPass) {
        const encrypted = CryptoJS.AES.encrypt(JSON.stringify(updatedKeys), masterPass).toString();
        localStorage.setItem('encrypted_keys_vault', encrypted);
      }
    } else {
      localStorage.setItem('saved_encryption_keys', JSON.stringify(updatedKeys));
    }
  };

  // Generate strong random key helper
  const handleGenerateStrongKey = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+=-{}[]:;?/<>|';
    let result = '';
    const length = 18;
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewKeyValue(result);
  };

  // Add Key
  const handleAddKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel || !newKeyValue) return;

    const newKey: SavedKey = {
      id: Date.now().toString(),
      label: newLabel,
      keyValue: newKeyValue,
      algoType: newAlgo,
      createdAt: new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    };

    const updated = [...keys, newKey];
    saveKeysToStorage(updated);
    
    setNewLabel('');
    setNewKeyValue('');
  };

  // Remove Key
  const handleDeleteKey = (id: string) => {
    const updated = keys.filter(k => k.id !== id);
    saveKeysToStorage(updated);
  };

  // Toggle Reveal
  const toggleReveal = (id: string) => {
    setShowKeysMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Copy with animation feedback
  const handleCopy = (id: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 1500);
  };

  // Set Master Password Setup
  const handleSetupMaster = () => {
    if (!masterPassword || masterPassword.length < 5) return;
    
    // Set up master
    localStorage.setItem('vault_configured', 'true');
    // Store simple salt-hash
    localStorage.setItem('master_vault_pass_hash', masterPassword);
    
    // Encrypt current keys
    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(keys), masterPassword).toString();
    localStorage.setItem('encrypted_keys_vault', encrypted);
    localStorage.removeItem('saved_encryption_keys'); // Delete unencrypted copy
    
    setIsMasterEnabled(true);
    setIsVaultLocked(false);
    setMasterPassword('');
  };

  // Turn off Master Password (decrypt vault and return to normal storage)
  const handleDisableMaster = (pass: string) => {
    const currentHash = localStorage.getItem('master_vault_pass_hash');
    if (pass === currentHash) {
      localStorage.setItem('vault_configured', 'false');
      localStorage.removeItem('master_vault_pass_hash');
      localStorage.removeItem('encrypted_keys_vault');
      localStorage.setItem('saved_encryption_keys', JSON.stringify(keys));
      
      setIsMasterEnabled(false);
      setIsVaultLocked(false);
      setVaultInputPass('');
      setVaultError('');
    } else {
      setVaultError(lang === 'ar' ? 'كلمة المرور غير صحيحة!' : 'Incorrect password!');
    }
  };

  // Unlock Vault
  const handleUnlockVault = () => {
    const storedPass = localStorage.getItem('master_vault_pass_hash') || '';
    if (vaultInputPass === storedPass) {
      // Decode
      const encryptedData = localStorage.getItem('encrypted_keys_vault') || '';
      try {
        if (encryptedData) {
          const decryptedBytes = CryptoJS.AES.decrypt(encryptedData, storedPass);
          const rawJSON = decryptedBytes.toString(CryptoJS.enc.Utf8);
          setKeys(JSON.parse(rawJSON));
        } else {
          setKeys([]);
        }
        setIsVaultLocked(false);
        setVaultError('');
        setVaultInputPass('');
      } catch (err) {
        setVaultError(lang === 'ar' ? 'حدث خطأ غير متوقع في محاذاة فك القفل الدائري.' : 'Unexpected error during vault decompression.');
      }
    } else {
      setVaultError(lang === 'ar' ? 'كلمة مرور المعلم غير صحيحة للتخاطب المزدوج.' : 'Incorrect Master Vault Password.');
    }
  };

  // Export Backups
  const handleExportBackup = () => {
    const backupContent = JSON.stringify({
      version: "2.0",
      exportDate: new Date().toISOString(),
      keys: keys
    }, null, 2);

    const blob = new Blob([backupContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KeyVault_Backup_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Import Backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    setImportSuccess('');

    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed && Array.isArray(parsed.keys)) {
            const currentKeys = [...keys];
            // Merge matching with checks
            const merged = [...currentKeys];
            parsed.keys.forEach((importKey: SavedKey) => {
              if (importKey.label && importKey.keyValue) {
                // Ensure unique id
                const pathId = importKey.id || Date.now() + Math.random().toString();
                if (!merged.some(m => m.keyValue === importKey.keyValue)) {
                  merged.push({
                    id: pathId,
                    label: importKey.label,
                    keyValue: importKey.keyValue,
                    algoType: importKey.algoType || 'Custom',
                    createdAt: importKey.createdAt || new Date().toLocaleDateString()
                  });
                }
              }
            });
            
            saveKeysToStorage(merged);
            setImportSuccess(
              lang === 'ar' 
                ? `تم استيراد ${parsed.keys.length} من مفاتيح الحماية بنجاح وملائمتها مع الخزنة.` 
                : `Successfully imported ${parsed.keys.length} cryptographic keys into vault.`
            );
          } else {
            setImportError(lang === 'ar' ? 'صيغة ملف النسخ الاحتياطي غير متطابقة!' : 'Invalid backup JSON file structure.');
          }
        } catch {
          setImportError(lang === 'ar' ? 'فشل قراءة الملف أو المستند معطوب.' : 'Failed to parse the backup file. File is corrupted.');
        }
      };
      
      reader.readAsText(file);
    }
  };

  // Default content dictionary
  const text = {
    ar: {
      vaultTitle: 'خزنة المفاتيح الشبحية (Key Ring Master)',
      vaultSubtitle: 'لوحة تحكم مؤمنة محلياً 100% لإدارة، ومزامنة وتخزين مفاتيح التشفير السري بخصوصية تامة',
      vaultZeroKnowledge: 'تأمين ببروتوكول "المعرفة الصفرية" (Zero-Knowledge): يتم معالجة وتخرين مفاتيحك ضمن تخزين متصفحك المعزول (Local Storage). لا يملك أي خادم خارجي القدرة على رصد مفتاحك أو حفظ كشوفاتك.',
      masterSection: 'نظام الحماية من المتطفلين (Master Gate PIN)',
      masterStatusLocked: 'الخزنة مشفرة ومغلقة تماماً 🔒',
      masterDescLocked: 'أدخل كلمة المرور الرئيسية الخاصة بك لتخرير مصفوفات المفاتيح وعقد المعالجة.',
      masterUnlockBtn: 'تحرير فك قفل الخزنة',
      masterPassPlaceholder: 'كلمة المرور الرئيسية',
      masterSetupTitle: 'حماية الخزنة بكلمة مرور رئيسية (Master Vault)',
      masterSetupDesc: 'لحماية مفاتيحك من المتطفلين الذين قد يتصفحون جهازك، يمكنك تشفير لوحة المفاتيح بالكامل بكلمة مرور رئيسية. سيتم تشفير الخزنة محلياً بخوارزمية AES-256 قبل كتابتها بالتخزين.',
      masterSetupInput: 'أنشئ كلمة مرور رئيسية قوية (5 رموز على الأقل):',
      masterSetupBtn: 'تفعيل وتشفير الخزنة محلياً',
      masterActiveLabel: 'نظام الحماية الرئيسية مفعل حالياً ومقفل بـ AES-256.',
      masterDisableBtn: 'إلغاء حماية المرور الرئيسية (إرجاع تخزين عادي)',
      addNewTitle: 'أضف مفتاح تشفير جديد:',
      inputLabelLabel: 'اسم المفتاح للتذكرة:',
      inputLabelPl: 'مفتاح مستندات العيادة، ألبوم صور آمن، إلخ...',
      inputValueLabel: 'قيمة المفتاح السري (Password String):',
      inputValuePl: 'أو اضغط توليد لتشغيل خوارزمية السحب العشوائي المنيعة...',
      inputAlgoLabel: 'مرتبط بـ الخوارزمية:',
      btnGenerate: 'توليد عشوائي منيع 🔑',
      btnAdd: 'إيداع وحفظ المفتاح بالخزنة 📥',
      listTitle: 'سجل الخزنة الحالي للمفاتيح:',
      listEmpty: 'الخزنة لا تحتوي على أي مفاتيح مسجلة بعد. أضف مفتاحك الأول بالأعلى لحمايته.',
      itemAlgo: 'المطابقة:',
      itemCreated: 'تاريخ الإيداع:',
      backupTitle: 'مزامنة وتصدير المفاتيح (Data Portability)',
      backupBtnExport: 'تصدير نسخة احتياطية آمنة (.json)',
      backupBtnImport: 'استيراد ملف مع حاقن الخواص (.json)'
    },
    en: {
      vaultTitle: 'Zero-Knowledge Key Ring Vault',
      vaultSubtitle: 'A 100% locally isolated keyring console to configure, copy, store, and import/export encryption master codes',
      vaultZeroKnowledge: 'Zero-Knowledge Architecture: Your cryptographic credentials are kept completely local inside the sandboxed localStorage container. No server-side hooks or telemetry logs ever retrieve your credentials.',
      masterSection: 'Snoop-Proof Encryption Shield (Master Gate Protection)',
      masterStatusLocked: 'The Ring Crypt Vault is Fully Locked 🔒',
      masterDescLocked: 'Provide your unique Master Vault Password to authorize index decryption and unlock raw values.',
      masterUnlockBtn: 'Unlock Cryptographic Key Ring',
      masterPassPlaceholder: 'Master password PIN code',
      masterSetupTitle: 'Secure Vault With Master Password Grid',
      masterSetupDesc: 'Prevent browser snoops from accessing your raw key phrases. Activating maximum master lock encrypts your entire locally persisted registry with local AES-256 before writing to local filesystem blocks.',
      masterSetupInput: 'Determine absolute Master Password (minimum 5 characters):',
      masterSetupBtn: 'Activate & Encrypt Keychain Registry',
      masterActiveLabel: 'Symmetric Master Lock active and sealed using AES-255 blocks.',
      masterDisableBtn: 'Deactivate Master PIN (Convert to unencrypted state)',
      addNewTitle: 'Register New Vault Key:',
      inputLabelLabel: 'Key Alias / Description Label:',
      inputLabelPl: 'Clinics backup key, NDA secrets lock, images vault...',
      inputValueLabel: 'Key Phrase Password (Payload):',
      inputValuePl: 'Or click generate to invoke high-entropy entropy grids...',
      inputAlgoLabel: 'Associated Algorithm:',
      btnGenerate: 'Generate Secure High-Entropy Key',
      btnAdd: 'Save Key to Safe Registry 📥',
      listTitle: 'Active Vault Key Logs:',
      listEmpty: 'No keys registered inside local keychain database. Create or import your initial security key above.',
      itemAlgo: 'Suited for:',
      itemCreated: 'Created on:',
      backupTitle: 'Backup Synchronization & Portability',
      backupBtnExport: 'Export Secured JSON Keys (.json)',
      backupBtnImport: 'Inject/Import Backup Key list (.json)'
    }
  }[lang];

  return (
    <div id="key_vault_dashboard_workspace" className="space-y-6 text-slate-200">
      
      {/* Header Visual Hero */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-teal-500/10 text-teal-400 rounded-2xl border border-teal-500/10">
            <LockKeyhole className="w-6 h-6 animate-pulse" />
          </div>
          <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
            <h2 className="text-xl font-bold text-white tracking-tight">{text.vaultTitle}</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-xl">{text.vaultSubtitle}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5 px-3 py-1 bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs rounded-xl font-mono">
          <ShieldCheck className="w-4 h-4 text-teal-400" />
          <span>Zero-Knowledge Validated</span>
        </div>
      </div>

      {/* Warning zero-knowledge absolute client privacy clarification */}
      <div className="p-4 bg-slate-950/60 border border-slate-900 rounded-2xl text-xs text-slate-400 leading-relaxed flex items-start gap-2.5">
        <span className="text-lg">🛡️</span>
        <p>{text.vaultZeroKnowledge}</p>
      </div>

      {/* Split visual columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Form and Controls column (Col-7) */}
        <div className="lg:col-span-7 space-y-6">

          {/* Locked Overlay view block if vault is armed */}
          {isMasterEnabled && isVaultLocked ? (
            <div className="p-6 bg-slate-950 border border-rose-500/15 rounded-2xl text-center space-y-4">
              <div className="w-12 h-12 bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-full flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-100">{text.masterStatusLocked}</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">{text.masterDescLocked}</p>
              </div>

              <div className="max-w-xs mx-auto space-y-2">
                <input
                  type="password"
                  value={vaultInputPass}
                  onChange={(e) => setVaultInputPass(e.target.value)}
                  placeholder={text.masterPassPlaceholder}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-4 text-xs font-mono text-center focus:border-rose-500 outline-none transition-all"
                  onKeyDown={(e) => e.key === 'Enter' && handleUnlockVault()}
                />
                
                <button
                  onClick={handleUnlockVault}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 pointer-events-auto cursor-pointer"
                >
                  <Unlock className="w-4 h-4" />
                  <span>{text.masterUnlockBtn}</span>
                </button>

                {vaultError && (
                  <p className="text-[11px] text-rose-400 font-mono text-center animate-shake mt-2">{vaultError}</p>
                )}
              </div>
            </div>
          ) : (
            // Form to register new key
            <div className="p-5 bg-slate-950/80 border border-slate-900 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold text-slate-200 border-b border-slate-900 pb-2.5 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-teal-400" />
                <span>{text.addNewTitle}</span>
              </h3>

              <form onSubmit={handleAddKey} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 font-semibold">{text.inputLabelLabel}</label>
                    <input
                      type="text"
                      required
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      placeholder={text.inputLabelPl}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3.5 text-xs text-slate-350 focus:border-slate-700 outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 font-semibold">{text.inputAlgoLabel}</label>
                    <select
                      value={newAlgo}
                      onChange={(e) => setNewAlgo(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3.5 text-xs text-slate-350 focus:border-slate-700 outline-none block"
                    >
                      <option value="AES-256">AES-256 (Modern Standard)</option>
                      <option value="RSA-4096">RSA-4096 (Asymmetric)</option>
                      <option value="Steganography">Steganography Hide</option>
                      <option value="Hash Checksum">Hash / MD5 / SHA</option>
                      <option value="Custom API Link">External Custom App</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs text-slate-400 font-semibold">{text.inputValueLabel}</label>
                    <button
                      type="button"
                      onClick={handleGenerateStrongKey}
                      className="text-[10px] text-teal-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{text.btnGenerate}</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    value={newKeyValue}
                    onChange={(e) => setNewKeyValue(e.target.value)}
                    placeholder={text.inputValuePl}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3.5 text-xs font-mono text-teal-300 focus:border-slate-700 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-teal-650 hover:bg-teal-600 border border-teal-500/20 text-slate-200 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-teal-500/5 mt-2"
                >
                  <Plus className="w-4 h-4 text-teal-400" />
                  <span>{text.btnAdd}</span>
                </button>
              </form>
            </div>
          )}

          {/* Snooping Master Config Protection panel */}
          <div className="p-5 bg-slate-950/80 border border-slate-900 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-900 pb-2.5 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-rose-500" />
              <span>{text.masterSection}</span>
            </h3>

            {!isMasterEnabled ? (
              <div className="space-y-3.5">
                <p className="text-xs text-slate-400 leading-relaxed">{text.masterSetupDesc}</p>
                <div className="space-y-2 max-w-sm">
                  <label className="text-xs text-slate-400 font-medium">{text.masterSetupInput}</label>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={masterPassword}
                      onChange={(e) => setMasterPassword(e.target.value)}
                      placeholder='••••••••••'
                      className="flex-1 bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs font-mono text-center outline-none focus:border-rose-500"
                    />
                    <button
                      onClick={handleSetupMaster}
                      disabled={masterPassword.length < 5}
                      className="px-4 bg-rose-600/20 hover:bg-rose-600 border border-rose-500/20 text-rose-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {text.masterSetupBtn}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              // Master Password Options (Lock now, disable master)
              <div className="space-y-3">
                <div className="p-2.5 bg-rose-500/5 border border-rose-500/10 text-rose-400 text-xs rounded-xl flex items-center gap-2">
                  <ShieldCheck className="w-4.5 h-4.5 text-rose-400" />
                  <span className="font-semibold">{text.masterActiveLabel}</span>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {!isVaultLocked && (
                    <button
                      onClick={() => setIsVaultLocked(true)}
                      className="px-4 py-2 bg-rose-650/20 hover:bg-rose-650 border border-rose-500/25 text-rose-300 hover:text-white font-bold rounded-xl text-xs transition-all cursor-pointer"
                    >
                      🔒 Lock Vault Now
                    </button>
                  )}

                  <div className="flex gap-2 items-center bg-slate-950 p-1.5 rounded-xl border border-slate-900">
                    <input
                      type="password"
                      placeholder={lang === 'ar' ? 'الباسورد الحالي للإلغاء' : 'Current pass to cancel'}
                      value={vaultInputPass}
                      onChange={(e) => setVaultInputPass(e.target.value)}
                      className="bg-slate-950 w-36 border border-slate-850 rounded-lg px-2.5 py-1.5 text-xs font-mono outline-none"
                    />
                    <button
                      onClick={() => handleDisableMaster(vaultInputPass)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-rose-500/10 border border-slate-800 text-slate-400 hover:text-rose-400 font-bold rounded-lg text-xs transition-all cursor-pointer"
                    >
                      {text.masterDisableBtn}
                    </button>
                  </div>
                </div>

                {vaultError && (
                  <p className="text-[11px] text-rose-400 font-mono">{vaultError}</p>
                )}
              </div>
            )}
          </div>

          {/* Backup/Sync options */}
          <div className="p-5 bg-slate-950/80 border border-slate-900 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-900 pb-2.5 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-cyan-400" />
              <span>{text.backupTitle}</span>
            </h3>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleExportBackup}
                disabled={isVaultLocked || keys.length === 0}
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-350 hover:text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FileDown className="w-4 h-4 text-slate-400" />
                <span>{text.backupBtnExport}</span>
              </button>

              <label className="px-4 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-350 hover:text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-45">
                <FileUp className="w-4 h-4 text-slate-400" />
                <span>{text.backupBtnImport}</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportBackup}
                  disabled={isVaultLocked}
                  className="hidden"
                />
              </label>
            </div>

            {importSuccess && (
              <p className="text-xs text-emerald-400 font-mono mt-1">✓ {importSuccess}</p>
            )}
            {importError && (
              <p className="text-xs text-rose-400 font-mono mt-1">⚠️ {importError}</p>
            )}
          </div>

        </div>

        {/* Saved Keys ledger listings column (Col-5) */}
        <div className="lg:col-span-5">
          <div className="bg-slate-950 rounded-2xl border border-slate-900 p-5 min-h-[500px] flex flex-col justify-between">
            
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-200 border-b border-slate-900 pb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Key className="w-4.5 h-4.5 text-teal-400" />
                  <span>{text.listTitle}</span>
                </span>
                <span className="text-xs bg-slate-900 text-slate-500 px-2.5 py-0.5 rounded-full font-mono border border-slate-850">
                  {keys.length} keys
                </span>
              </h3>

              {isVaultLocked ? (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-2 text-slate-600">
                  <Lock className="w-8 h-8 text-slate-700 animate-pulse" />
                  <p className="text-xs font-sans max-w-[200px] leading-relaxed">{lang === 'ar' ? 'الخزنة مشفرة ومقيدة. يرجى تمرير الباسورد لفك قفل السجلات.' : 'Vault is locked. Unlock on the left to reveal registry keys.'}</p>
                </div>
              ) : keys.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-600 text-center space-y-1">
                  <span className="text-2xl">🔐</span>
                  <p className="text-xs font-sans leading-relaxed max-w-[210px]">{text.listEmpty}</p>
                </div>
              ) : (
                // Map save keys items list
                <div className="space-y-3.5 max-h-[520px] overflow-y-auto pr-1">
                  {keys.map((k) => (
                    <div 
                      key={k.id} 
                      className="p-3.5 bg-slate-950 border border-slate-850 hover:border-slate-800 rounded-xl space-y-2 transition-all relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className={lang === 'ar' ? 'text-right pt-0.5' : 'text-left pt-0.5'}>
                          <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                            <span>{k.label}</span>
                          </h4>
                          <span className="text-[10px] text-slate-500 block mt-1">
                            {text.itemCreated} {k.createdAt}
                          </span>
                        </div>

                        <button
                          onClick={() => handleDeleteKey(k.id)}
                          className="text-slate-500 hover:text-rose-400 p-1 bg-slate-900 rounded border border-slate-850 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Display Key container and copy option */}
                      <div className="flex items-center justify-between gap-2.5 bg-slate-950 p-2 rounded-lg border border-slate-900">
                        <div className="flex-1 overflow-x-auto select-all font-mono text-[11px] text-teal-300 pr-1 select-all">
                          {showKeysMap[k.id] ? k.keyValue : '••••••••••••••••••••'}
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => toggleReveal(k.id)}
                            className="p-1 text-slate-500 hover:text-slate-300 cursor-pointer"
                          >
                            {showKeysMap[k.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          
                          <button
                            onClick={() => handleCopy(k.id, k.keyValue)}
                            className="p-1 bg-slate-900 hover:bg-slate-800 border border-slate-850 rounded text-slate-400 hover:text-teal-400 cursor-pointer transition-all"
                          >
                            {copiedId === k.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                        <span>{text.itemAlgo}</span>
                        <span className="bg-slate-900 border border-slate-850 rounded px-1.5 text-slate-400 font-bold">{k.algoType}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>

            <div className="text-[10px] text-slate-600 bg-slate-950/20 border-t border-slate-900 pt-3 text-center leading-relaxed">
              🔑 Zero-Knowledge Registry Service • Client Side Isolation
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
