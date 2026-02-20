
import { Pose, Background, ModelEthnicity, ModelAge, ModelBody, FaceFraming, FashionStyle } from './types';

// Image Style Options
export const FASHION_STYLES = [
  { id: FashionStyle.MODEL, label: '모델컷', icon: '👗', description: '전문 모델 착용 샷' },
  { id: FashionStyle.GHOST, label: '3D 고스트', icon: '🧊', description: '입체 투명 마네킹' },
  { id: FashionStyle.HANGER, label: '행거컷', icon: '🧺', description: '감성 우드 행거 & 소품' },
  { id: FashionStyle.FLAT, label: '바닥컷', icon: '🛏️', description: '감성적인 바닥 배치' },
  { id: FashionStyle.TORSO, label: '토르소컷', icon: '🧥', description: '고급 마네킹 연출' },
];

// Model Configuration Options
export const MODEL_ETHNICITIES: ModelEthnicity[] = [
  { 
    id: 'asian', 
    label: '동양인', 
    description: '20대 동양인 여성, 연예인처럼 깨끗하고 아름다운 얼굴, 긴 생머리, 자연스러운 내추럴 메이크업, 자연스러운 미소 (치아 보이지 않게), 슬림한 체형, 비율 좋은 170~175cm', 
    emoji: '🌸' 
  },
  { 
    id: 'western', 
    label: '외국인', 
    description: '20대 초반~중반의 아름다운 유럽/미국 계열 여성 모델, 세련되고 고급스러운 화보 톤, 슬림한 체형, 비율 좋은 170~175cm', 
    emoji: '🌹' 
  },
];

export const MODEL_AGES: ModelAge[] = [
  { id: '20s_mid', label: '20대', emoji: '👩' },
];

export const MODEL_BODIES: ModelBody[] = [
  { id: '170_slim', label: '170-175cm · 슬림', description: '슬림한 체형, 비율 좋은 170~175cm', emoji: '🟧' },
];

export const FACE_FRAMING_OPTIONS = [
  { id: FaceFraming.CROP_NOSE, label: '턱 아래로 크롭', description: '얼굴을 완전히 제외하고 턱 아래부터 촬영 (눈, 코, 입 노출 X)' },
  { id: FaceFraming.FULL_FACE, label: '얼굴 전체', description: 'Show full face, beautiful and clean' },
];

// Top 10 Popular Poses (Strict List from Prompt)
export const POPULAR_POSES: Pose[] = [
  { id: 1, category: 'Basic', description: '기본 정면 포즈', icon: '🧍', shortLabel: '기본 정면' },
  { id: 2, category: 'Basic', description: '한쪽 손을 살짝 올린 자연스러운 포즈', icon: '💁', shortLabel: '손 올리기' },
  { id: 3, category: 'Natural', description: '걷는 듯한 내추럴 전신 포즈', icon: '🚶', shortLabel: '워킹' },
  { id: 4, category: 'View', description: '45도 3/4 사이드 포즈', icon: '🔄', shortLabel: '45도' },
  { id: 5, category: 'Fit', description: '옷 핏을 자연스럽게 보여주는 포즈(양손 편안)', icon: '👗', shortLabel: '핏 강조' },
  { id: 6, category: 'Pose', description: '살짝 몸을 틀어 선 포즈', icon: '✨', shortLabel: '몸 틀기' },
  { id: 7, category: 'Mood', description: '팔을 가볍게 모은 여리여리 포즈', icon: '🎀', shortLabel: '여리여리' },
  { id: 8, category: 'Prop', description: '가방을 손에 들고 있는 코디 포즈', icon: '👜', shortLabel: '가방 들기' },
  { id: 9, category: 'Angle', description: '감성 반측면 포즈', icon: '📸', shortLabel: '반측면' },
  { id: 10, category: 'Natural', description: '머리를 한 손으로 넘기는 자연스러운 포즈', icon: '🌬', shortLabel: '머리 넘김' },
];

// Top 10 Popular Backgrounds (Strict List from Prompt)
export const POPULAR_BACKGROUNDS: Background[] = [
  { id: 1, category: 'Studio', description: '화이트 스튜디오(미니멀)', icon: '🏡', shortLabel: '화이트 스튜디오' },
  { id: 2, category: 'Studio', description: '자연광 창가 룸', icon: '🌤', shortLabel: '창가 룸' },
  { id: 3, category: 'Interior', description: '우드톤 하우스 룸', icon: '🪵', shortLabel: '우드톤 룸' },
  { id: 4, category: 'Interior', description: '라탄 내추럴 홈', icon: '🧺', shortLabel: '라탄 홈' },
  { id: 5, category: 'Cafe', description: '감성 카페', icon: '☕', shortLabel: '감성 카페' },
  { id: 6, category: 'Studio', description: '라이트 베이지 벽', icon: '🧱', shortLabel: '베이지 벽' },
  { id: 7, category: 'Cafe', description: '심플 북카페', icon: '🖼', shortLabel: '심플 북카페' },
  { id: 8, category: 'Studio', description: '패션 스튜디오 조명', icon: '📸', shortLabel: '패션 조명' },
  { id: 9, category: 'Interior', description: '전신거울 룸', icon: '🪞', shortLabel: '전신거울 룸' },
  { id: 10, category: 'Interior', description: '그린 식물 인테리어', icon: '🌿', shortLabel: '그린 식물' },
];

// Hanger Backgrounds - Specific List
export const HANGER_BACKGROUNDS: Background[] = [
  { id: 1, category: 'Hanger', description: '화이트 벽 + 기본 우드 행거 + 코지 테이블 소품', icon: '🪵', shortLabel: '기본 우드 행거' },
  { id: 2, category: 'Hanger', description: '로프 웨이브 원목 행거 + 우드 테이블 소품 구성', icon: '〰️', shortLabel: '웨이브 행거' },
  { id: 3, category: 'Hanger', description: '북유럽 감성 우드 스튜디오', icon: '🌲', shortLabel: '북유럽 우드' },
  { id: 4, category: 'Hanger', description: '크림톤 내추럴 스튜디오', icon: '🥥', shortLabel: '크림톤 내추럴' },
  { id: 5, category: 'Hanger', description: '햇살 그림자 스튜디오', icon: '🌤', shortLabel: '햇살 그림자' },
  { id: 6, category: 'Hanger', description: '모던 우드&화이트 스튜디오', icon: '⬜', shortLabel: '모던 우드' },
  { id: 7, category: 'Hanger', description: '빈티지 우드 패브릭 테이블', icon: '🕰', shortLabel: '빈티지 우드' },
  { id: 8, category: 'Hanger', description: '베이지톤 감성 스튜디오', icon: '🥐', shortLabel: '베이지 감성' },
  { id: 9, category: 'Hanger', description: '심플 갤러리 룸', icon: '🖼', shortLabel: '갤러리 룸' },
  { id: 10, category: 'Hanger', description: '라이프스타일 홈 데코 스튜디오', icon: '🏠', shortLabel: '홈 데코' },
];

export const TORSO_BACKGROUNDS = POPULAR_BACKGROUNDS;

export const CATEGORY_RULES_TEXT = `
[4] 카테고리별 자동 최적화
────────────────────────────────────
업로드된 옷을 보고 아래 카테고리 중 가까운 것을 자동 판단해 적용한다.
[니트/스웨터]
짜임 디테일이 선명히 보이게
모헤어/울/아크릴 질감을 자연스럽게
보풀 표현 금지
두께감, 포근함을 정확히 표현
[블라우스/셔츠]
주름, 광택, 러플, 카라, 소매 디테일 강조
얇은 원단의 흐름과 자연스러운 드레이프 표현
다림질된 깔끔한 느낌 유지
[코트/자켓]
전체 실루엣(각, 라인)이 무너지지 않게
울/트위드/수트 원단 질감을 고급스럽게 표현
과한 주름이나 엉킨 주름은 넣지 않음
[원피스]
A라인/H라인/플레어 등 실루엣을 바꾸지 않는다.
허리선 위치, 총기장 등 원본 실루엣 그대로 유지
자연스러운 주름만 표현
[팬츠/하의]
허리~발목 라인을 자연스럽게
구김 최소화, 실루엣 왜곡 금지
[가디건/아우터류]
버튼 개수, 버튼 위치, 패턴 정확히
착용 상태에서도 형태가 흐릿하지 않게
`;
