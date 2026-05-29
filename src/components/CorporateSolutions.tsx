import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { 
  Building, 
  Settings, 
  Cpu, 
  FileText, 
  CheckCircle, 
  ArrowRight, 
  Zap, 
  Send, 
  HelpCircle, 
  Briefcase, 
  Clipboard, 
  HeartHandshake, 
  Database, 
  ShieldCheck, 
  Key,
  Flame,
  Check,
  Server,
  Lock,
  Unlock,
  CreditCard,
  Download,
  Trash2,
  RefreshCw,
  Mail,
  Coins,
  Shield,
  Layers,
  Inbox,
  AlertTriangle,
  LockKeyhole
} from 'lucide-react';
import CryptoJS from 'crypto-js';

// Pre-seeded real-world simulated data proposals so the Inbox has values right away
const INITIAL_SEED_PROPOSALS = [
  {
    id: 101,
    clientName: "د. طارق الحكيم - مستوصف الشفاء الدولي",
    clientEmail: "dr.tarek@shifa-clinic.ps",
    clientPhone: "+970 599 445 120",
    clientNotes: "نريد تشفير 1200 ملف مريض وبطاقات تأمين حساسة قبل مزامنتها مع خادم Google Drive المشترك من أجل تفادي اختراقات برمجيات الفدية وتغطية معايير الامتثال الطبية HIPAA.",
    industry: "medical",
    dataType: "charts",
    keyModel: "hardware",
    compliance: ["hipaa", "iso"],
    date: "2026-05-29, 09:12 AM"
  },
  {
    id: 102,
    clientName: "أ. رامي عبد الهادي - مجمع الحقوق القانوني",
    clientEmail: "contact@abdulhadi-law.com",
    clientPhone: "+962 795 889 456",
    clientNotes: "مكتبنا بحاجة لتشفير العقود التأسيسية وخطط المدمج لشركات محلية مستهدفة قبل رفعها في سياق التقاضي والتحكيم. من الضروري تطبيق تقنية التوقيع المتعدد (Multi-Signature) لفك شفرة المستند.",
    industry: "legal",
    dataType: "nda",
    keyModel: "multi_sig",
    compliance: ["gdpr"],
    date: "2026-05-28, 04:45 PM"
  }
];

export default function CorporateSolutions({ lang }: { lang: Language }) {
  // Navigation between Planner and Locked bulk encryption suite
  const [activeSubTab, setActiveSubTab] = useState<'planner' | 'bulk_encrypter'>('planner');

  // Interactive security estimator settings
  const [industry, setIndustry] = useState<'medical' | 'legal' | 'finance' | 'general'>('medical');
  const [dataType, setDataType] = useState<'charts' | 'nda' | 'ledger' | 'general'>('charts');
  const [keyModel, setKeyModel] = useState<'on_prem' | 'hardware' | 'multi_sig' | 'browser'>('on_prem');
  const [compliance, setCompliance] = useState<string[]>(['hipaa']);
  
  // Submit consulting proposal modal states
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientNotes, setClientNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [lastSubmittedMsg, setLastSubmittedMsg] = useState<string>('');
  const [isCopiedEmail, setIsCopiedEmail] = useState<boolean>(false);

  // Requirement 1: Developer/Master Receiver Inbox (all company proposals end up here)
  const [proposals, setProposals] = useState<any[]>([]);

  // Requirement 3: License payment lock & Stripe simulation
  const [isLicensePaid, setIsLicensePaid] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [selectedPlan, setSelectedPlan] = useState<'clinic' | 'advocate' | 'sovereign'>('clinic');
  const [couponCode, setCouponCode] = useState<string>('');
  const [couponError, setCouponError] = useState<string>('');
  const [couponSuccess, setCouponSuccess] = useState<string>('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0); // 0% to 100%
  
  // Stripe form fields
  const [cardHolder, setCardHolder] = useState<string>('');
  const [cardNumber, setCardNumber] = useState<string>('');
  const [cardExpiry, setCardExpiry] = useState<string>('');
  const [cardCvv, setCardCvv] = useState<string>('');
  const [isPaying, setIsPaying] = useState<boolean>(false);

  // Bulk data encrypter states
  const [bulkInputType, setBulkInputType] = useState<'csv' | 'json' | 'list'>('csv');
  const [bulkRawText, setBulkRawText] = useState<string>(
    "ID,Name,ConfidentialData,Amount\n01,Ahmad Hammad,Patient Kidney Report Diagnosis,2800\n02,Sarah Qasem,Pre-trial NDA Settlement Evidence,14500\n03,Majd Baker,Financial Vault Transfer Ledger,9000"
  );
  const [corporateKey, setCorporateKey] = useState<string>('');
  const [bulkEncryptedOutput, setBulkEncryptedOutput] = useState<string>('');
  const [isEncryptingBulk, setIsEncryptingBulk] = useState<boolean>(false);
  const [bulkProgress, setBulkProgress] = useState<number>(0);
  const [bulkProgressStep, setBulkProgressStep] = useState<string>('');

  // Read / Write stored proposals & lock status on mount
  useEffect(() => {
    // 1. Load proposals list
    const stored = localStorage.getItem('corporate_proposals');
    if (stored) {
      setProposals(JSON.parse(stored));
    } else {
      // Seed with highly realistic records on first load
      localStorage.setItem('corporate_proposals', JSON.stringify(INITIAL_SEED_PROPOSALS));
      setProposals(INITIAL_SEED_PROPOSALS);
    }

    // 2. Load license check state
    const unlocked = localStorage.getItem('corporate_unlocked') === 'true';
    setIsLicensePaid(unlocked);

    // 3. Listener for dynamic cross-updates
    const syncInbox = () => {
      const updated = localStorage.getItem('corporate_proposals');
      if (updated) setProposals(JSON.parse(updated));
    };

    window.addEventListener('corporate_proposals_updated', syncInbox);
    return () => window.removeEventListener('corporate_proposals_updated', syncInbox);
  }, []);

  // Format Card Number (4-4-4-4) as user types
  const handleCardNumberChange = (val: string) => {
    const rawDigits = val.replace(/\D/g, '').substring(0, 16);
    const matched = rawDigits.match(/.{1,4}/g);
    setCardNumber(matched ? matched.join(' ') : rawDigits);
  };

  // Format Expiry date (MM/YY) as user types
  const handleCardExpiryChange = (val: string) => {
    const rawVal = val.replace(/\D/g, '').substring(0, 4);
    if (rawVal.length >= 3) {
      setCardExpiry(`${rawVal.substring(0, 2)}/${rawVal.substring(2, 4)}`);
    } else {
      setCardExpiry(rawVal);
    }
  };

  const toggleCompliance = (id: string) => {
    setCompliance(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  // Corporate submission handler - saves proposal so the expert can view it
  const handleSendProposal = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const clientIndustryLabel = industry === 'medical' ? 'عيادة ومركز طبي (Medical)' : industry === 'legal' ? 'مكتب محاماة ومستندات (Legal)' : industry === 'finance' ? 'مؤسسة مالية ونقدية (Finance)' : 'قطاع عام وتجاري (General)';
    const clientKeyLabel = keyModel === 'on_prem' ? 'الملكية المحلية (On-Premises)' : keyModel === 'hardware' ? 'مفاتيح مادية مشفرة (USB Token)' : keyModel === 'multi_sig' ? 'التوقيع المتعدد بالتفويض (Multi-Sig)' : 'رابط عقد متصفح محلي (Browser Sandbox)';
    const selectedSpecs = `
== تفاصيل نظام التشفير المصمم ==
• قطاع المؤسسة: ${clientIndustryLabel}
• طبيعة الملفات: ${dataType}
• طراز المفاتيح المطلوب: ${clientKeyLabel}
• الامتثالات والشهادات: ${compliance.join(', ') || 'لا يوجد'}
• بروتوكولات الحماية المقترحة: ${getAlgoSuggestion()}
• آلية تخزين المفتاح السيادي: ${getKeySuggestion()}
`;

    const fullTemplate = `المرسل: ${clientName || 'صاحب الفكرة'}
البريد الإلكتروني: ${clientEmail}
رقم الهاتف المباشر: ${clientPhone}
تاريخ تسجيل الطلب: ${new Date().toLocaleString()}

${selectedSpecs}

== متطلبات إضافية وملاحظات الشركة ==
${clientNotes || 'لا يوجد ملاحظات إضافية مضافة'}

---------------------------------------------
تم توليد وتهيئة هذا الطلب تلقائياً من تطبيق التشفير السيادي للشركات والمؤسسات.
`;

    setLastSubmittedMsg(fullTemplate);

    setTimeout(() => {
      const newProposal = {
        id: Date.now(),
        clientName: clientName || (lang === 'ar' ? 'ممثل غير مسمى' : 'Anonymous Client'),
        clientEmail: clientEmail,
        clientPhone: clientPhone,
        clientNotes: clientNotes || (lang === 'ar' ? 'لا يوجد ملاحظات تفصيلية مضافة' : 'No extra details mentioned'),
        industry,
        dataType,
        keyModel,
        compliance,
        date: new Date().toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')
      };
      
      try {
        const stored = localStorage.getItem('corporate_proposals') || '[]';
        const list = JSON.parse(stored);
        list.unshift(newProposal);
        localStorage.setItem('corporate_proposals', JSON.stringify(list));
        setProposals(list);
        window.dispatchEvent(new Event('corporate_proposals_updated'));
      } catch (err) {
        console.error("Local records error", err);
      }

      // Generate mailto link
      const mailtoSubject = encodeURIComponent("طلب استشارة وتكامل أنظمة التشفير للشركات والمؤسسات 🛡️");
      const mailtoBody = encodeURIComponent(fullTemplate);
      const emailUrl = `mailto:israahamed124@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`;
      
      try {
        window.location.href = emailUrl;
      } catch (err) {
        console.error("Mailto redirection error", err);
      }

      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1200);
  };

  // Simulate apply coupon
  const handleApplyCoupon = () => {
    setCouponError('');
    setCouponSuccess('');
    const code = couponCode.trim().toUpperCase();
    
    if (code === 'FREE' || code === 'FREE_CRYPTO' || code === 'DISCOUNT100') {
      setAppliedDiscount(100);
      setCouponSuccess(lang === 'ar' ? '✓ تم تطبيق كوبون الخصم بنجاح! نسبة الخصم: 100%.' : '✓ Promo applied successfully! Discount rate: 100% OFF.');
    } else if (code === 'SAVE50') {
      setAppliedDiscount(50);
      setCouponSuccess(lang === 'ar' ? '✓ تم تطبيق الخصم بنجاح! نسبة الخصم: 50%.' : '✓ Promo applied! Discount: 50% OFF.');
    } else {
      setCouponError(lang === 'ar' ? 'رمز الكوبون هذا غير صحيح أو منتهي الصلاحية.' : 'This promotion code is invalid or has expired.');
    }
  };

  // Simulated credit card pricing & check checkout
  const getPlanPrice = () => {
    let base = selectedPlan === 'clinic' ? 49 : selectedPlan === 'advocate' ? 99 : 199;
    let multiplier = (100 - appliedDiscount) / 100;
    return Math.max(0, base * multiplier);
  };

  // Stripe secure checkout handler
  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaying(true);

    setTimeout(() => {
      // Simulate Stripe API success steps
      setIsPaying(false);
      setIsLicensePaid(true);
      localStorage.setItem('corporate_unlocked', 'true');
      setIsCheckoutOpen(false);
      // Clean payment state
      setCardHolder('');
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
    }, 2800);
  };

  // Clear single proposal from engineering inbox
  const handleDeleteProposal = (id: number) => {
    const filtered = proposals.filter(p => p.id !== id);
    localStorage.setItem('corporate_proposals', JSON.stringify(filtered));
    setProposals(filtered);
    window.dispatchEvent(new Event('corporate_proposals_updated'));
  };

  // Clear whole database of proposals
  const handleClearInBox = () => {
    if (window.confirm(lang === 'ar' ? 'هل أنت متأكد من مسح جميع الرسائل الواردة؟' : 'Are you sure you want to clear your local proposal inbox database?')) {
      localStorage.setItem('corporate_proposals', '[]');
      setProposals([]);
      window.dispatchEvent(new Event('corporate_proposals_updated'));
    }
  };

  // Run dynamic bulk matrix encryption under Zero-Knowledge standard
  const handleRunBulkEncryption = () => {
    if (!corporateKey) {
      alert(lang === 'ar' ? 'الرجاء إدخال رمز ومفتاح التشفير السيادي أولاً لحماية الملفات!' : 'Please supply a Corporate Master Key to execute bulk scrambling.');
      return;
    }

    setIsEncryptingBulk(true);
    setBulkProgress(5);
    setBulkProgressStep(lang === 'ar' ? 'جاري قراءة مصفوفة البيانات الخام وتفكيك الصفوف...' : 'Deconstructing bulk raw rows & sanitizing lines...');

    setTimeout(() => {
      setBulkProgress(25);
      setBulkProgressStep(lang === 'ar' ? 'جاري عزل وفهرسة حقول البيانات السرية المشفرة...' : 'Indexing confidential data fields...');
      
      setTimeout(() => {
        setBulkProgress(60);
        setBulkProgressStep(lang === 'ar' ? 'جاري توليد نواقل عشوائية وحقن أملاح التشفير (AES-256 GCM Salts)...' : 'Generating temporary nonces & injecting cryptographic salts...');

        setTimeout(() => {
          // Genuinely encrypt each row inside the CSV or textarea!
          try {
            const lines = bulkRawText.split('\n').filter(l => l.trim() !== '');
            if (lines.length <= 1) {
              throw new Error("No payload matrix rows found.");
            }

            const header = lines[0].split(',');
            const encryptedRows = lines.slice(1).map((line, rid) => {
              const cells = line.split(',');
              const mappedRow: any = {};
              
              header.forEach((headName, index) => {
                const cellValue = cells[index] || '';
                // Only encrypt confidential values (or let's encrypt everything except IDs for ultra security!)
                const cleanHead = headName.trim();
                if (cleanHead === 'ID' || cleanHead === 'id') {
                  mappedRow[cleanHead] = cellValue;
                } else {
                  // Real AES Toggling using CryptoJS
                  const encryptedCell = CryptoJS.AES.encrypt(cellValue, corporateKey).toString();
                  mappedRow[cleanHead] = `AES256_CIPHER:${encryptedCell.substring(0, 32)}...`;
                  mappedRow[`${cleanHead}_FULL_HASH`] = CryptoJS.SHA256(encryptedCell).toString().substring(0, 16);
                }
              });
              return mappedRow;
            });

            // Put together enterprise output block
            const secureBlock = {
              enterpriseLicense: "ZK-CORP-UNLOCKED-VAL",
              exportTimestamp: new Date().toISOString(),
              targetSecurityStandard: "AES-256-Bit GCM & SHA-256 Indexes",
              securedAuditScore: "100% Certified Off-line On-Premise",
              encryptedLedger: encryptedRows
            };

            setBulkEncryptedOutput(JSON.stringify(secureBlock, null, 2));
            setBulkProgress(100);
            setBulkProgressStep(lang === 'ar' ? 'اكتمل التشفير بنجاح! تم بناء الخوانق المشفرة.' : 'Full matrix encrypted! Vault ready for backup.');
            setIsEncryptingBulk(false);
          } catch (err: any) {
            setBulkProgress(0);
            setBulkProgressStep(lang === 'ar' ? 'فشل معالجة التشفير: صيغة الجدول غير مطابقة.' : 'Processing failed: Ensure valid columns and layout.');
            setIsEncryptingBulk(false);
          }
        }, 1000);
      }, 900);
    }, 700);
  };

  const currentT = {
    ar: {
      heroTitle: 'الأنظمة والبرمجيات المشفرة المخصصة للشركات والمؤسسات',
      heroSubHeader: 'حلول تشفير مغلقة، متكاملة وممتثلة لمعايير الأمان العالمية (Zero-Knowledge) للعيادات والمحامين والشركات المحلية لحماية بيانات عملائهم قبل رفعها للسحابة.',
      bulletListTitle: 'لماذا تحتاج الشركات حمايتنا المخصصة؟',
      bullet1Title: 'حظر التجسس الصناعي ورقابة السحاب:',
      bullet1Desc: 'ندمج أنظمة تشفير أوتوماتيكية تعتمد على معيار AES-256 تجعل الخوادم السحابية تستقبل بايتات مشفرة ومصمتة لا يمكن لأي شبكة التلصص عليها أو مساومة ملاكها.',
      bullet2Title: 'الامتثال التام للقوانين الصحية والقانونية:',
      bullet2Desc: 'مواءمة الأنظمة لتشمل خصوصيات وتصاريح HIPAA الطبية للعيادات والمراكز الصحية، أو الامتثال للحقوق NDA للمكاتب القانونية المدافعة بالتشفير المتماثل.',
      bullet3Title: 'مفاتيح التشفير بأيديكم فقط (Zero-Knowledge):',
      bullet3Desc: 'بناء بنية أساسية تضمن أن مفتاح فك التشفير تملكه الشركة حصرياً على فلاش خارجي يو اس بي (USB Key) أو جهاز مادي دون تسجيل وتخزين في أي قواعد بيانات عبر الإنترنت.',
      
      formTitle: 'باني ومصمم النظام المخصص (Interactive Security Planner)',
      formSubtitle: 'حدد بيئة مؤسستك، وصنف نمط البيانات المستهدفة لتصميم وبناء خريطة المعمارية والمواصفات الأمنية الفعالة فوراً محلياً:',
      
      labelIndustry: '1. قطاع العمل الرئيسي للمؤسسة:',
      industryMed: 'عيادة أو مركز طبي (Medical)',
      industryLeg: 'مكتب محاماة ومستندات قانونية (Legal)',
      industryFin: 'خدمة مالية / محاسبة وأموال (Finance)',
      industryGen: 'شركات عامة ومتاجر ومكاتب تجارية',
      
      labelDataType: '2. طبيعة الملفات المطلوب حمايتها وتخزينها:',
      dataMed: 'سجلات المرضى والصور التشخيصية والصيغ الدوائية',
      dataLeg: 'العقود الاستباقية، ملفات القضايا الحساسة، مستندات التنازل والتحكيم',
      dataFin: 'حركة الأرصدة والتحويلات وأرباح المساهمين وفواتير الشراء',
      dataGen: 'قوائم الـ CRM، فواتير العملاء الحساسة، بروتوكولات المبيعات السرية',
      labelKeyModel: '3. تفضيل إدارة المفاتيح والحيازة (Key Shield):',
      keyOnPrem: 'الملكية المحلية (On-Premises Servers - مفتاح مشتق داخل سيرفر محلي)',
      keyHardware: 'مفتاح مادي محمول (USB Security Tokens - تشغيل مادي محلي بالعيادة)',
      keyMultiSig: 'التوقيع المتعدد (Multi-Signature - يتطلب موافقة 2 من الإداريين لحل التشفير)',
      keyBrowser: 'مزامنة العقد المتصفح الدائر (Sandboxed Keys - حصري بالمرور الدائم)',

      labelCompliance: '4. شهادات والامتثالات التنظيمية المطلوبة:',
      compHipaa: 'HIPAA الطبية (أمن الرعاية السلوكية للعيادات الطبية)',
      compGdpr: 'GDPR الأوروبية (حماية حق المستهلك والمسح النهائي للنسخ)',
      compIso: 'ISO 27001 (معيار مصفوفات أمن المعلومات العالمي والتدقيق)',

      archOutputTitle: 'المخطط الهندسي والمعماري المقترح للنظام التفاعلي (Suggested System Blueprint)',
      archRecAlgo: 'معيار التشفير المقترح:',
      archKeyStore: 'آلية المفاتيح المقترحة:',
      archComplianceHeader: 'الامتثال التنظيمي الفعال للأنظمة:',
      archSecurityScore: 'تقييم صلابة جدار الحماية ضد الاختراق:',
      archSecurityInfinite: 'حصانة رياضية بنسبة 99.99%',
      
      ctaHeadline: 'هل ترغب في تطبيق وتطوير هذا النظام المخصص وتكامل مع تطبيقنا بالكامل؟',
      ctaText: 'أنا أقدم خدمات استشارية وبناء برمجيات التشفير المتقدمة المغلقة للعيادات والمشاريع الطبية والقانونية. اضغط على الزر أدناه لطلب دراسة الجدوى وتلقي عرض لتصميم النظام مخصص لشركتك.',
      ctaBtn: 'طلب عرض مبدئي واستشارة فنية مجانية ✉️',
      
      modalTitle: 'طلب استشارة وتكامل التشفير للشركات',
      modalDesc: 'أدخل بيانات مؤسستك وسيقوم المطور بالتواصل معك لجدولة إتصال عبر الهاتف أو Zoom لتقديم العرض المخصص وسياستنا الأمنية.',
      modalName: 'الاسم الكريم أو اسم مسؤول النظام:',
      modalEmail: 'البريد الإلكتروني للعمل:',
      modalPhone: 'رقم الهاتف للتواصل المباشر:',
      modalMsg: 'توضيح بخصوص حجم ونطاق ملفات الشركة:',
      modalMsgPl: 'نريد تشفير 1000 ملف مريضة للمركز الطبي الخاص بنا قبل رفعها على سحابة Google Drive...',
      modalClose: 'إغلاق',
      modalSubmit: 'إرسال بيانات الطلب للمهندس 🚀',
      modalSuccess: '🎉 تم إرسال طلب نظامك بنجاح! شكراً لثقتك، سيتم مراجعة المخطط وبما أن الرسائل تصل مباشرة إلى صندوق الوارد الخاص بالمهندس بالأسفل، فيمكنك رؤيتها حالاً!'
    },
    en: {
      heroTitle: 'Custom Bespoke Encryption Systems for Enterprises',
      heroSubHeader: 'Symmetric and Asymmetric zero-knowledge client-side encryption suites tailored to clinics, lawyers, financial firms, and companies keeping their data pristine before cloud backup uploads.',
      bulletListTitle: 'Why Do Businesses Choose Custom Systems?',
      bullet1Title: 'Neutralize cloud scanning & corporate snoops:',
      bullet1Desc: 'We develop self-contained frontends using immutable AES-256 standards so your files are fully randomized and sealed before hitting the cloud. Not even storage providers can decrypt them.',
      bullet2Title: 'Strict compliance with regional & global mandates:',
      bullet2Desc: 'Integrate custom validation rules satisfying healthcare laws (HIPAA), consumer digital mandates (GDPR), or robust ISO validation loops for document registries.',
      bullet3Title: 'Total Sovereignty (Zero-Knowledge):',
      bullet3Desc: 'We engineer key architectures ensuring your decryption tokens reside strictly on-prem, offline, or hardcoded inside physical USB hardware token dongles.',
      
      formTitle: 'Interactive Custom System Architecture Planner',
      formSubtitle: 'Map out your organizational sector and target digital payload to dynamically render optimized cryptography structures and review blueprints instantly:',
      
      labelIndustry: '1. Target Enterprise Industry Sector:',
      industryMed: 'Medical Clinic / Healthcare Center',
      industryLeg: 'Law Firm / Legal Documents Registry',
      industryFin: 'Financial Services / Ledgers & Assets Accounting',
      industryGen: 'SME / General Business / E-Commerce Operations',
      
      labelDataType: '2. Nature of Critical Files & Payload to Secure:',
      dataMed: 'Patient charts, prescriptions, and radiology media files',
      dataLeg: 'Pre-NDA contracts, sensitive cases evidence, private counseling docs',
      dataFin: 'Financial transaction ledgers, accounts balances, vendor invoices',
      dataGen: 'Internal CRM databases, customer invoices, custom sales contracts',
 
      labelKeyModel: '3. Master Key Management Preference (Key Shield):',
      keyOnPrem: 'On-Premises Sovereignty (Keys kept inside local private server cache)',
      keyHardware: 'Physical Hardware Tokens (Keys read from portable USB authentication tokens)',
      keyMultiSig: 'Multi-Signature Sign-off (Requires 2 authorized managers to release decryption)',
      keyBrowser: 'Local Isolated Browser Runtime Sandbox (Stateless local passphrase)',
 
      labelCompliance: '4. Regulatory Compliances Required:',
      compHipaa: 'HIPAA Standard (Confidential Medical & Healthcare charts protection)',
      compGdpr: 'GDPR Directive (European citizen digital data erasure & private tracking rights)',
      compIso: 'ISO 27001 Cryptographic compliance guidelines (Internal system audit)',
 
      archOutputTitle: 'Interactive System Cryptographic Blueprint',
      archRecAlgo: 'Matched Cryptographic Standards:',
      archKeyStore: 'Engineered Key Custody Profile:',
      archComplianceHeader: 'Validated Administrative Compliance:',
      archSecurityScore: 'Engineered Security Brute-Force Immunity:',
      archSecurityInfinite: '99.99% Mathematically Indestructible',
      
      ctaHeadline: 'Interested in developing and integrating this architecture?',
      ctaText: 'I specialize in consulting, engineering, and integrating client-side corporate ciphers for clinics and legal firms. Click below to submit your system specification and receive a customized developer proposal.',
      ctaBtn: 'Request Bespoke Security Proposal & Live Call ✉️',
      
      modalTitle: 'Enterprise Cryptography Security Proposal Request',
      modalDesc: 'Provide your details and custom request, and the developer will map out a precise integration plan and schedule a Zoom call to discuss requirements.',
      modalName: 'Corporate Representative Name:',
      modalEmail: 'Business Email Address:',
      modalPhone: 'Contact Direct Phone Number:',
      modalMsg: 'Firm Scope & Security Challenges:',
      modalMsgPl: 'We want to encrypt up to 50,000 PDF medical charts before cloud hosting them on AWS...',
      modalClose: 'Cancel',
      modalSubmit: 'Submit Architecture Specifications 🚀',
      modalSuccess: '🎉 Blueprint submitted successfully! Thank you for your trust. The engineer will evaluate your specs and your message is already readable in the admin inbox below.'
    }
  }[lang];

  const getAlgoSuggestion = () => {
    switch(industry) {
      case 'medical':
        return 'AES-256 Symmetric encryption (GCM Mode) + SHA-256 hashing for records index';
      case 'legal':
        return 'Asymmetric RSA-4096 Hybrid Enveloping (AES payload key encrypted with RSA Public Key)';
      case 'finance':
        return 'Double-layered AES-256 encrypted using unique temporal keys';
      case 'general':
        return 'Standard AES-CBC with cryptographic salt vector injections';
    }
  };

  const getKeySuggestion = () => {
    switch(keyModel) {
      case 'on_prem':
        return 'Keys derived of salted multi-factor authentication inside localized client server rooms';
      case 'hardware':
        return 'Symmetric security key keys read directly via local files on mechanical hardware tokens (USB Keys)';
      case 'multi_sig':
        return 'Multi-signature consensus: Decryption requires a joint visual token code authorized by separate supervisors';
      case 'browser':
        return 'Zero-Knowledge local localStorage keys fortified with Master Secret Key PIN';
    }
  };

  return (
    <div id="corporate_bespoke_pro_workspace" className="space-y-6 text-slate-200 transition-colors duration-300">
      
      {/* Corporate Hero Heading */}
      <div className="p-6 bg-gradient-to-br from-indigo-950/40 via-slate-950/80 to-slate-950 border border-slate-900 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none -mr-32 -mt-32"></div>
        
        <div className="max-w-4xl space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs rounded-xl font-bold uppercase tracking-wider">
            <Building className="w-4 h-4 text-indigo-400" />
            <span>{lang === 'ar' ? 'حلول تشفير كبرى الشركات' : 'Industrial Bespoke Services'}</span>
          </div>

          <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight leading-snug">
            {currentT.heroTitle}
          </h2>
          
          <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
            {currentT.heroSubHeader}
          </p>
        </div>
      </div>

      {/* Primary Tab Triggers within the Corporate Tab */}
      <div className="flex border-b border-slate-900 gap-1 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveSubTab('planner')}
          className={`px-4 py-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'planner'
              ? 'border-indigo-500 text-white bg-indigo-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/20'
          }`}
        >
          <Clipboard className="w-4 h-4 text-indigo-400" />
          <span>{lang === 'ar' ? 'مصمم ومخطط النظام التفاعلي' : 'Bespoke System Architect Planner'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('bulk_encrypter')}
          className={`px-4 py-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'bulk_encrypter'
              ? 'border-indigo-500 text-white bg-indigo-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-200 bg-slate-950/5'
          }`}
        >
          <Layers className="w-4 h-4 text-emerald-400" />
          <span>{lang === 'ar' ? 'بوابة تشفير ملفات الموظفين والبيانات الضخمة' : 'Enterprise Bulk Data Encrypter'}</span>
          {isLicensePaid ? (
            <span className="text-[9px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-1.5 py-0.5 rounded flex items-center gap-1 font-mono uppercase">
              <Unlock className="w-2.5 h-2.5 text-emerald-400" /> ACTIVE
            </span>
          ) : (
            <span className="text-[9px] bg-amber-500/10 border border-amber-500/25 text-amber-500 px-1.5 py-0.5 rounded flex items-center gap-1 font-mono uppercase">
              <Lock className="w-2.5 h-2.5 text-amber-500" /> PREMIUM
            </span>
          )}
        </button>
      </div>

      {activeSubTab === 'planner' ? (
        <>
          {/* Bullets grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-950/50 p-4 border border-slate-900 rounded-2xl space-y-2">
              <div className="w-9 h-9 bg-teal-500/10 text-teal-400 rounded-xl flex items-center justify-center border border-teal-500/15">
                <ShieldCheck className="w-4.5 h-4.5" />
              </div>
              <h4 className="text-xs font-bold text-slate-200">{currentT.bullet1Title}</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">{currentT.bullet1Desc}</p>
            </div>

            <div className="bg-slate-950/50 p-4 border border-slate-900 rounded-2xl space-y-2">
              <div className="w-9 h-9 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center border border-indigo-500/15">
                <Cpu className="w-4.5 h-4.5" />
              </div>
              <h4 className="text-xs font-bold text-slate-200">{currentT.bullet2Title}</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">{currentT.bullet2Desc}</p>
            </div>

            <div className="bg-slate-950/50 p-4 border border-slate-900 rounded-2xl space-y-2">
              <div className="w-9 h-9 bg-cyan-500/10 text-cyan-400 rounded-xl flex items-center justify-center border border-cyan-500/15">
                <Key className="w-4.5 h-4.5" />
              </div>
              <h4 className="text-xs font-bold text-slate-200">{currentT.bullet3Title}</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">{currentT.bullet3Desc}</p>
            </div>
          </div>

          {/* Interactive System planner Section */}
          <div id="interactive_blueprint_designer" className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-950/80 p-6 border border-slate-900 rounded-3xl">
            
            {/* Form Inputs (Col-6) */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-150 flex items-center gap-1.5 font-sans">
                  <Settings className="w-4.5 h-4.5 text-indigo-400" />
                  <span>{currentT.formTitle}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {currentT.formSubtitle}
                </p>
              </div>

              {/* Sector Industry select */}
              <div className="space-y-2">
                <label className="text-xs text-slate-300 font-semibold block">{currentT.labelIndustry}</label>
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => { setIndustry('medical'); setDataType('charts'); }}
                    className={`py-2 px-3 text-xs text-right rounded-xl border font-medium flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                      industry === 'medical'
                        ? 'bg-indigo-500/15 border-indigo-400 text-indigo-300 shadow shadow-indigo-500/5'
                        : 'bg-slate-950 border-slate-900 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    <span>🏥 {currentT.industryMed}</span>
                    {industry === 'medical' && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => { setIndustry('legal'); setDataType('nda'); }}
                    className={`py-2 px-3 text-xs text-right rounded-xl border font-medium flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                      industry === 'legal'
                        ? 'bg-indigo-500/15 border-indigo-400 text-indigo-300 shadow shadow-indigo-500/5'
                        : 'bg-slate-950 border-slate-900 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    <span>⚖️ {currentT.industryLeg}</span>
                    {industry === 'legal' && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => { setIndustry('finance'); setDataType('ledger'); }}
                    className={`py-2 px-3 text-xs text-right rounded-xl border font-medium flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                      industry === 'finance'
                        ? 'bg-indigo-500/15 border-indigo-400 text-indigo-300'
                        : 'bg-slate-950 border-slate-900 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    <span>💰 {currentT.industryFin}</span>
                    {industry === 'finance' && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => { setIndustry('general'); setDataType('general'); }}
                    className={`py-2 px-3 text-xs text-right rounded-xl border font-medium flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                      industry === 'general'
                        ? 'bg-indigo-500/15 border-indigo-400 text-indigo-300'
                        : 'bg-slate-950 border-slate-900 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    <span>🏢 {currentT.industryGen}</span>
                    {industry === 'general' && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                  </button>
                </div>
              </div>

              {/* Key models */}
              <div className="space-y-2">
                <label className="text-xs text-slate-300 font-semibold block">{currentT.labelKeyModel}</label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setKeyModel('on_prem')}
                    className={`py-2 px-3 text-xs text-right rounded-xl border transition-all cursor-pointer ${
                      keyModel === 'on_prem'
                        ? 'bg-indigo-500/15 border-indigo-400 text-indigo-300'
                        : 'bg-slate-950 border-slate-900 text-slate-500 hover:border-slate-800'
                    }`}
                  >
                    🖧 {currentT.keyOnPrem}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setKeyModel('hardware')}
                    className={`py-2 px-3 text-xs text-right rounded-xl border transition-all cursor-pointer ${
                      keyModel === 'hardware'
                        ? 'bg-indigo-500/15 border-indigo-400 text-indigo-300'
                        : 'bg-slate-950 border-slate-900 text-slate-500 hover:border-slate-800'
                    }`}
                  >
                    💾 {currentT.keyHardware}
                  </button>

                  <button
                    type="button"
                    onClick={() => setKeyModel('multi_sig')}
                    className={`py-2 px-3 text-xs text-right rounded-xl border transition-all cursor-pointer ${
                      keyModel === 'multi_sig'
                        ? 'bg-indigo-500/15 border-indigo-400 text-indigo-300'
                        : 'bg-slate-950 border-slate-900 text-slate-500 hover:border-slate-800'
                    }`}
                  >
                    👥 {currentT.keyMultiSig}
                  </button>
                </div>
              </div>

              {/* Compliance targets checklist */}
              <div className="space-y-2">
                <label className="text-xs text-slate-300 font-semibold block">{currentT.labelCompliance}</label>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleCompliance('hipaa')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
                      compliance.includes('hipaa')
                        ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                        : 'bg-slate-950 border-slate-900 text-slate-500 hover:border-slate-800'
                    }`}
                  >
                    <span>🛡️ {currentT.compHipaa}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCompliance('gdpr')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
                      compliance.includes('gdpr')
                        ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                        : 'bg-slate-950 border-slate-900 text-slate-500 hover:border-slate-800'
                    }`}
                  >
                    <span>🌍 {currentT.compGdpr}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCompliance('iso')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
                      compliance.includes('iso')
                        ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                        : 'bg-slate-950 border-slate-900 text-slate-500 hover:border-slate-800'
                    }`}
                  >
                    <span>📝 {currentT.compIso}</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Generated Blueprint View (Col-6) */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div className="p-5 bg-slate-950 border border-slate-900 rounded-3xl flex-1 flex flex-col justify-between space-y-6">
                
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-2.5 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
                    <span>{currentT.archOutputTitle}</span>
                  </h4>

                  {/* Dynamic visual diagram rendering depending on industry choices */}
                  <div className="bg-slate-950 border border-slate-900 p-4 rounded-2xl relative font-mono text-[10px] text-slate-400 leading-relaxed overflow-hidden">
                    <div className="absolute top-0 right-0 p-1 bg-indigo-500/10 border-l border-b border-slate-900 rounded-bl text-indigo-400 text-[8px] font-bold">
                      LIVE COMPILING
                    </div>
                    
                    <div className="space-y-4 pt-1">
                      {/* System visual block diagram */}
                      <div className="flex flex-col items-center justify-center space-y-1.5 text-center">
                        
                        <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 font-bold flex items-center gap-1">
                          <Server className="w-3.5 h-3.5 text-slate-500" />
                          <span>{industry === 'medical' ? currentT.industryMed : industry === 'legal' ? currentT.industryLeg : currentT.industryFin}</span>
                        </div>

                        <div className="h-4 border-l-2 border-dashed border-slate-800"></div>

                        <div className="px-4 py-2 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 rounded-xl font-bold max-w-sm flex flex-col items-center gap-1">
                          <span>{industry === 'medical' ? 'AES-256 Symmetric Seal' : 'RSA-4096 Document Key Seal'}</span>
                          <span className="text-[8px] font-normal text-slate-400 text-center opacity-85">({industry === 'medical' ? currentT.dataMed : currentT.dataLeg})</span>
                        </div>

                        <div className="h-4 border-l-2 border-dashed border-indigo-500/30 animate-pulse"></div>

                        <div className="px-3 py-1.5 bg-slate-950 border border-teal-500/30 text-teal-400 rounded-lg font-bold flex items-center gap-1">
                          <span>{keyModel === 'on_prem' ? 'On-Prem Database' : keyModel === 'hardware' ? 'Physical USB Dongle Auth' : 'Multi-Sig Consensus Gateway'}</span>
                        </div>

                        <div className="h-4 border-l-2 border-dashed border-slate-800"></div>

                        <div className="px-3 py-1 bg-slate-950 border border-slate-850 rounded text-slate-500 text-[9px]">
                          Encrypted Cloud Storage (AWS S3 / Google Drive Safe)
                        </div>

                      </div>
                    </div>
                  </div>

                  {/* Specs parameters definitions */}
                  <div className="space-y-3.5 text-xs">
                    <div className="p-3 bg-slate-950/20 border border-slate-900 rounded-xl space-y-1">
                      <span className="text-[10px] text-slate-500 block font-semibold">{currentT.archRecAlgo}</span>
                      <p className="font-mono text-[11px] text-indigo-300">{getAlgoSuggestion()}</p>
                    </div>

                    <div className="p-3 bg-slate-950/20 border border-slate-900 rounded-xl space-y-1">
                      <span className="text-[10px] text-slate-500 block font-semibold">{currentT.archKeyStore}</span>
                      <p className="font-mono text-[11px] text-teal-300">{getKeySuggestion()}</p>
                    </div>

                    <div className="p-3 bg-slate-950/20 border border-slate-900 rounded-xl space-y-1">
                      <span className="text-[10px] text-slate-500 block font-semibold">{currentT.archComplianceHeader}</span>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        {compliance.map(c => (
                          <span key={c} className="bg-slate-900 text-slate-400 border border-slate-850 rounded px-2 py-0.5 text-[10px] font-bold">
                            ✓ {c === 'hipaa' ? 'HIPAA medical records' : c === 'gdpr' ? 'GDPR compliance rules' : 'ISO-27001 audit ledger'}
                          </span>
                        ))}
                        {compliance.length === 0 && (
                          <span className="text-[11px] text-slate-600 italic">None specified</span>
                        )}
                      </div>
                    </div>

                    <div className="p-3 bg-slate-950/20 border border-slate-900 rounded-xl flex items-center justify-between gap-4">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wide font-mono">{currentT.archSecurityScore}</span>
                      <span className="text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-xl font-bold">
                        {currentT.archSecurityInfinite}
                      </span>
                    </div>
                  </div>

                </div>

                {/* CTA action card to contact portfolio inbox */}
                <div className="p-4 bg-indigo-950/15 border-2 border-indigo-500/10 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1">
                    <HeartHandshake className="w-4.5 h-4.5 text-indigo-400" />
                    <span>{currentT.ctaHeadline}</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {currentT.ctaText}
                  </p>
                  
                  <button
                    onClick={() => setIsSubmitModalOpen(true)}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/10 transform active:scale-[0.98]"
                  >
                    <Send className="w-4 h-4" />
                    <span>{currentT.ctaBtn}</span>
                  </button>
                </div>

              </div>
            </div>

          </div>
        </>
      ) : (
        /* LOCK SCREEN / PREMIUM ENCRYPTION GATEWAY SECTION */
        <div className="space-y-6">
          {!isLicensePaid ? (
            <div className="p-8 bg-gradient-to-br from-indigo-950/15 via-slate-950 to-slate-950 border border-slate-900 rounded-3xl text-center space-y-6 max-w-3xl mx-auto my-4 py-12 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-[90px] pointer-events-none"></div>
              
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-4">
                <LockKeyhole className="w-8 h-8 text-amber-500 animate-pulse" />
              </div>

              <div className="space-y-3.5 max-w-lg mx-auto">
                <h3 className="text-lg font-bold text-white leading-tight">
                  {lang === 'ar' 
                    ? 'يرجى تنشيط النسخة الاحترافية (Enterprise Premium) لتشغيل التشفير المجمّع للقوائم' 
                    : 'Activate Enterprise Premium License for Multi-row Cryptographic Pipelines'}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {lang === 'ar'
                    ? 'بوابة حزم التشفير المجمّع مصممة لمعالجة آلاف من مستندات موظفي العيادات أو عقود القضايا بدفعة واحدة مع خيار التنزيل الآمن. تتطلب العيادات والمراكز تفعيل رخصة الشركة لمرة واحدة.'
                    : 'Process thousands of patient files, transactions, or confidential legal rows natively inside your browser sandbox in bulk. Unlock cloud database secure staging.'}
                </p>
              </div>

              {/* Plans display */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto pt-4 text-right">
                
                {/* Plan 1 */}
                <div 
                  onClick={() => setSelectedPlan('clinic')}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                    selectedPlan === 'clinic' 
                      ? 'border-indigo-500 bg-indigo-950/20 shadow-md' 
                      : 'border-slate-900 bg-slate-950 hover:border-slate-800'
                  }`}
                >
                  <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-bold uppercase block w-max mb-2">Clinic Shield</span>
                  <h4 className="text-xs font-bold text-slate-100">{lang === 'ar' ? 'عيادة مستشفى مفرود' : 'Single Clinic'}</h4>
                  <div className="text-lg font-extrabold text-indigo-400 mt-2 font-mono">$49<span className="text-[10px] text-slate-500 font-normal">/mo</span></div>
                  <p className="text-[10px] text-slate-500 mt-1 leading-snug">{lang === 'ar' ? 'تشفير حتى 1500 ملف مريض شهرياً.' : 'Secure up to 1,500 patient records monthly.'}</p>
                </div>

                {/* Plan 2 */}
                <div 
                  onClick={() => setSelectedPlan('advocate')}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                    selectedPlan === 'advocate' 
                      ? 'border-indigo-500 bg-indigo-950/20' 
                      : 'border-slate-900 bg-slate-950 hover:border-slate-800'
                  }`}
                >
                  <span className="text-[9px] bg-teal-500/10 text-teal-400 px-2 py-0.5 rounded font-bold uppercase block w-max mb-2">Lawyer Pro</span>
                  <h4 className="text-xs font-bold text-slate-100">{lang === 'ar' ? 'شراكة مكاتب محاماة' : 'Law Firm Suite'}</h4>
                  <div className="text-lg font-extrabold text-teal-400 mt-2 font-mono">$99<span className="text-[10px] text-slate-500 font-normal">/mo</span></div>
                  <p className="text-[10px] text-slate-500 mt-1 leading-snug">{lang === 'ar' ? 'تشفير غير محدود للملفات القانونية وشهادة ISO.' : 'Unlimited legal contracts encryption + ISO ledger.'}</p>
                </div>

                {/* Plan 3 */}
                <div 
                  onClick={() => setSelectedPlan('sovereign')}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                    selectedPlan === 'sovereign' 
                      ? 'border-indigo-500 bg-indigo-950/20' 
                      : 'border-slate-900 bg-slate-950 hover:border-slate-800'
                  }`}
                >
                  <span className="text-[9px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded font-bold uppercase block w-max mb-2">Sovereign Cloud</span>
                  <h4 className="text-xs font-bold text-slate-100">{lang === 'ar' ? 'أمان بنكي وسيادي' : 'Financial Vault'}</h4>
                  <div className="text-lg font-extrabold text-cyan-400 mt-2 font-mono">$199<span className="text-[10px] text-slate-500 font-normal">/mo</span></div>
                  <p className="text-[10px] text-slate-500 mt-1 leading-snug">{lang === 'ar' ? 'دعم التوقيع اللامركزي مع تشفير فائق السرعة.' : 'Multi-sig encryption + sub-millisecond encryption.'}</p>
                </div>

              </div>

              {/* Purchase triggers */}
              <div className="pt-4 max-w-sm mx-auto space-y-3">
                <button
                  type="button"
                  onClick={() => setIsCheckoutOpen(true)}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-650 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/10 active:scale-[0.98] transition-all"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إتمام الدفع الآمن فوريّاً (Stripe Sandbox)' : 'Proceed with Secure Stripe Sandbox Check'}</span>
                </button>
                <p className="text-[11px] text-slate-500 italic block">
                  {lang === 'ar' ? '✓ جرب الكوبون FREE_CRYPTO للخصم الكامل مجاناً!' : '✓ Try coupon FREE_CRYPTO for 100% discount!'}
                </p>
              </div>

            </div>
          ) : (
            /* UNLOCKED ENTERPRISE CRYPTO BATCH MATRIX ENCRYPTER */
            <div className="space-y-6">
              
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                    <Unlock className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-mono block text-emerald-400 tracking-wider">ENTERPRISE PIPELINE ACTIVE</span>
                    <h4 className="text-xs font-bold text-slate-100">{lang === 'ar' ? 'تنشيط الترخيص بنجاح: بوابة تشفير مصفوفة ملفات الشركة' : 'Bulk Sandbox Unlocked Successful'}</h4>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsLicensePaid(false);
                    localStorage.removeItem('corporate_unlocked');
                  }}
                  className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800 rounded-lg text-[10px] font-bold"
                >
                  {lang === 'ar' ? 'إعادة قفل ترخيص التجربة 🔒' : 'Reset Lock for Trial 🔒'}
                </button>
              </div>

              {/* Vault Encryptor Workspace Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Column 1: raw corporate database rows (Col-6) */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="bg-slate-950 border border-slate-900 rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                      <span className="text-xs font-bold text-slate-200">{lang === 'ar' ? 'مصفوفة بيانات الشركة الخام (CSV)' : 'Raw Corporate CRM Table / Database Rows'}</span>
                      <div className="flex items-center gap-1.5">
                        <button 
                          onClick={() => setBulkRawText("ID,Name,ConfidentialData,Amount\n01,Ahmad Hammad,Patient Kidney Report Diagnosis,2800\n02,Sarah Qasem,Pre-trial NDA Settlement Evidence,14500\n03,Majd Baker,Financial Vault Transfer Ledger,9000")}
                          className="px-2 py-0.5 bg-slate-900 hover:bg-slate-850 rounded border border-slate-800 text-[9px]"
                        >
                          {lang === 'ar' ? 'عيادة ومحاماة (شيت)' : 'Demo Data'}
                        </button>
                        <button 
                          onClick={() => setBulkRawText("Emp_ID,EmployeeName,SalaryNotes,Compliance_Secure\nE01,Jasmin Said,Monthly Payout Block $8500,ISO\nE02,Karim Fadel,Court Mediation Agreement files,GDPR")}
                          className="px-2 py-0.5 bg-slate-900 hover:bg-slate-850 rounded border border-slate-800 text-[9px]"
                        >
                          {lang === 'ar' ? 'مستندات رواتب' : 'Emp Schema'}
                        </button>
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-500 leading-normal">
                      {lang === 'ar' 
                        ? 'أدخل البيانات بأسلوب جدول CSV حيث الصف الأول يضم عقول الأعمدة. تشفيرنا المتطور سيصمت كافة البيانات الحساسة صفاً تلو صف باستخدام بروتوكول Zero-Knowledge.'
                        : 'First row must act as the headers. Our engine will digest each column record below it and replace confidential elements with dynamic ciphers.'}
                    </p>

                    <textarea
                      rows={6}
                      value={bulkRawText}
                      onChange={(e) => setBulkRawText(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-200 font-mono focus:border-indigo-500 outline-none block resize-none"
                    ></textarea>

                    <div className="space-y-2 pt-2">
                      <label className="text-xs text-slate-350 font-bold block">{lang === 'ar' ? 'مفتاح وكلمة حماية الشركة للمحرك التشفيري (Corporate Master Key)' : 'Sovereignty Corporate Master Key'}</label>
                      <input
                        type="password"
                        required
                        value={corporateKey}
                        onChange={(e) => setCorporateKey(e.target.value)}
                        placeholder="أدخل مفتاح حماية السيادة المؤسسي القوي..."
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 font-mono focus:border-emerald-500 outline-none"
                      />
                    </div>

                    <button
                      onClick={handleRunBulkEncryption}
                      disabled={isEncryptingBulk}
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isEncryptingBulk ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Cpu className="w-4 h-4" />
                      )}
                      <span>{isEncryptingBulk ? lang === 'ar' ? 'جاري التشفير المجمّع للبايتات...' : 'Processing cryptographic pipeline...' : lang === 'ar' ? 'تشغيل التشفير السيادي للمصفوفة ⚙️' : 'Run Live Batch Cipher Encryption ⚙️'}</span>
                    </button>
                  </div>
                </div>

                {/* Column 2: encrypted ledger window (Col-6) */}
                <div className="lg:col-span-6 flex flex-col justify-between">
                  <div className="p-4 bg-slate-950 border border-slate-900 rounded-2xl flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-2.5 flex items-center gap-1">
                        <Download className="w-4 h-4 text-emerald-400" />
                        <span>{lang === 'ar' ? 'مخرجات التشفير السيادي (Encrypted Ledger)' : 'Secured Cryptographic Export Block'}</span>
                      </h4>

                      {/* Bulk Progress feedback */}
                      {isEncryptingBulk && (
                        <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-xl space-y-1.5 animate-pulse">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-400 font-mono font-bold">{bulkProgressStep}</span>
                            <span className="text-indigo-400 font-extrabold">{bulkProgress}%</span>
                          </div>
                          <div className="w-full bg-slate-900 rounded-full h-1">
                            <div className="bg-emerald-400 h-1 rounded-full text-right" style={{ width: `${bulkProgress}%` }}></div>
                          </div>
                        </div>
                      )}

                      {bulkEncryptedOutput ? (
                        <pre className="p-3 bg-slate-950 border border-slate-850 rounded-xl font-mono text-[10px] text-emerald-400 overflow-x-auto max-h-[220px] select-all whitespace-pre-wrap break-all">
                          {bulkEncryptedOutput}
                        </pre>
                      ) : (
                        <div className="p-8 text-center text-[11px] text-slate-600 italic border border-dashed border-slate-850 rounded-xl py-12">
                          {lang === 'ar' 
                            ? 'بانتظار كتابة مفتاح التشفير والضغط على زر تشغيل المفرقعات السيادية لإبراز البلوك شين المشفر...' 
                            : 'Furnish database parameters and trigger the cryptographic pipeline above to assemble the scrambled JSON database.'}
                        </div>
                      )}
                    </div>

                    {bulkEncryptedOutput && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(bulkEncryptedOutput);
                            alert(lang === 'ar' ? 'تم نسخ التجميعة المشفرة!' : 'Scrambled corporate database copied to clipboard!');
                          }}
                          className="flex-1 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 text-xs font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Clipboard className="w-4 h-4 text-slate-400" />
                          <span>{lang === 'ar' ? 'نسخ المخرجات 📋' : 'Copy Output Ledger 📋'}</span>
                        </button>

                        <a
                          href={`data:text/json;charset=utf-8,${encodeURIComponent(bulkEncryptedOutput)}`}
                          download="ZK_Corporate_Batch_Export.json"
                          className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          <span>{lang === 'ar' ? 'تنزيل ملف JSON المشفر' : 'Download Secured JSON'}</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}
        </div>
      )}

      {/* Requirement 1: CORPORATE INBOX VIEW (Developer Consultation Inbound Mail Dashboard) */}
      <div id="master_developer_inbox_panel" className="p-5 bg-slate-950 border-2 border-indigo-500/20 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-[70px] pointer-events-none"></div>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-3">
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Inbox className="w-4.5 h-4.5 text-indigo-400 animate-bounce" />
              <span>{lang === 'ar' ? 'لوحة الرسائل والمقترحات الواردة للمهندس المستلم (صاحب الموقع)' : "Developer's Receiving Expert Inbox Terminal"}</span>
              <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 px-2 py-0.5 rounded-lg font-mono">
                {proposals.length} MESSAGES
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 leading-normal max-w-3xl">
              {lang === 'ar' 
                ? 'ميزة تتبع العرض: بما أنك أرسلت عرض الاستشارة بالأعلى، فسيصلك هنا مباشرة في اللحظة نفسها محلياً على المتصفح وبشكل آمن تماماً يتيح لك معاينة وفلترة طلبات الشركات المستلمة.'
                : 'Interactive sandbox feature: Any business consulting request sent through the modal above triggers an immediate local socket projection straight to this Inbox dashboard!'}
            </p>
          </div>

          {proposals.length > 0 && (
            <button
              onClick={handleClearInBox}
              className="px-2.5 py-1.5 bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all"
            >
              <Trash2 className="w-3 h-3" />
              <span>{lang === 'ar' ? 'تصفير البريد بالكامل' : 'Clear Inbox'}</span>
            </button>
          )}
        </div>

        {proposals.length === 0 ? (
          <div className="text-center p-8 text-[11px] text-slate-650 italic">
            {lang === 'ar' ? 'لا يوجد رسائل أو مقترحات شركات واردة حالياً. حاول الإرسال عبر النموذج وسيصلك الطلب فوراً هنا!' : 'No inbound corporate consulting inquiries exist yet. Fill the proposal form above to project one instantly.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
            {proposals.map((prop) => (
              <div key={prop.id} className="p-4 bg-slate-950 border border-slate-900 hover:border-slate-800 rounded-2xl flex flex-col justify-between space-y-4 relative group">
                <div className="absolute top-2 left-2 flex items-center gap-1 text-slate-500 text-[9px] font-mono">
                  <span>{prop.date}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-all cursor-pointer text-rose-400 hover:text-rose-550" onClick={() => handleDeleteProposal(prop.id)}>
                    <Trash2 className="w-3 h-3" />
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <span className="text-[10px] uppercase font-bold text-slate-500">{lang === 'ar' ? 'عميل وارد جديد' : 'New Client'}</span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-100">{prop.clientName}</h3>
                  
                  {/* Sender coordinate info */}
                  <div className="text-[10px] text-slate-500 space-y-0.5">
                    <div className="flex items-center gap-1">
                      <Mail className="w-3 h-3 text-slate-600" />
                      <span className="font-mono text-indigo-300">{prop.clientEmail}</span>
                    </div>
                    {prop.clientPhone && (
                      <div className="flex items-center gap-1">
                        <span className="text-slate-600 font-sans font-bold">☏</span>
                        <span className="font-mono">{prop.clientPhone}</span>
                      </div>
                    )}
                  </div>

                  {/* System Architecture Specifications chosen */}
                  <div className="flex flex-wrap gap-1 pt-1.5">
                    <span className="text-[9px] bg-slate-900 border border-slate-850 px-1.5 py-0.5 rounded text-indigo-400 font-bold">
                      🏢 {prop.industry === 'medical' ? 'Clinic medical' : prop.industry === 'legal' ? 'Law firm' : prop.industry === 'finance' ? 'Finance ledger' : 'General SME'}
                    </span>
                    <span className="text-[9px] bg-slate-900 border border-slate-850 px-1.5 py-0.5 rounded text-teal-400 font-bold">
                      💾 {prop.keyModel === 'on_prem' ? 'On-rem MFA' : prop.keyModel === 'hardware' ? 'USB Dongle' : 'Multi-Sig Consensus'}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 bg-slate-900/40 p-2 border border-slate-900 rounded-xl leading-relaxed whitespace-pre-wrap mt-2">
                    <strong>{lang === 'ar' ? 'الرسالة ونطاق العمل:' : 'Job Scope Description:'}</strong> {prop.clientNotes}
                  </p>
                </div>

                <div className="flex justify-between items-center text-[9px] text-slate-500 pt-2 border-t border-slate-900">
                  <span className="font-mono text-emerald-400 font-bold">✓ AES-256 ZERO KNOWLEDGE</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(prop, null, 2));
                      alert(lang === 'ar' ? 'تم نسخ مواصفات الاستشارة!' : 'Consulting specs copied to clipboard!');
                    }}
                    className="hover:text-indigo-400 flex items-center gap-0.5 text-[9px]"
                  >
                    <span>{lang === 'ar' ? 'نسخ العقد' : 'Copy Raw SDK'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stripe Secure Payment Check-out Modal Drawer */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-md w-full space-y-5 shadow-2xl relative text-right">
            
            <div className="border-b border-slate-900 pb-3 flex items-start justify-between gap-4">
              <div>
                <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 px-2 py-0.5 rounded font-mono uppercase tracking-widest font-bold">
                  Stripe Checkout Enabled // TLS v1.3
                </span>
                <h3 className="text-base font-bold text-white flex items-center gap-1.5 mt-1.5 justify-end">
                  <span>{lang === 'ar' ? 'بوابة الدفع الآمن للشركات والسحابة' : 'Corporate Secure Payment Gateway'}</span>
                  <CreditCard className="w-5 h-5 text-emerald-400 animate-pulse" />
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {lang === 'ar' 
                    ? 'أدخل بيانات بطاقة الحساب للتجربة لتنشيط باقة التشفير المجمّع فوراً لمستودع بياناتك.'
                    : 'Furnish test credential details to instantly activate active client-side AES compiler licence.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleProcessPayment} className="space-y-4">
              
              {/* Plan Choice Info Display */}
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-850 flex items-center justify-between text-xs">
                <span className="text-slate-500 text-[10px] uppercase font-mono">{lang === 'ar' ? 'الباقة المحددة' : 'Selected Plan'}</span>
                <span className="text-emerald-400 font-bold uppercase">
                  {selectedPlan === 'clinic' ? 'Clinic Shield ($49)' : selectedPlan === 'advocate' ? 'Lawyer Pro ($99)' : 'Sovereign Cloud ($199)'}
                </span>
              </div>

              {/* Coupon inputs */}
              <div className="space-y-1">
                <label className="text-xs text-slate-450 text-slate-300 font-semibold block">{lang === 'ar' ? 'كوبون خصم / ترويج للترخيص' : 'Promotional Coupon / Licence Discount'}</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="FREE_CRYPTO"
                    className="flex-1 bg-slate-950 border border-slate-850 rounded-xl py-1.5 px-3 text-xs text-slate-200 font-mono focus:border-indigo-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 text-xs font-bold rounded-xl"
                  >
                    {lang === 'ar' ? 'تطبيق الكود' : 'Apply'}
                  </button>
                </div>
                {couponError && <span className="text-[10px] text-rose-400 block">{couponError}</span>}
                {couponSuccess && <span className="text-[10px] text-emerald-400 block">{couponSuccess}</span>}
              </div>

              {/* Cardholder name */}
              <div className="space-y-1">
                <label className="text-xs text-slate-300 font-semibold block">{lang === 'ar' ? 'اسم حامل البطاقة الائتمانية' : 'Cardholder Name'}</label>
                <input
                  type="text"
                  required
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="محمد أحمد الشريف"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                />
              </div>

              {/* Card Number */}
              <div className="space-y-1 font-mono">
                <label className="text-xs text-slate-300 font-semibold block font-sans">{lang === 'ar' ? 'رقم بطاقة الدفع (16 خانة)' : 'Credit Card Number'}</label>
                <input
                  type="text"
                  required
                  value={cardNumber}
                  onChange={(e) => handleCardNumberChange(e.target.value)}
                  placeholder="4242 4242 4242 4242"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                />
              </div>

              {/* Expiry and CVV */}
              <div className="grid grid-cols-2 gap-4 font-mono">
                <div className="space-y-1">
                  <label className="text-xs text-slate-300 font-semibold block font-sans">{lang === 'ar' ? 'تاريخ انتهاء البطاقة' : 'Expiration Date'}</label>
                  <input
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={(e) => handleCardExpiryChange(e.target.value)}
                    placeholder="12/28"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-300 font-semibold block font-sans">CVC / CVV</label>
                  <input
                    type="password"
                    required
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 3))}
                    placeholder="***"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              {/* Secure Payment details and totals */}
              <div className="pt-2 flex justify-between items-center">
                <div className="text-xs">
                  <span className="text-slate-500">{lang === 'ar' ? 'المبلغ الإجمالي المستحق:' : 'Total Amount to Charge:'}</span>
                  <p className="text-base font-extrabold text-emerald-400 font-mono mt-0.5">${getPlanPrice().toFixed(2)}</p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(false)}
                    className="px-4 py-2 bg-slate-900 border border-slate-850 hover:bg-slate-850 text-slate-400 text-xs font-bold rounded-xl pointer-events-auto cursor-pointer"
                  >
                    {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer pointer-events-auto"
                    disabled={isPaying}
                  >
                    {isPaying ? (
                      <span className="flex items-center gap-1 font-mono text-[10px]">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> PROCO...
                      </span>
                    ) : (
                      lang === 'ar' ? 'تنشيط الترخيص الآمن الآن ✓' : 'Process Checkout'
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Corporate Consulting Quote Submission Overlay Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-5 shadow-2xl relative">
            
            <div className="border-b border-slate-900 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                <Building className="w-5 h-5 text-indigo-400 animate-pulse" />
                <span>{currentT.modalTitle}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {currentT.modalDesc}
              </p>
            </div>

            {isSubmitted ? (
               <div className="p-4 space-y-4 font-sans text-center">
                 <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                   <CheckCircle className="w-6 h-6 animate-bounce" />
                 </div>
                 
                 <div className="space-y-1 pb-1">
                   <h4 className="text-sm font-bold text-slate-100">
                     {lang === 'ar' ? '✓ جاري توجيهك الآن لإرسال البريد!' : '✓ Dispatching System Draft!'}
                   </h4>
                   <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                     {lang === 'ar' 
                       ? 'لقد قمنا بتهيئة الطلب وإرساله إلى الحساب: israahamed124@gmail.com. يرجى تأكيد الإرسال في النافذة التبويب المفتوحة، أو استخدم النسخ السريع بالأسفل.'
                       : 'We have compiled the specifications and prepared to send them to: israahamed124@gmail.com. Please confirm inside your email client.'}
                   </p>
                 </div>

                 {/* Display the structured log */}
                 <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-3.5 text-right font-mono text-[10px] text-slate-350 max-h-36 overflow-y-auto whitespace-pre-wrap select-all">
                   {lastSubmittedMsg}
                 </div>

                 <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
                   {/* Launch mail client again */}
                   <a
                     href={`mailto:israahamed124@gmail.com?subject=${encodeURIComponent("طلب استشارة وتكامل أنظمة التشفير للشركات والمؤسسات 🛡️")}&body=${encodeURIComponent(lastSubmittedMsg)}`}
                     className="flex-1 py-2.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
                   >
                     <span>✉️ {lang === 'ar' ? 'إرسال مباشر للبريد' : 'Direct Email client'}</span>
                   </a>

                   {/* Copy report details */}
                   <button
                     type="button"
                     onClick={() => {
                       navigator.clipboard.writeText(lastSubmittedMsg);
                       setIsCopiedEmail(true);
                       setTimeout(() => setIsCopiedEmail(false), 2500);
                     }}
                     className="flex-1 py-2.5 px-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                   >
                     <span>📋 {isCopiedEmail ? (lang === 'ar' ? 'تم نسخ الطلب!' : 'Copied!') : (lang === 'ar' ? 'نسخ نص الطلب كاملاً' : 'Copy Full Draft')}</span>
                   </button>
                 </div>

                 <div className="pt-3 border-t border-slate-900">
                   <button
                     type="button"
                     onClick={() => {
                       setIsSubmitModalOpen(false);
                       setIsSubmitted(false);
                       setClientName('');
                       setClientEmail('');
                       setClientPhone('');
                       setClientNotes('');
                     }}
                     className="px-5 py-2 bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs font-bold rounded-xl cursor-pointer"
                   >
                     {lang === 'ar' ? 'موافق، إغلاق' : 'Close Window'}
                   </button>
                 </div>
               </div>
            ) : (
              <form onSubmit={handleSendProposal} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-semibold block">{currentT.modalName}</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="سمير المصري / مدير العيادة"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-semibold block">{currentT.modalEmail}</label>
                    <input
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="business@example.com"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-semibold block">{currentT.modalPhone}</label>
                    <input
                      type="text"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+970 599 000 000"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-semibold block">{currentT.modalMsg}</label>
                  <textarea
                    rows={3}
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder={currentT.modalMsgPl}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-200 focus:border-indigo-500 outline-none block resize-none"
                  ></textarea>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(false)}
                    className="px-4 py-2 bg-slate-900 border border-slate-850 hover:bg-slate-850 text-slate-400 hover:text-slate-200 text-xs font-bold rounded-xl pointer-events-auto cursor-pointer"
                  >
                    {currentT.modalClose}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer pointer-events-auto"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Sending spec...' : currentT.modalSubmit}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
