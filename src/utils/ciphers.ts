import CryptoJS from 'crypto-js';
import { AlgorithmInfo } from '../types';

// Helper function to derive a number from a text key for Caesar Cipher
function getShiftFromText(key: string): number {
  if (!key) return 3;
  let total = 0;
  for (let i = 0; i < key.length; i++) {
    total += key.charCodeAt(i);
  }
  return total % 26 || 3;
}

// 1. Caesar Cipher
export function encryptCaesar(text: string, shiftKey: string): string {
  let shift = parseInt(shiftKey, 10);
  if (isNaN(shift)) {
    shift = getShiftFromText(shiftKey);
  }
  shift = ((shift % 26) + 26) % 26; // Normalise to [0, 25]

  return text
    .split('')
    .map((char) => {
      const code = char.charCodeAt(0);
      
      // English Uppercase (A-Z, 65-90)
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 + shift) % 26) + 65);
      }
      // English Lowercase (a-z, 97-122)
      if (code >= 97 && code <= 122) {
        return String.fromCharCode(((code - 97 + shift) % 26) + 97);
      }
      // Arabic Standard Range (0x0621 to 0x064A, representing 28 primary characters + extensions)
      if (code >= 1569 && code <= 1610) {
        const size = 1610 - 1569 + 1;
        return String.fromCharCode(((code - 1569 + shift) % size) + 1569);
      }
      return char;
    })
    .join('');
}

export function decryptCaesar(text: string, shiftKey: string): string {
  let shift = parseInt(shiftKey, 10);
  if (isNaN(shift)) {
    shift = getShiftFromText(shiftKey);
  }
  shift = ((shift % 26) + 26) % 26; // Normalise to [0, 25]
  const reverseShift = (26 - shift) % 26;

  return text
    .split('')
    .map((char) => {
      const code = char.charCodeAt(0);
      
      // English Uppercase (A-Z)
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 + reverseShift) % 26) + 65);
      }
      // English Lowercase (a-z)
      if (code >= 97 && code <= 122) {
        return String.fromCharCode(((code - 97 + reverseShift) % 26) + 97);
      }
      // Arabic Standard Range
      if (code >= 1569 && code <= 1610) {
        const size = 1610 - 1569 + 1;
        // In Arabic range of size 42, compute reverse correctly
        const arReverseShift = (size - (shift % size)) % size;
        return String.fromCharCode(((code - 1569 + arReverseShift) % size) + 1569);
      }
      return char;
    })
    .join('');
}

// 2. Vigenere Cipher
export function encryptVigenere(text: string, key: string): string {
  if (!key) return text;
  let keyIndex = 0;
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, 'A'); // Normalize map
  const keyLen = cleanKey.length || 1;

  return text
    .split('')
    .map((char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        const shift = cleanKey.charCodeAt(keyIndex % keyLen) - 65;
        keyIndex++;
        return String.fromCharCode(((code - 65 + shift) % 26) + 65);
      }
      if (code >= 97 && code <= 122) {
        const shift = cleanKey.charCodeAt(keyIndex % keyLen) - 65;
        keyIndex++;
        return String.fromCharCode(((code - 97 + shift) % 26) + 97);
      }
      return char;
    })
    .join('');
}

export function decryptVigenere(text: string, key: string): string {
  if (!key) return text;
  let keyIndex = 0;
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, 'A');
  const keyLen = cleanKey.length || 1;

  return text
    .split('')
    .map((char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        const shift = cleanKey.charCodeAt(keyIndex % keyLen) - 65;
        keyIndex++;
        return String.fromCharCode(((code - 65 - shift + 26) % 26) + 65);
      }
      if (code >= 97 && code <= 122) {
        const shift = cleanKey.charCodeAt(keyIndex % keyLen) - 65;
        keyIndex++;
        return String.fromCharCode(((code - 97 - shift + 26) % 26) + 97);
      }
      return char;
    })
    .join('');
}

// 3. Modern Ciphers encryption & decryption
export function encryptAES(text: string, key: string): string {
  if (!text) return '';
  return CryptoJS.AES.encrypt(text, key || 'default-fallback-key').toString();
}

export function decryptAES(ciphertext: string, key: string): string {
  if (!ciphertext) return '';
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, key || 'default-fallback-key');
    const decryptedText = bytes.toString(CryptoJS.enc.Utf8);
    if (!decryptedText && ciphertext) {
      throw new Error('فشل فك التشفير. المفتاح قد يكون خاطئاً.');
    }
    return decryptedText;
  } catch (error) {
    return '⚠️ خطأ في فك التجزئة: تأكد من إدخال مفتاح التشفير (Secret Key) الصحيح وبنية النص المشفر.';
  }
}

export function encryptDES(text: string, key: string): string {
  if (!text) return '';
  return CryptoJS.DES.encrypt(text, key || 'default-fallback-key').toString();
}

export function decryptDES(ciphertext: string, key: string): string {
  if (!ciphertext) return '';
  try {
    const bytes = CryptoJS.DES.decrypt(ciphertext, key || 'default-fallback-key');
    const decryptedText = bytes.toString(CryptoJS.enc.Utf8);
    if (!decryptedText && ciphertext) {
      throw new Error('فشل فك التشفير');
    }
    return decryptedText;
  } catch (error) {
    return '⚠️ خطأ في فك تشفير DES: رمز المرور غير صحيح أو البيانات تالفة.';
  }
}

// 4. One-Way hashing function
export function computeHashSHA256(text: string): string {
  if (!text) return '';
  return CryptoJS.SHA256(text).toString();
}

export function computeHashMD5(text: string): string {
  if (!text) return '';
  return CryptoJS.MD5(text).toString();
}

// Educational Database of Algorithms
export const ALGORITHMS: AlgorithmInfo[] = [
  {
    id: 'aes',
    nameAr: 'تشفير AES (معيار التشفير المتقدم)',
    nameEn: 'AES (Advanced Encryption Standard)',
    type: 'modern',
    securityLevelAr: 'عالي جداً (موصى به)',
    securityLevelEn: 'Very High (Recommended)',
    keyRequired: true,
    defaultKey: 'SafeKeySecure123',
    keyPlaceholderAr: 'أدخل مفتاح حماية قوي',
    keyPlaceholderEn: 'Enter secure master key',
    speedAr: 'فائق السرعة',
    speedEn: 'Ultra Fast',
    descriptionAr: 'يعتبر AES المعيار العالمي الأقوى والآمن لتشفير البيانات حالياً. تستخدمه الحكومات والمؤسسات المالية والمنصات العالمية كـ WhatsApp و Google لحماية الرسائل والملفات السرية بفضل هيكليته الحصينة ضد هجمات القوة الغاشمة (Brute Force).',
    descriptionEn: 'AES is currently the strongest and most secure global cryptographic standard. Adopted by governments, financial institutions, and global platforms like WhatsApp and Google to protect critical data due to its complete resilience against brute force attacks.',
    mechanismAr: 'يقوم بتقسيم البيانات إلى كتل حجم كل منها 128 بت، ويطبق عليها جولات مكثفة من العمليات الرياضية (الإزاحة، الاستبدال، وخلط الأعمدة) مع مفتاح بحجم (128 أو 192 أو 256 بت) بحيث يستحيل فك تشفيره نظرياً بدون المفتاح الصحيح.',
    mechanismEn: 'Divides stream data into 128-bit blocks, then executes successive mathematical operations (Byte substitution, Row shifting, Column mixing, Round key addition) with keys of size (128, 192, or 256 bits) making its reverse calculation practically impossible.',
  },
  {
    id: 'des',
    nameAr: 'تشفير DES (معيار تشفير البيانات)',
    nameEn: 'DES (Data Encryption Standard)',
    type: 'modern',
    securityLevelAr: 'متوسط الأمان',
    securityLevelEn: 'Legacy / Moderate',
    keyRequired: true,
    defaultKey: 'Legacy_Key',
    keyPlaceholderAr: 'مفتاح بطول 8 أحرف على الأقل',
    keyPlaceholderEn: 'Key of at least 8 chars',
    speedAr: 'سريع',
    speedEn: 'Fast',
    descriptionAr: 'كان DES معياراً قديماً لتشفير البيانات الحكومية الصادر عام 1977. مع تطور الحواسب الخارقة، تم اعتباره غير كافٍ للاستخدامات عالية الحساسية وحل مكانه تشفير AES، ولكنه ما يزال ملهماً لفهم آليات التشفير الحديث التكراري.',
    descriptionEn: 'DES was a former US government standard released in 1977. With the rise of high-performance supercomputers, its key space became vulnerable to brute-force, leading to its replacement by AES inside secure ledgers.',
    mechanismAr: 'يعمل على كتل بيانات بطول 64 بت باستخدام شبكة "فيستل" التبادلية على مدى 16 جولة تكرار رياضية. ولكن قصر طول مفتاح التشفير الفعلي (56 بت) يجعله عرضة للمسح والكسر بفضل العتاد الحديث خلال ساعات قليلة.',
    mechanismEn: 'Applies cryptographic iterations on 64-bit blocks using a symmetric Feistel structure across 16 algorithmic rounds. Its main vulnerability lies in its short effective key length of 56 bits, which can be easily brute-forced today.',
  },
  {
    id: 'caesar',
    nameAr: 'شفرة قيصر الكلاسيكية',
    nameEn: 'Caesar Cipher',
    type: 'classical',
    securityLevelAr: 'ضعيف (تعليمي)',
    securityLevelEn: 'Weak (Educational)',
    keyRequired: true,
    defaultKey: '3',
    keyPlaceholderAr: 'أدخل رقم الإزاحة (مثال: 3)',
    keyPlaceholderEn: 'Enter shift integer (e.g. 3)',
    speedAr: 'فائق السرعة',
    speedEn: 'Ultra Fast',
    descriptionAr: 'واحدة من أقدم الطرق التاريخية للتشفير، استخدمها الإمبراطور الروماني يوليوس قيصر لحماية رسائله الحربية. تعد هذه الطريقة ركيزة ممتازة لفهم فكرة الاستبدال في علم التشفير الكلاسيكي.',
    descriptionEn: 'One of the earliest and simplest historic monalphabetic substitution ciphers, used by Julius Caesar to protect key battle plans. It is an excellent educational foundation for modern substitution concepts.',
    mechanismAr: 'آلية بسيطة تعتمد على إزاحة كل حرف في النص بمقدار ثابت (الرقم المختار كمفتاح) إلى الأمام في الأبجدية. مثلاً مع إزاحة بمقدار 3، يتحول حرف A إلى D، وحرف B إلى E. ولأنه يحتوي على 25 خياراً فقط، فإن كسره مسألة ثوانٍ.',
    mechanismEn: 'Linearly shifts every character in the message forward by a fixed integer shift key within the alphabet sequence. For example, with a shift of 3, A becomes D. Having only 25 unique shift variants makes it extremely easy to hack.',
  },
  {
    id: 'vigenere',
    nameAr: 'شفرة فيجنير متعددة الألفبائية',
    nameEn: 'Vigenère Cipher',
    type: 'classical',
    securityLevelAr: 'ضعيف (تعليمي)',
    securityLevelEn: 'Weak (Educational)',
    keyRequired: true,
    defaultKey: 'SECRET',
    keyPlaceholderAr: 'اكتب كلمة المرور الأبجدية',
    keyPlaceholderEn: 'Enter alphabetic key word',
    speedAr: 'سريع',
    speedEn: 'Fast',
    descriptionAr: 'وصفت لقرون بأنها شفرة غير قابلة للكسر (le chiffre indéchiffrable). طُورّت في القرن السادس عشر كطريقة متقدمة على شفرة قيصر، حيث بدلاً من استخدام إزاحة ثابتة واحدة، تستخدم كلمة مفتاحية تغير مقدار الإزاحة من حرف لآخر.',
    descriptionEn: 'Hailed for centuries as the absolute unbroken substitution scheme (le chiffre indéchiffrable). Created in the 16th century, it improves on Caesar by utilizing a code word to produce variable shifts per letter.',
    mechanismAr: 'تستخدم مصفوفة أبجدية متجاورة وتربط حروف النص بـ حروف الكلمة المفتاحية. يتم التكرار الدوري للكلمة المفتاحية على طول الرسالة، بحيث يتم تشفير كل حرف وفقاً لقيمة الحرف المقابل له في الكلمة السرية.',
    mechanismEn: 'Links text characters to a repeating key word. Moving along the message, Vigenère maps each alphabet letter through lookups inside the Caesar alphabet shifted progressively based on corresponding characters from the key password.',
  },
  {
    id: 'sha256',
    nameAr: 'صيغة التجزئة SHA-256',
    nameEn: 'SHA-256 Hash Tool',
    type: 'hash',
    securityLevelAr: 'غير قابل للفك (بصمة رقمية)',
    securityLevelEn: 'Irreversible (Cryptographic Digest)',
    keyRequired: false,
    defaultKey: '',
    keyPlaceholderAr: 'لا يتطلب مفتاح تشفير (تشفير أحادي الاتجاه)',
    keyPlaceholderEn: 'No key required (One-way hash)',
    speedAr: 'فائق السرعة',
    speedEn: 'Ultra Fast',
    descriptionAr: 'مستأثرة بجدارة في عالم البلوكشين وتوليد العملات الرقمية وكلمات المرور المقارنة. SHA-256 ليست خوارزمية فك تشفير بل هي "توابع تجزئة أحادية الاتجاه" (Hash). تعطي بصمة فريدة بحجم ثابت لأي مدخل، يستحيل استرجاع النص الأصلي منها.',
    descriptionEn: 'The leading standard used in cryptography, blockchains, and password registers. SHA-256 is not a decryptable cipher but a secure one-way hash function. It converts variable length inputs into unique, irreversible outputs.',
    mechanismAr: 'تقوم بعمل تفتيت وتحويل للبيانات إلى قيمة رقمية مشفرة بطول 256 بت (64 حرف ست عشري). أي تغيير طفيف في حرف واحد بالمدخل يؤدي إلى تغيير جذري وشامل في ناتج التجزئة (تصاعب الانزلاق Avalanche Effect).',
    mechanismEn: 'Transforms text structures into a fixed-size 256-bit (64 hex characters) digital imprint. Changing just a single character in the input string completely shatters and scrambles the downstream result (the Avalanche effect).',
  },
  {
    id: 'md5',
    nameAr: 'التجزئة الرقمية MD5',
    nameEn: 'MD5 Message Digest',
    type: 'hash',
    securityLevelAr: 'غير قابل للفك (بصمة رقمية)',
    securityLevelEn: 'Irreversible (Checksum/Digest)',
    keyRequired: false,
    defaultKey: '',
    keyPlaceholderAr: 'لا يتطلب مفتاح تشفير (صيغة أحادية الاتجاه)',
    keyPlaceholderEn: 'No key required (One-way checksum)',
    speedAr: 'فائق السرعة',
    speedEn: 'Ultra Fast',
    descriptionAr: 'صيغة تجزئة قديمة أُطلقت عام 1991 للتحقق من سلامة وصلاحية الملفات المرفوعة من التلف والتعديل. حالياً، لم تعد تُستخدم لتخزين كلمات المرور الحساسة لوجود بعض الثغرات فيها (تصادم الهاشات)، لكنها تظل مرجعاً تعليمياً عظيماً ورقابة سريعة لسلامة النقل.',
    descriptionEn: 'A widely recognized legacy cryptographic checksum algorithm introduced in 1991 to inspect file download integrity. Although deprecated for sensitive passwords due to collision susceptibilities, it remains a robust learning tool.',
    mechanismAr: 'تضغط أي مدخلات عشوائية إلى سلسلة ذات طول ثابت يبلغ 128 بت (32 حرف ست عشري). ونظراً للمخاوف اللوجستية وتأثيرات التصادم، نستخدمها اليوم كبصمة رقمية سريعة للمقارنة الهيكلية فقط.',
    mechanismEn: 'Compresses any arbitrary stream payload down to a fixed statistical length of 128 bits (represented as a 32-character hexadecimal digest). Primarily used today to verify that files were received without data loss.',
  }
];
