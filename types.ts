
export enum ShotType {
  FULL_BODY = 'full_body', // Step 2 (Front) & Step 6 (Variation)
  SIDE_BODY = 'side_body', // Legacy
  SIDE_30 = 'side_30',     // Step 4 (Side)
  BACK_BODY = 'back_body', // Step 5 (Back)
  COLOR_VIEW = 'color_view', // Step 3 (Color View)
  // Step 7 Deleted (Upper Body) -> Now DETAIL
  LIFESTYLE = 'lifestyle', // Step 8
  DETAIL = 'detail',       // Step 7
  PRODUCT_INFO = 'product_info', // Step 9
  SIZE_INFO = 'size_info', // Step 10
  // Step 12 Deleted (Closing Mood)
  TEXT_IMAGE = 'text_image', // Step 1
  MERGED = 'merged',
  EXPORT_SQUARE = 'export_square',
  EXPORT_PORTRAIT = 'export_portrait',
  PRODUCT_NAME = 'product_name', 
}

export enum FashionStyle {
  MODEL = 'MODEL',
  GHOST = 'GHOST',
  FLAT = 'FLAT',
  HANGER = 'HANGER',
  TORSO = 'TORSO',
}

export type ItemType = "top" | "bottom" | "set" | "acc" | "outer";

export interface GeneratedImage {
  id: string;
  url: string;
  type: ShotType;
  timestamp: number;
  variant: 'MAIN' | 'VARIATION' | 'INFO';
  label?: string; 
}

export interface DetailPoint {
  title: string;
  description: string;
}

export interface ProductDetails {
  brandLabel: string;
  productName: string;
  shortComment: string; 
  fabric: string;
  washingTip: string;
  madeIn: string;
  manufacturer: string; 
  asManager: string; 
  productionDate: string;
  season?: string; // Added for seasonal analysis
  specs: {
    stretch: string; 
    sheerness: string; 
    lining: string;    
    thickness: string; 
  };
  sizeInfo: {
    // Common
    totalLength: string;
    errorRange: string; 
    
    // Top & Outer
    shoulder?: string;
    chest?: string;
    sleeve?: string;
    armhole?: string; 

    // Bottom
    waist?: string;
    hip?: string;
    thigh?: string;
    hem?: string;
    rise?: string;
  };
  detailPoints: DetailPoint[]; 
}

export interface ColorVariantInput {
  id: string;
  file: File;
  colorName: string;
  generatedUrl?: string | null;
}

export interface DetailInput {
  id: string;
  file: File;
}

// Unified Detail Image State
export interface DetailImageItem {
  id: string;
  url: string; // Blob URL or Base64
  file?: File; // If uploaded manually
  isSelected: boolean;
}

export const STYLE_LABELS: Record<FashionStyle, string> = {
  [FashionStyle.MODEL]: "👗 모델컷",
  [FashionStyle.GHOST]: "🧊 3D 고스트",
  [FashionStyle.FLAT]: "🛏️ 바닥컷",
  [FashionStyle.HANGER]: "🧺 행거컷",
  [FashionStyle.TORSO]: "🧥 토르소컷",
};

export interface Pose {
  id: number;
  category: string;
  description: string;
  icon: string;      
  shortLabel: string; 
}

export interface Background {
  id: number;
  category: string;
  description: string;
  icon: string;      
  shortLabel: string; 
}

export interface ModelEthnicity {
  id: string;
  label: string;
  description: string;
  emoji: string;
}

export interface ModelAge {
  id: string;
  label: string;
  emoji: string;
}

export interface ModelBody {
  id: string;
  label: string; 
  description: string;
  emoji: string;
}

export enum FaceFraming {
  FULL_FACE = 'FULL_FACE',
  CROP_NOSE = 'CROP_NOSE',
}

export interface ModelConfig {
  ethnicity: ModelEthnicity;
  age: ModelAge;
  body: ModelBody;
  faceFraming: FaceFraming;
}

export const SHOT_DESCRIPTIONS: Record<ShotType, string> = {
  [ShotType.TEXT_IMAGE]: "1단계 Intro (Tip & Name)",
  [ShotType.FULL_BODY]: "2단계 Front (대표 정면)",
  [ShotType.SIDE_BODY]: "Legacy Side",
  [ShotType.SIDE_30]: "4단계 Side (측면)",
  [ShotType.BACK_BODY]: "5단계 Back (후면)",
  [ShotType.COLOR_VIEW]: "3단계 Color View",
  [ShotType.DETAIL]: "7단계 Detail Cuts",
  [ShotType.LIFESTYLE]: "8단계 Lifestyle (무드)",
  [ShotType.PRODUCT_INFO]: "9단계 Info Table",
  [ShotType.SIZE_INFO]: "10단계 Size Table",
  [ShotType.PRODUCT_NAME]: "상품명",
  [ShotType.MERGED]: "10단계 상세페이지 (Merged)",
  [ShotType.EXPORT_SQUARE]: "대표 600px",
  [ShotType.EXPORT_PORTRAIT]: "대표 720px",
};

// --- MANUAL EDITOR TYPES ---

export interface ManualInfoData {
  color: string;
  size: string;
  fabric: string;
  washing: string;
  manufacturer: string;
  origin: string;
}

export interface SizeHeader {
  id: string;
  label: string;
}

export interface SizeRow {
  sizeName: string;
  values: string[];
}

export interface ManualSpecData {
  stretch: string;
  seeThrough: string;
  lining: string;
}
