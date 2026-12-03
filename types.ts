
export enum AdTone {
  PROFESSIONAL = 'Professional (เป็นทางการ)',
  CREATIVE = 'Creative (สร้างสรรค์)',
  FUNNY = 'Funny (สนุกสนาน)',
  URGENT = 'Urgent (เร่งด่วน)',
  EMOTIONAL = 'Emotional (เน้นอารมณ์)'
}

export enum AdPlatform {
  FACEBOOK = 'Facebook',
  INSTAGRAM = 'Instagram',
  TIKTOK = 'TikTok',
  GOOGLE = 'Google Ads'
}

export interface AdCopy {
  headline: string;
  body: string;
  cta: string;
  hashtags: string[];
}

export interface GeneratedAd {
  id: string;
  productName: string;
  platform: AdPlatform;
  tone: AdTone;
  copy: AdCopy;
  imageUrl?: string;
  createdAt: number;
}
