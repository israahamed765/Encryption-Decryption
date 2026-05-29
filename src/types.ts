export type AlgorithmId = 'caesar' | 'vigenere' | 'aes' | 'des' | 'sha256' | 'md5';

export type AlgorithmType = 'classical' | 'modern' | 'hash';

export type Language = 'ar' | 'en';

export interface AlgorithmInfo {
  id: AlgorithmId;
  nameAr: string;
  nameEn: string;
  type: AlgorithmType;
  descriptionAr: string;
  descriptionEn: string;
  mechanismAr: string;
  mechanismEn: string;
  securityLevelAr: string;
  securityLevelEn: string;
  keyRequired: boolean;
  defaultKey: string;
  keyPlaceholderAr: string;
  keyPlaceholderEn: string;
  speedAr: string;
  speedEn: string;
}

export type AppTab = 'text' | 'file' | 'password' | 'education' | 'stego' | 'ghost' | 'keyring' | 'corporate';

export interface FileData {
  fileName: string;
  fileType: string;
  ciphertext: string;
}
