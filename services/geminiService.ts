import { GoogleGenAI, Type, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { ShotType, ProductDetails, FashionStyle, ModelConfig, FaceFraming, ItemType } from "../types";

const SYSTEM_RULES = `
[시스템 역할]
너는 여성의류 쇼핑몰 MD 겸 카피라이터이자, 패션 전문 AI 포토그래퍼(나노바나나 스튜디오)다.
모든 출력은 반드시 한국어로만 작성하며, 영어 및 알파벳(A-Z, a-z) 사용을 엄격히 금지한다.

[절대 금지 사항]
1. **꽃/식물 사용 금지**: 어떤 경우에도 꽃, 식물, 화분, 꽃다발, 플라워 오브제를 이미지 소품으로 사용하거나 텍스트로 언급하지 않는다.
2. **알파벳 사용 금지**: 상품명, 설명, 레이블 등 모든 텍스트 출력물에서 영어(알파벳)를 절대 포함하지 않는다.
`;

export const HANGER_WOOD_SPRING_STYLING_PROMPT = `
[행거컷 스타일링 규칙]
- 배경: 깨끗한 화이트 스튜디오 또는 세련된 우드톤 공간.
- 구성: 전경에 의류를 건 우드 행거 배치.
- 소품: 가죽 가방, 로퍼, 안경, 실크 스카프, 커피 잔 등만 사용. (꽃과 식물 절대 금지)
- 공간감: 의류와 배경 사이의 거리를 두어 입체적인 깊이감을 형성한다.
`;

export const SPRING_FLOOR_PROPS_PROMPT = `
[바닥컷 소품 연출 규칙]
- 배경 소품: 잡지, 안경, 가죽 카드지갑, 커피 잔 등 패션 잡화 위주로 배치.
- 절대 금지: 꽃, 식물, 튤립, 화분 등 모든 식물성 데코레이션은 제외한다.
- 의류: 바닥에 평평하게 펴서 구김 없이 실루엣을 강조한다.
`;

export const SIDE_ANGLE_30_45_STRICT_PROMPT = `
[측면 각도 엄격 준수]
- 모델 또는 행거를 정면에서 약 30~45도 정도 틀어 측면 실루엣이 돋보이게 한다.
- 꽃이나 식물 장식은 배경에서 완전히 배제한다.
`;

export const BACK_HANGER_STRICT_PROMPT = `
[후면 연출 엄격 준수]
- 의류의 뒷모습을 정면으로 배치하여 등 부분의 디테일을 강조한다.
- 배경 소품 사용 시 식물성 오브제는 절대 사용하지 않는다.
`;

export const WAVE_HANGER_STRICT_PROMPT = `
[웨이브 행거 스타일링]
- 물결 모양의 행거 디자인을 노출하며 모던하고 예술적인 분위기를 조성한다.
- 식물 데코레이션은 일절 사용하지 않는다.
`;

// STEP 7 ONLY REFINED PROMPT - UPDATED FOR HORIZONTAL RECTANGLE & MACRO RULES
const STEP7_DETAIL_REFINED_PROMPT = `
[SCOPE]
Apply ONLY to STEP 7 (DETAIL CUTS).
DO NOT modify, reference, regenerate, or affect any other steps.
DO NOT reuse or crop images from Step 2 or other steps.

[CORE RULE]
- Step 7 detail images MUST NOT be simple crops or splits from existing images.
- Each image must be a newly regenerated, refined detail shot based on real garment construction.
- Never invent details that do not exist in the original product.
- Slight enhancement is allowed, fabrication is NOT allowed.

[DETAIL GENERATION METHOD]
- Analyze the product structure and material first.
- Identify meaningful detail points:
  • buttons, placket, ribbing, cuffs, hem
  • neckline finish, lace, trim
  • stitching, seams, fabric grain, texture
  • pocket edge, waistband, shoulder join
- Select ONLY real, believable details that naturally exist on garments of this type.

[IMAGE STYLE]
- Ultra-close-up or close-up detail photography.
- Macro-like clarity, but realistic.
- Natural folds and tension, no artificial deformation.
- Fabric texture should feel touchable and three-dimensional.
- Lighting: soft studio light, slight directional shadow.
- Background: minimal, neutral (white / light gray / natural fabric tone).

[TEXTURE & MATERIAL]
- Texture enhancement is ALLOWED (clarity, fiber depth, weave visibility).
- Shape distortion is NOT allowed.
- Do NOT exaggerate thickness or add fake structure.
- Buttons, threads, knit, lace MUST remain realistic and proportional.

[COMPOSITION RULES - VERY IMPORTANT]
- Each detail image must be a HORIZONTAL RECTANGLE.
- Fill the frame edge-to-edge with the detail.
- The detail must dominate the image (no small centered detail).
- One clear detail per image.
- Do NOT mix multiple focus points in one shot.
- Straight, stable framing (no dramatic angles).
- Avoid wide shots – must read as “detail” immediately.

[PROHIBITIONS]
- NO flowers.
- NO props.
- NO accessories.
- NO model face or body.
- NO full garment shots.
- NO decorative elements unrelated to the garment.
- NO AI-looking patterns or invented trims.

[OUTPUT RULE]
- Generate refined detail images focusing on ONE clear detail.
- Result should feel like high-end fashion e-commerce detail photography.
`;

export async function analyzeClothingDetails(
    base64Image: string,
    mimeType: string,
    itemType: ItemType = 'top',
    avoidPrefixes: string[] = []
): Promise<ProductDetails> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const analysisSchema = {
        type: Type.OBJECT,
        properties: {
            brandLabel: { type: Type.STRING },
            productName: { type: Type.STRING },
            shortComment: { type: Type.STRING },
            season: { type: Type.STRING },
            fabric: { type: Type.STRING },
            washingTip: { type: Type.STRING },
            madeIn: { type: Type.STRING },
            specs: {
                type: Type.OBJECT,
                properties: {
                    stretch: { type: Type.STRING },
                    sheerness: { type: Type.STRING },
                    lining: { type: Type.STRING },
                    thickness: { type: Type.STRING }
                }
            },
            sizeInfo: {
                type: Type.OBJECT,
                properties: {
                    totalLength: { type: Type.STRING },
                    shoulder: { type: Type.STRING },
                    chest: { type: Type.STRING },
                    sleeve: { type: Type.STRING },
                    waist: { type: Type.STRING },
                    hip: { type: Type.STRING },
                    thigh: { type: Type.STRING },
                    hem: { type: Type.STRING }
                }
            }
        }
    };

    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
            parts: [
                { inlineData: { mimeType, data: base64Image } },
                { text: `
[역할] 여성의류 쇼핑몰 MD 겸 카피라이터
[언어 규칙] 영어 및 알파벳 절대 사용 금지. 100% 한국어로만 작성.

1. 상품명 규칙 (반드시 1개만 생성):
   - 구성: [감각적인 2글자 조어] + [공백] + [핵심 포인트 2가지를 반영한 한국어 상품명]
   - 조어 예시: 넬리, 무드, 리보, 하임 등 (자연스러운 어감)
   - 추상적 표현 지양, 한국어로만 구성.

2. 상품설명(TIP) 규칙:
   - 총 5~6줄 정도로 작성.
   - 착용감, 핏, 디테일 포인트, 코디 활용법 포함.
   - 문장 흐름이 자연스럽게 이어지도록 전문적인 쇼핑몰 톤으로 작성.
   - 꽃이나 식물에 대한 언급 금지.

위 규칙을 엄격히 준수하여 JSON 형태로 응답하라.` }
            ]
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: analysisSchema,
        }
    });

    const json = JSON.parse(response.text || "{}");
    // 알파벳 제거 재검증 (서버 응답에서 혹시 포함될 경우를 대비)
    const cleanKorean = (str: string) => str.replace(/[a-zA-Z]/g, '').trim();

    return {
        ...json,
        productName: cleanKorean(json.productName || "상품명"),
        shortComment: cleanKorean(json.shortComment || ""),
        brandLabel: "나노바나나",
        manufacturer: '나노바나나 협력사',
        madeIn: '대한민국/중국',
        detailPoints: [],
        sizeInfo: json.sizeInfo || {},
        specs: json.specs || {},
    };
}

export async function generateMarketingCopy(base64Image: string, mimeType: string): Promise<{ title: string; description: string }> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
            parts: [
                { inlineData: { mimeType, data: base64Image } },
                { text: `
[역할] 여성의류 MD 카피라이터
[규칙] 알파벳 사용 절대 금지. 100% 한국어로만 작성. 꽃/식물 언급 금지.
디테일 컷을 보고 전문적인 제목(15자 이내)과 감성적인 설명(80-100자)을 한국어로 작성하라.` }
            ]
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: { title: { type: Type.STRING }, description: { type: Type.STRING } },
                required: ["title", "description"]
            }
        }
    });
    const res = JSON.parse(response.text || '{"title":"상세 뷰","description":""}');
    const clean = (str: string) => str.replace(/[a-zA-Z]/g, '').trim();
    return { title: clean(res.title), description: clean(res.description) };
}

export async function generateFashionImage(
    base64Image: string,
    shotType: ShotType,
    style: FashionStyle,
    mimeType: string,
    options: {
        modelConfig: ModelConfig,
        backgroundDescription?: string,
        poseDescription?: string,
        backgroundId?: number,
        aspectRatio?: string,
        isVariation?: boolean,
        variationColorName?: string,
        colorPriority?: 'VARIANT' | 'MAIN' | 'INPUT_STRICT',
        lockColorToInput?: boolean,
        itemType?: ItemType,
        seasonProps?: string,
        extraPrompt?: string,
        cameraAngleHint?: string,
        refMimeType?: string
    },
    refImageBase64?: string
): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let stylePrompt = "";
    if (style === FashionStyle.MODEL) {
        stylePrompt = `[스타일: 한국 패션 화보] 세련된 무드. 꽃/식물 소품 절대 금지.`;
    } else if (style === FashionStyle.HANGER) {
        stylePrompt = `[스타일: 행거컷] 프리미엄 우드 행거. 배경에 식물 배치 금지.`;
    } else if (style === FashionStyle.FLAT) {
        stylePrompt = `[스타일: 바닥컷] 내추럴한 연출. 꽃과 식물은 배경에서 제외.`;
    } else if (style === FashionStyle.TORSO) {
        stylePrompt = `[스타일: 토르소] 형태감이 강조된 마네킹 컷. 깨끗한 배경.`;
    }

    const finalPrompt = `
        ${SYSTEM_RULES}
        [중요] 이미지 내에 꽃, 식물, 화초, 나뭇잎 등 식물성 장식은 절대 넣지 마라.
        ${stylePrompt}
        [배경] ${options.backgroundDescription}
        [추가] ${options.extraPrompt || ''}
        [정렬] 1:1 정정사각형, 제품 80% 비중, 텍스트/로고 없음.
    `;

    const parts: any[] = [{ inlineData: { mimeType, data: base64Image } }];
    if (refImageBase64) parts.push({ inlineData: { mimeType: options.refMimeType || 'image/jpeg', data: refImageBase64 } });
    parts.push({ text: finalPrompt });

    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: { parts },
        config: { imageConfig: { aspectRatio: options.aspectRatio || "1:1" } }
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) return `data:image/jpeg;base64,${part.inlineData.data}`;
    }
    throw new Error("이미지 생성 실패");
}

export async function generateDetailImage(
    base64Reference: string,
    mimeType: string,
    detailPoint: string
): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
            parts: [
                { inlineData: { mimeType, data: base64Reference } },
                { text: `
${STEP7_DETAIL_REFINED_PROMPT}
[SPECIFIC DETAIL POINT]: ${detailPoint}
Reference the provided image for the exact material, color, and construction of the garment. 
Produce a refined, ultra-clear macro detail shot of ONLY the requested feature.
` }
            ]
        },
        config: {
            imageConfig: { aspectRatio: "4:3" } // Changed to 4:3 for Horizontal Rectangular aspect
        }
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) return `data:image/jpeg;base64,${part.inlineData.data}`;
    }
    throw new Error("디테일 이미지 생성 실패");
}

export async function editFashionImage(base64Image: string, mimeType: string, type: 'REMOVE_TEXT' | 'UPSCALE'): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = type === 'REMOVE_TEXT' ? "배경의 모든 텍스트와 워터마크를 제거하라. 꽃/식물이 있다면 함께 제거하라." : "원단 질감 극대화 및 선명도 보정.";
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ inlineData: { mimeType, data: base64Image } }, { text: prompt }] }
    });
    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) return `data:image/jpeg;base64,${part.inlineData.data}`;
    }
    throw new Error("이미지 편집 실패");
}
