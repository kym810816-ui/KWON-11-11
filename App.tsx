import React, { useState, useEffect } from 'react';
import { 
  generateFashionImage, analyzeClothingDetails, editFashionImage, 
  generateMarketingCopy, SPRING_FLOOR_PROPS_PROMPT,
  SIDE_ANGLE_30_45_STRICT_PROMPT, BACK_HANGER_STRICT_PROMPT, 
  HANGER_WOOD_SPRING_STYLING_PROMPT, WAVE_HANGER_STRICT_PROMPT,
  generateDetailImage
} from './services/geminiService';
import { 
  generateTipImage, generateInfoImage, generateSizeImage, mergeImagesVertically, 
  resizeImage, createColorGridImage, generateDetailLayoutImage,
  generateInfoFromManual, generateSizeFromManual, upscaleDetailCrisp, cropDetailFromUrl
} from './services/canvasService';
import { generateZip } from './services/zipService';
import { 
  ShotType, FashionStyle, ProductDetails, ColorVariantInput, DetailImageItem, 
  ModelEthnicity, ModelAge, ModelBody, FaceFraming, ManualInfoData, SizeHeader, SizeRow, ManualSpecData, ItemType, DetailPoint 
} from './types';
import { 
  POPULAR_BACKGROUNDS, POPULAR_POSES, MODEL_ETHNICITIES, MODEL_AGES, MODEL_BODIES, 
  FASHION_STYLES, HANGER_BACKGROUNDS, TORSO_BACKGROUNDS, FACE_FRAMING_OPTIONS 
} from './constants';
import { 
  MainUploader, OptionalUploader, MultiVariantUploader, 
  ColorViewStep, Step1Intro, Step9InfoEditor, Step7DetailEditor, Step7DetailPanel 
} from './components/StepUploaders';
import ItemTypeSelector from './components/ItemTypeSelector';
import FileNameModal from './components/FileNameModal';

const DETAIL_W = 860;
const DETAIL_H = 520;

const App: React.FC = () => {
  // --- STATE ---
  const [hasApiKey, setHasApiKey] = useState(false);
  const [mainFrontFile, setMainFrontFile] = useState<File | null>(null);
  const [mainBackFile, setMainBackFile] = useState<File | null>(null);
  const [mainColorName, setMainColorName] = useState<string>("");
  const [tipText, setTipText] = useState<string>(""); 
  const [productName, setProductName] = useState<string>(""); 
  const [sideImageFile, setSideImageFile] = useState<File | null>(null);
  const [backOverrideFile, setBackOverrideFile] = useState<File | null>(null); 
  const [detailImages, setDetailImages] = useState<DetailImageItem[]>([]);
  const [variationFiles, setVariationFiles] = useState<ColorVariantInput[]>([]);
  
  // Generated Results
  const [generatedTip, setGeneratedTip] = useState<string | null>(null); 
  const [generatedMainShots, setGeneratedMainShots] = useState<{front: string | null, side: string | null, back: string | null}>({ front: null, side: null, back: null }); 
  const [frontMaster, setFrontMaster] = useState<string | null>(null); 
  const [generatedColorView, setGeneratedColorView] = useState<string | null>(null); 
  const [generatedLifestyle, setGeneratedLifestyle] = useState<string | null>(null); 
  const [generatedDetailLayout, setGeneratedDetailLayout] = useState<string | null>(null); 
  const [generatedInfo, setGeneratedInfo] = useState<string | null>(null); 
  const [generatedSize, setGeneratedSize] = useState<string | null>(null); 
  const [resizedImages, setResizedImages] = useState<{square: string | null, portrait: string | null}>({ square: null, portrait: null });

  // Config
  const [selectedStyle, setSelectedStyle] = useState<FashionStyle>(FashionStyle.MODEL);
  const [selectedEthnicity, setSelectedEthnicity] = useState<ModelEthnicity>(MODEL_ETHNICITIES[0]);
  const [selectedAge, setSelectedAge] = useState<ModelAge>(MODEL_AGES[0]); 
  const [selectedBody, setSelectedBody] = useState<ModelBody>(MODEL_BODIES[0]);
  const [selectedFaceFraming, setSelectedFaceFraming] = useState<FaceFraming>(FaceFraming.CROP_NOSE);
  const [selectedBackground, setSelectedBackground] = useState<number>(1);
  const [selectedPose, setSelectedPose] = useState<number>(1);
  const [selectedItemType, setSelectedItemType] = useState<ItemType>('top');
  const [usedPrefixes, setUsedPrefixes] = useState<string[]>([]);
  const [finalMergedUrl, setFinalMergedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [productDetails, setProductDetails] = useState<ProductDetails | null>(null);

  // Manual Info State
  const [manualInfo, setManualInfo] = useState<ManualInfoData>({ color: "", size: "FREE", fabric: "", washing: "", manufacturer: "나노바나나 협력사", origin: "대한민국/중국" });
  const [sizeHeaders, setSizeHeaders] = useState<SizeHeader[]>([]);
  const [sizeRows, setSizeRows] = useState<SizeRow[]>([]);
  const [manualSpec, setManualSpec] = useState<ManualSpecData>({ stretch: "없음", seeThrough: "없음", lining: "없음" });
  const [isUpdatingInfo, setIsUpdatingInfo] = useState(false);
  const [manualDetailPoints, setManualDetailPoints] = useState<DetailPoint[]>([]);
  const [isUpdatingDetails, setIsUpdatingDetails] = useState(false);
  const [downloadModal, setDownloadModal] = useState<{ isOpen: boolean; type: 'ZIP' | 'MERGED' | 'RESIZED' | null; defaultName: string; data?: any; }>({ isOpen: false, type: null, defaultName: '' });

  // Update Size Headers when Item Type changes
  useEffect(() => {
    if (selectedItemType === 'bottom') {
        setSizeHeaders([
            { id: 'total', label: '총기장' },
            { id: 'waist', label: '허리' },
            { id: 'hip', label: '엉덩이' },
            { id: 'thigh', label: '허벅지' },
            { id: 'hem', label: '밑단' }
        ]);
        setSizeRows([{ sizeName: "FREE", values: ["", "", "", "", ""] }]);
    } else {
        setSizeHeaders([
            { id: 'total', label: '총기장' },
            { id: 'shoulder', label: '어깨' },
            { id: 'chest', label: '가슴' },
            { id: 'sleeve', label: '소매길이' }
        ]);
        setSizeRows([{ sizeName: "FREE", values: ["", "", "", ""] }]);
    }
  }, [selectedItemType]);

  // API Key Check
  useEffect(() => {
      async function checkKey() {
          const w = window as any;
          if (w.aistudio && w.aistudio.hasSelectedApiKey) {
              const has = await w.aistudio.hasSelectedApiKey();
              setHasApiKey(has);
          } else {
              setHasApiKey(true);
          }
      }
      checkKey();
  }, []);

  const handleSelectKey = async () => {
      const w = window as any;
      if (w.aistudio) {
          await w.aistudio.openSelectKey();
          setHasApiKey(true);
      }
  };

  const handleApiError = (err: unknown) => {
    console.error('Gemini API error:', err);
    const anyErr = err as any;
    const message = anyErr?.error?.message || anyErr?.message || '알 수 없는 오류가 발생했습니다.';
    alert(`오류 발생: ${message}`);
  };

  let activeBackgroundList = POPULAR_BACKGROUNDS;
  if (selectedStyle === FashionStyle.HANGER) activeBackgroundList = HANGER_BACKGROUNDS;
  else if (selectedStyle === FashionStyle.TORSO) activeBackgroundList = TORSO_BACKGROUNDS;

  useEffect(() => {
    setSelectedBackground(1);
  }, [selectedStyle]);

  const fileToBase64 = (file: File): Promise<string> => new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });

  const urlToBase64 = async (url: string): Promise<string> => {
      const response = await fetch(url);
      const blob = await response.blob();
      return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
          reader.readAsDataURL(blob);
      });
  };

  const getHangerExtraPrompt = () => {
    if (selectedStyle !== FashionStyle.HANGER) return undefined;
    const bg = activeBackgroundList.find(b => b.id === selectedBackground);
    const label = bg?.shortLabel || "";
    const isWoodOrWave = (label === "웨이브 행거" || label === "기본 우드 행거");
    if (!isWoodOrWave) return undefined;

    const strict = (label === "웨이브 행거") ? WAVE_HANGER_STRICT_PROMPT : "";
    return [
      HANGER_WOOD_SPRING_STYLING_PROMPT,
      strict,
      `
[MD 스타일링 제안]
- 의류는 화면 정중앙 전경에 배치하여 소재감이 잘 보이도록 함.
- 배경에는 따뜻한 우드 테이블과 봄 시즌 소품을 배치하여 프리미엄 감성을 연출.
- 모든 텍스트 제거. 의류의 자연스러운 주름과 실루엣 강조.
`.trim()
    ].filter(Boolean).join("\n");
  };

  const getBackgroundDescription = () => {
    const bg = activeBackgroundList.find(b => b.id === selectedBackground);
    const label = bg?.shortLabel || "";
    const base = bg?.description || "";
    if (selectedStyle === FashionStyle.HANGER && (label === "웨이브 행거" || label === "기본 우드 행거")) {
      return base + "\n" + "배경에 소품과 가구를 배치하여 공간감을 준 하이엔드 스튜디오 룩.";
    }
    return base;
  };

  const getConfig = () => ({
      modelConfig: { ethnicity: selectedEthnicity, age: selectedAge, body: selectedBody, faceFraming: selectedFaceFraming },
      backgroundDescription: getBackgroundDescription(),
      poseDescription: POPULAR_POSES.find(p => p.id === selectedPose)?.description,
      backgroundId: selectedBackground,
      itemType: selectedItemType 
  });

  // Populate manual state when analysis finishes
  useEffect(() => {
    if (productDetails) {
        const colors = [mainColorName, ...variationFiles.map(v => v.colorName)].filter(Boolean);
        setManualInfo({
            color: colors.length > 0 ? colors.join(', ') : '상세참조',
            size: 'FREE',
            fabric: productDetails.fabric || '프리미엄 원단',
            washing: productDetails.washingTip || '드라이크리닝 권장',
            manufacturer: '나노바나나 협력사',
            origin: '대한민국/중국'
        });

        if (selectedItemType === 'bottom') {
             setSizeRows([{
                sizeName: 'FREE',
                values: [
                    productDetails.sizeInfo.totalLength || '-',
                    (productDetails.sizeInfo as any).waist || '-',
                    (productDetails.sizeInfo as any).hip || '-',
                    (productDetails.sizeInfo as any).thigh || '-',
                    (productDetails.sizeInfo as any).hem || '-'
                ]
            }]);
        } else {
             setSizeRows([{
                sizeName: 'FREE',
                values: [
                    productDetails.sizeInfo.totalLength || '-',
                    productDetails.sizeInfo.shoulder || '-',
                    productDetails.sizeInfo.chest || '-',
                    productDetails.sizeInfo.sleeve || '-'
                ]
            }]);
        }

        const detectedLining = productDetails.specs.lining;
        const defaultLining = detectedLining || '없음';

        setManualSpec({
            stretch: productDetails.specs.stretch || '적당함',
            seeThrough: productDetails.specs.sheerness || '없음',
            lining: defaultLining
        });
    }
  }, [productDetails, mainColorName, variationFiles, selectedItemType]);

  // --- GENERATION HANDLERS ---

  const handleManualTipUpdate = async () => {
    const currentDetails: ProductDetails = productDetails || {
        brandLabel: "나노바나나",
        productName: productName || "프리미엄 상품", 
        shortComment: tipText,
        fabric: "", washingTip: "", madeIn: "", manufacturer: "", asManager: "", productionDate: "",
        specs: { stretch: "", sheerness: "", lining: "", thickness: "" },
        sizeInfo: { totalLength: "", shoulder: "", chest: "", sleeve: "", armhole: "", errorRange: "" } as any,
        detailPoints: []
    };

    const updatedDetails = { 
      ...currentDetails, 
      productName: productName, 
      shortComment: tipText 
    };
    
    setProductDetails(updatedDetails);
    const url = await generateTipImage(updatedDetails);
    setGeneratedTip(url);
  };

  const handleGenerateMain = async () => {
    if (!mainFrontFile) return alert("대표 이미지를 업로드하세요.");
    setLoading(p => ({ ...p, main: true }));
    try {
        const base64Main = await fileToBase64(mainFrontFile);
        const config = getConfig();
        const hangerExtra = getHangerExtraPrompt();
        const floorExtra = selectedStyle === FashionStyle.FLAT ? SPRING_FLOOR_PROPS_PROMPT : undefined;

        const details = await analyzeClothingDetails(base64Main, mainFrontFile.type, selectedItemType, usedPrefixes);
        setProductDetails(details);
        setTipText(details.shortComment); 
        setProductName(details.productName);

        const tipUrl = await generateTipImage(details);
        setGeneratedTip(tipUrl);

        const front = await generateFashionImage(base64Main, ShotType.FULL_BODY, selectedStyle, mainFrontFile.type, { ...config, aspectRatio: "1:1", extraPrompt: hangerExtra || floorExtra });
        setFrontMaster(front);
        const square600 = await resizeImage(front, 600, 600);
        setGeneratedMainShots(prev => ({ ...prev, front: square600 }));
    } catch(e) { handleApiError(e); }
    setLoading(p => ({ ...p, main: false }));
  };

  const handleGenerateSide = async () => {
      if (!mainFrontFile) return;
      setLoading(p => ({ ...p, side: true }));
      try {
          const config = getConfig();
          const hangerExtra = getHangerExtraPrompt();
          const base64 = sideImageFile ? await fileToBase64(sideImageFile) : await fileToBase64(mainFrontFile);
          const side = await generateFashionImage(base64, ShotType.SIDE_30, selectedStyle, mainFrontFile.type, { ...config, aspectRatio: "1:1", extraPrompt: (hangerExtra || '') + '\n' + SIDE_ANGLE_30_45_STRICT_PROMPT });
          const square600 = await resizeImage(side, 600, 600);
          setGeneratedMainShots(prev => ({ ...prev, side: square600 }));
      } catch(e) { handleApiError(e); }
      setLoading(p => ({ ...p, side: false }));
  };

  const handleGenerateBack = async () => {
      if (!mainFrontFile) return;
      setLoading(p => ({ ...p, back: true }));
      try {
          const config = getConfig();
          const hangerExtra = getHangerExtraPrompt();
          const refBackFile = backOverrideFile || mainBackFile;
          const base64Front = await fileToBase64(mainFrontFile);
          const refBackBase64 = refBackFile ? await fileToBase64(refBackFile) : undefined;
          const back = await generateFashionImage(base64Front, ShotType.BACK_BODY, selectedStyle, mainFrontFile.type, { ...config, aspectRatio: "1:1", extraPrompt: (hangerExtra || '') + '\n' + BACK_HANGER_STRICT_PROMPT }, refBackBase64);
          const square600 = await resizeImage(back, 600, 600);
          setGeneratedMainShots(prev => ({ ...prev, back: square600 }));
      } catch(e) { handleApiError(e); }
      setLoading(p => ({ ...p, back: false }));
  };

  const handleGenerateVariations = async () => {
    if (!generatedMainShots.front) return alert("대표 정면컷이 필요합니다.");
    setLoading(p => ({ ...p, variations: true }));
    try {
        const config = getConfig();
        const hangerExtra = getHangerExtraPrompt();
        const floorExtra = selectedStyle === FashionStyle.FLAT ? SPRING_FLOOR_PROPS_PROMPT : undefined;
        const mainRefBase64 = generatedMainShots.front.split(',')[1];
        
        const nextVariants = [...variationFiles];
        for (let i = 0; i < nextVariants.length; i++) {
            const v = nextVariants[i];
            const base64 = await fileToBase64(v.file);
            const url = await generateFashionImage(base64, ShotType.FULL_BODY, selectedStyle, v.file.type, { 
                ...config, aspectRatio: "1:1", isVariation: true, variationColorName: v.colorName, extraPrompt: hangerExtra || floorExtra 
            }, mainRefBase64);
            const square600 = await resizeImage(url, 600, 600);
            nextVariants[i] = { ...nextVariants[i], generatedUrl: square600 };
        }
        setVariationFiles(nextVariants);
    } catch(e) { handleApiError(e); }
    setLoading(p => ({ ...p, variations: false }));
  };

  const handleGenerateVariationSingle = async (id: string) => {
    if (!generatedMainShots.front) return alert("대표 정면컷이 필요합니다.");
    setLoading(p => ({ ...p, [`variation_${id}`]: true }));
    try {
        const config = getConfig();
        const hangerExtra = getHangerExtraPrompt();
        const floorExtra = selectedStyle === FashionStyle.FLAT ? SPRING_FLOOR_PROPS_PROMPT : undefined;
        const mainRefBase64 = generatedMainShots.front.split(',')[1];
        
        const v = variationFiles.find(v => v.id === id);
        if (!v) return;

        const base64 = await fileToBase64(v.file);
        const url = await generateFashionImage(base64, ShotType.FULL_BODY, selectedStyle, v.file.type, { 
            ...config, aspectRatio: "1:1", isVariation: true, variationColorName: v.colorName, extraPrompt: hangerExtra || floorExtra 
        }, mainRefBase64);
        const square600 = await resizeImage(url, 600, 600);
        setVariationFiles(prev => prev.map(item => item.id === id ? { ...item, generatedUrl: square600 } : item));
    } catch(e) { handleApiError(e); }
    setLoading(p => ({ ...p, [`variation_${id}`]: false }));
  };

  const handleGenerateColorView = async () => {
    if (!generatedMainShots.front) return alert("대표 정면컷이 생성되지 않았습니다.");
    setLoading(p => ({ ...p, colorView: true }));
    try {
        const items = [
            { url: generatedMainShots.front, label: mainColorName || '메인' },
            ...variationFiles.filter(v => !!v.generatedUrl).map(v => ({ url: v.generatedUrl!, label: v.colorName }))
        ];
        const gridUrl = await createColorGridImage(items);
        setGeneratedColorView(gridUrl);
    } catch(e) { handleApiError(e); }
    setLoading(p => ({ ...p, colorView: false }));
  };

  const handleGenerateLifestyle = async () => {
    if (!mainFrontFile) return;
    setLoading(p => ({ ...p, lifestyle: true }));
    try {
        const base64Main = await fileToBase64(mainFrontFile);
        const config = getConfig();
        const url = await generateFashionImage(base64Main, ShotType.LIFESTYLE, selectedStyle, mainFrontFile.type, { ...config, aspectRatio: "1:1" });
        const square600 = await resizeImage(url, 600, 600);
        setGeneratedLifestyle(square600);
    } catch(e) { handleApiError(e); }
    setLoading(p => ({ ...p, lifestyle: false }));
  };

  // Step 7 detail handlers (Refined to use AI generation with Horizontal aspect)
  const handleDetailAutoGenerate = async () => {
    if (!mainFrontFile) return alert("대표 이미지가 필요합니다.");
    setLoading(p => ({ ...p, detail: true }));
    try {
        const base64Main = await fileToBase64(mainFrontFile);
        
        // Pick high-value detail points automatically for horizontal macro generation
        const pointsToGenerate = [
            "넥라인 마감 및 원단 조직감 (Neckline construction & fabric texture)",
            "소매 끝단 마감 처리 (Cuff finish & stitching)",
            "밑단 또는 허리선 봉제 디테일 (Hemline or waistband seam detail)"
        ];
        
        const newImages: DetailImageItem[] = [];
        const newPoints: DetailPoint[] = [];

        for (const pointDescription of pointsToGenerate) {
            const url = await generateDetailImage(base64Main, mainFrontFile.type, pointDescription);
            newImages.push({ id: Math.random().toString(36).substr(2, 9), url, isSelected: false });
            newPoints.push({ title: pointDescription.split(' (')[0], description: "전문 MD가 선정한 고품질 소재 및 공정 디테일입니다." });
        }
        
        setDetailImages(newImages);
        setManualDetailPoints(newPoints);
        const layout = await generateDetailLayoutImage(newImages.map(i => i.url));
        setGeneratedDetailLayout(layout);
    } catch(e) { handleApiError(e); }
    setLoading(p => ({ ...p, detail: false }));
  };

  const handleDetailRemoveText = async () => {
    setLoading(p => ({ ...p, detail: true }));
    try {
        const updated = [...detailImages];
        for (let i = 0; i < updated.length; i++) {
            if (updated[i].isSelected) {
                const base64 = await urlToBase64(updated[i].url);
                const edited = await editFashionImage(base64, 'image/jpeg', 'REMOVE_TEXT');
                updated[i] = { ...updated[i], url: edited, isSelected: false };
            }
        }
        setDetailImages(updated);
        const layout = await generateDetailLayoutImage(updated.map(i => i.url));
        setGeneratedDetailLayout(layout);
    } catch(e) { handleApiError(e); }
    setLoading(p => ({ ...p, detail: false }));
  };

  const handleDetailUpscale = async () => {
    setLoading(p => ({ ...p, detail: true }));
    try {
        const updated = [...detailImages];
        for (let i = 0; i < updated.length; i++) {
            if (updated[i].isSelected) {
                const base64 = await urlToBase64(updated[i].url);
                const edited = await editFashionImage(base64, 'image/jpeg', 'UPSCALE');
                updated[i] = { ...updated[i], url: edited, isSelected: false };
            }
        }
        setDetailImages(updated);
        const layout = await generateDetailLayoutImage(updated.map(i => i.url));
        setGeneratedDetailLayout(layout);
    } catch(e) { handleApiError(e); }
    setLoading(p => ({ ...p, detail: false }));
  };

  const handleManualDetailUpdate = async () => {
      setIsUpdatingDetails(true);
      const layout = await generateDetailLayoutImage(detailImages.map(i => i.url));
      setGeneratedDetailLayout(layout);
      setIsUpdatingDetails(false);
  };

  const handleDeleteDetail = (idx: number) => {
      const next = detailImages.filter((_, i) => i !== idx);
      setDetailImages(next);
      setManualDetailPoints(prev => prev.filter((_, i) => i !== idx));
  };

  const handleDetailImageUpdate = (idx: number, url: string) => {
      setDetailImages(prev => prev.map((item, i) => i === idx ? { ...item, url } : item));
  };

  const handleAutoGenerateDetailText = async () => {
      setLoading(p => ({ ...p, detailText: true }));
      const nextPoints = [...manualDetailPoints];
      for (let i = 0; i < detailImages.length; i++) {
          const b64 = await urlToBase64(detailImages[i].url);
          const copy = await generateMarketingCopy(b64, 'image/jpeg');
          nextPoints[i] = { title: copy.title, description: copy.description };
      }
      setManualDetailPoints(nextPoints);
      setLoading(p => ({ ...p, detailText: false }));
  };

  // Info Editor handlers
  const handleManualInfoUpdate = async () => {
      setIsUpdatingInfo(true);
      const infoUrl = await generateInfoFromManual(manualInfo);
      const sizeUrl = await generateSizeFromManual(sizeHeaders, sizeRows, manualSpec);
      setGeneratedInfo(infoUrl);
      setGeneratedSize(sizeUrl);
      setIsUpdatingInfo(false);
  };

  // Resize Handlers
  const handleResizeSquare = async () => {
    if (!generatedMainShots.front) return;
    setLoading(p => ({ ...p, resizeSquare: true }));
    const url = await resizeImage(generatedMainShots.front, 600, 600);
    setResizedImages(p => ({ ...p, square: url }));
    setLoading(p => ({ ...p, resizeSquare: false }));
  };

  const handleResizePortrait = async () => {
    if (!generatedMainShots.front) return;
    setLoading(p => ({ ...p, resizePortrait: true }));
    const url = await resizeImage(generatedMainShots.front, 720, 960);
    setResizedImages(p => ({ ...p, portrait: url }));
    setLoading(p => ({ ...p, resizePortrait: false }));
  };

  const handleMerge = async () => {
    if (!generatedTip || !generatedMainShots.front) return alert("필수 이미지가 생성되지 않았습니다.");
    setLoading(p => ({ ...p, merge: true }));
    try {
      const individualVariationImages = variationFiles.map(v => v.generatedUrl).filter((url): url is string => !!url);
      const list = [generatedTip, generatedMainShots.front, generatedColorView, generatedMainShots.side, generatedMainShots.back, ...individualVariationImages, generatedDetailLayout, generatedLifestyle, generatedInfo, generatedSize].filter(Boolean) as string[];
      const url = await mergeImagesVertically(list);
      setFinalMergedUrl(url);
    } catch(e) { console.error(e); }
    setLoading(p => ({ ...p, merge: false }));
  };

  const handleDownloadMergedRequest = () => {
    if (!finalMergedUrl) return;
    const link = document.createElement('a');
    link.href = finalMergedUrl;
    link.download = `${productName || '상세페이지'}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadZipRequest = async () => {
    const images = [
        { name: '01_인트로.jpg', url: generatedTip! },
        { name: '02_대표정면.jpg', url: generatedMainShots.front! },
        generatedColorView && { name: '03_컬러뷰.jpg', url: generatedColorView },
        generatedMainShots.side && { name: '04_측면.jpg', url: generatedMainShots.side },
        generatedMainShots.back && { name: '05_후면.jpg', url: generatedMainShots.back },
        generatedDetailLayout && { name: '07_디테일.jpg', url: generatedDetailLayout },
        generatedLifestyle && { name: '08_무드컷.jpg', url: generatedLifestyle },
        generatedInfo && { name: '09_정보표.jpg', url: generatedInfo },
        generatedSize && { name: '10_사이즈표.jpg', url: generatedSize },
        finalMergedUrl && { name: '전체상세페이지.jpg', url: finalMergedUrl }
    ].filter((i): i is {name:string, url:string} => !!i && !!i.url);
    
    setLoading(p => ({ ...p, zip: true }));
    await generateZip(images, `${productName || '나노바나나'}.zip`);
    setLoading(p => ({ ...p, zip: false }));
  };

  if (!hasApiKey) {
      return (
          <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4 text-center">
              <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-100">
                  <div className="w-16 h-16 bg-studio-black text-white rounded-full flex items-center justify-center text-3xl mx-auto mb-6 shadow-lg">🍌</div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-3">나노바나나 스튜디오</h1>
                  <p className="text-gray-500 mb-8 leading-relaxed">하이엔드 패션 이미지 생성을 위해 <br/><span className="font-bold text-gray-700">API 키 선택</span>이 필요합니다.</p>
                  <button onClick={handleSelectKey} className="w-full bg-studio-black text-white py-4 rounded-xl font-bold hover:bg-studio-accent transition-all transform hover:scale-[1.02] shadow-md flex items-center justify-center gap-2"><span>🔑 시작하기</span></button>
                  <div className="mt-6 pt-6 border-t border-gray-100"><a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-xs text-gray-400 hover:text-studio-accent underline">결제 및 요금 안내</a></div>
              </div>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-40 font-sans animate-fade-in">
       <FileNameModal isOpen={downloadModal.isOpen} onClose={() => setDownloadModal(prev => ({ ...prev, isOpen: false }))} onConfirm={() => {}} title="다운로드" defaultName={downloadModal.defaultName} />
       <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 p-8">
          <div className="lg:col-span-7 space-y-8">
            <header className="mb-8 flex justify-between items-end">
               <div>
                 <h1 className="text-3xl font-bold tracking-tight text-gray-900">나노바나나 스튜디오</h1>
                 <p className="text-sm text-gray-500 mt-1">여성의류 전문 10단계 상세페이지 자동 생성 시스템</p>
               </div>
               <button onClick={() => setHasApiKey(false)} className="text-xs text-gray-400 hover:text-red-500 underline">API 키 재설정</button>
            </header>
            
            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-sm font-bold text-gray-900 mb-4 border-l-4 border-studio-black pl-3">스튜디오 글로벌 설정</h2>
              <ItemTypeSelector value={selectedItemType} onChange={setSelectedItemType} />
              <div className="space-y-6">
                <div>
                   <label className="text-xs font-bold text-gray-400 mb-2 block">촬영 스타일</label>
                   <div className="grid grid-cols-5 gap-2">
                       {FASHION_STYLES.map(style => (
                           <button key={style.id} onClick={() => setSelectedStyle(style.id as FashionStyle)} className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${selectedStyle === style.id ? 'bg-studio-black text-white border-studio-black shadow-md' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>
                               <span className="text-2xl">{style.icon}</span>
                               <span className="text-[10px] font-bold">{style.label}</span>
                           </button>
                       ))}
                   </div>
                </div>
                <div className="border-t border-gray-100 pt-6">
                   <label className="text-xs font-bold text-gray-400 mb-2 block">스튜디오 배경 선택 (인기 10종)</label>
                   <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                      {activeBackgroundList.map(bg => (
                        <button key={bg.id} onClick={() => setSelectedBackground(bg.id)} className={`p-2 text-[10px] border rounded text-left transition-colors flex flex-col items-center justify-center h-16 ${selectedBackground === bg.id ? 'border-studio-accent bg-yellow-50 ring-1 ring-studio-accent' : 'border-gray-200 hover:bg-gray-50'}`}>
                          <span className="text-xl mb-1">{bg.icon}</span>
                          <span className="text-[10px] text-center leading-tight">{bg.shortLabel}</span>
                        </button>
                      ))}
                   </div>
                </div>
              </div>
            </section>

            <Step1Intro productName={productName} setProductName={setProductName} tipText={tipText} setTipText={setTipText} onUpdate={handleManualTipUpdate} />
            <MainUploader frontFile={mainFrontFile} setFrontFile={setMainFrontFile} backFile={mainBackFile} setBackFile={setMainBackFile} colorName={mainColorName} setColorName={setMainColorName} onGenerate={handleGenerateMain} isGenerating={loading.main || false} hasResult={!!generatedMainShots.front} />
            
            <ColorViewStep 
              onGenerate={handleGenerateColorView} 
              isGenerating={loading.colorView || false} 
              hasResult={!!generatedColorView} 
              mainImageExists={!!generatedMainShots.front} 
              variantCount={variationFiles.filter(v => !!v.generatedUrl).length} 
            />

            <OptionalUploader stepNumber="4" title="측면컷 (Side)" file={sideImageFile} setFile={setSideImageFile} description="MD 권장 측면 45도 촬영" onGenerate={handleGenerateSide} isGenerating={loading.side} buttonLabel="측면컷 생성" hasResult={!!generatedMainShots.side} />
            <OptionalUploader stepNumber="5" title="후면컷 (Back)" file={backOverrideFile} setFile={setBackOverrideFile} description="깔끔한 뒷모습 연출" onGenerate={handleGenerateBack} isGenerating={loading.back} buttonLabel="후면컷 생성" hasResult={!!generatedMainShots.back} useAsReference={true} />

            <MultiVariantUploader
              variants={variationFiles}
              setVariants={setVariationFiles}
              onGenerate={handleGenerateVariations}
              onGenerateOne={handleGenerateVariationSingle}
              isGenerating={loading.variations || false}
              loadingMap={loading}
              hasResult={variationFiles.some(v => !!v.generatedUrl)}
            />

            <Step7DetailPanel
              detailImages={detailImages}
              setDetailImages={setDetailImages}
              onAutoGenerate={handleDetailAutoGenerate}
              onRemoveText={handleDetailRemoveText}
              onUpscale={handleDetailUpscale}
              isGenerating={loading.detail || false}
            />

            {detailImages.length > 0 && (
              <Step7DetailEditor
                images={detailImages.map(d => d.url)}
                points={manualDetailPoints}
                setPoints={setManualDetailPoints}
                onUpdate={handleManualDetailUpdate}
                isUpdating={isUpdatingDetails}
                onDelete={handleDeleteDetail}
                onAutoGenerateText={handleAutoGenerateDetailText}
                isGeneratingText={loading.detailText || false}
                onImageUpdate={handleDetailImageUpdate}
              />
            )}

            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-gray-800 text-white px-2 py-1 text-xs font-bold rounded">8단계</span>
                <h3 className="text-lg font-bold text-gray-900">라이프스타일/무드컷</h3>
              </div>
              <button
                onClick={handleGenerateLifestyle}
                disabled={loading.lifestyle || !mainFrontFile}
                className="w-full py-3 bg-studio-black text-white font-bold rounded-lg hover:bg-studio-accent disabled:bg-gray-300 transition-colors"
              >
                {loading.lifestyle ? '생성 중...' : (generatedLifestyle ? '🔄 무드컷 재생성' : '무드컷 생성')}
              </button>
            </section>

            <Step9InfoEditor
              info={manualInfo}
              spec={manualSpec}
              setInfo={setManualInfo}
              setSpec={setManualSpec}
              sizeHeaders={sizeHeaders}
              setSizeHeaders={setSizeHeaders}
              sizeRows={sizeRows}
              setSizeRows={setSizeRows}
              onUpdate={handleManualInfoUpdate}
              isUpdating={isUpdatingInfo}
            />

            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-gray-800 text-white px-2 py-1 text-xs font-bold rounded">11단계</span>
                <h3 className="text-md font-bold text-gray-900">대표이미지 리사이즈</h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleResizeSquare}
                  disabled={loading.resizeSquare || !generatedMainShots.front}
                  className="w-full py-3 bg-gray-100 text-gray-800 font-bold rounded-lg hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-300 transition-colors"
                >
                  {loading.resizeSquare ? '처리 중...' : '600×600 생성'}
                </button>

                <button
                  onClick={handleResizePortrait}
                  disabled={loading.resizePortrait || !generatedMainShots.front}
                  className="w-full py-3 bg-gray-100 text-gray-800 font-bold rounded-lg hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-300 transition-colors"
                >
                  {loading.resizePortrait ? '처리 중...' : '720×960 생성'}
                </button>
              </div>
            </section>

            <div className="sticky bottom-4 z-10 bg-white/90 backdrop-blur p-4 rounded-xl border border-gray-200 shadow-2xl space-y-3">
                <button onClick={handleMerge} className="bg-studio-black text-white px-8 py-5 rounded-xl font-bold text-xl hover:bg-studio-accent transition-all w-full flex items-center justify-center gap-3">
                    {loading.merge ? '상세페이지 병합 중...' : '✨ Step 10. 상세페이지 전체 병합'}
                </button>
                {finalMergedUrl && (
                    <div className="grid grid-cols-2 gap-4">
                         <button onClick={handleDownloadMergedRequest} className="w-full bg-studio-black text-white px-4 py-3 rounded-lg font-bold text-lg hover:bg-gray-800 transition-colors">⬇ 이미지 저장</button>
                         <button onClick={handleDownloadZipRequest} className="w-full bg-yellow-400 text-black px-4 py-3 rounded-lg font-bold text-lg hover:bg-yellow-500 transition-colors">{loading.zip ? '압축 중...' : '📦 ZIP 다운로드'}</button>
                    </div>
                )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border-l border-gray-200 min-h-screen">
            <div className="sticky top-0 h-screen overflow-y-auto p-8 scrollbar-hide">
                <h3 className="text-xs font-bold text-gray-400 tracking-widest uppercase mb-6 text-center tracking-tighter">라이브 프리뷰</h3>
                <div className="max-w-[400px] mx-auto space-y-6 bg-white shadow-2xl p-4 min-h-[800px]">
                    <div className="border border-gray-100 p-2 relative">
                        <span className="absolute -top-2 -left-2 bg-gray-900 text-white text-[10px] px-1">인트로</span>
                        {generatedTip ? <img src={generatedTip} className="w-full" /> : <div className="h-20 bg-gray-50 flex items-center justify-center text-xs text-gray-300">대기 중...</div>}
                    </div>
                    <div className="border border-gray-100 p-2 relative">
                         <span className="absolute -top-2 -left-2 bg-gray-900 text-white text-[10px] px-1">대표 정면컷</span>
                        {generatedMainShots.front ? <img src={generatedMainShots.front} className="w-full" /> : <div className="h-40 bg-gray-50 flex items-center justify-center text-xs text-gray-300">대기 중...</div>}
                    </div>
                    <div className="border border-gray-100 p-2 relative">
                         <span className="absolute -top-2 -left-2 bg-gray-900 text-white text-[10px] px-1">컬러 뷰</span>
                        {generatedColorView ? <img src={generatedColorView} className="w-full" /> : <div className="h-40 bg-gray-50 flex items-center justify-center text-xs text-gray-300">대기 중...</div>}
                    </div>
                    <div className="border border-gray-100 p-2 relative">
                         <span className="absolute -top-2 -left-2 bg-gray-900 text-white text-[10px] px-1">측면컷</span>
                        {generatedMainShots.side ? <img src={generatedMainShots.side} className="w-full" /> : <div className="h-40 bg-gray-50 flex items-center justify-center text-xs text-gray-300">대기 중...</div>}
                    </div>
                    <div className="border border-gray-100 p-2 relative">
                         <span className="absolute -top-2 -left-2 bg-gray-900 text-white text-[10px] px-1">후면컷</span>
                        {generatedMainShots.back ? <img src={generatedMainShots.back} className="w-full" /> : <div className="h-40 bg-gray-50 flex items-center justify-center text-xs text-gray-300">대기 중...</div>}
                    </div>
                    {/* 6단계 Variations */}
                    {variationFiles.filter(v => !!v.generatedUrl).length > 0 && (
                      <div className="border border-gray-100 p-2 relative">
                        <span className="absolute -top-2 -left-2 bg-gray-900 text-white text-[10px] px-1">아더 컬러</span>
                        <div className="space-y-2">
                          {variationFiles.map((v, i) => (v.generatedUrl ? <img key={i} src={v.generatedUrl} className="w-full" /> : null))}
                        </div>
                      </div>
                    )}
                    {/* 7단계 Details */}
                    {generatedDetailLayout ? (
                      <div className="border border-gray-100 p-2 relative">
                        <span className="absolute -top-2 -left-2 bg-gray-900 text-white text-[10px] px-1">디테일 컷</span>
                        <img src={generatedDetailLayout} className="w-full" />
                      </div>
                    ) : detailImages.length > 0 ? (
                      <div className="border border-gray-100 p-2 relative">
                        <span className="absolute -top-2 -left-2 bg-gray-900 text-white text-[10px] px-1">디테일 컷</span>
                        <div className="space-y-2">
                          {detailImages.map((d, i) => <img key={i} src={d.url} className="w-full" />)}
                        </div>
                      </div>
                    ) : null}
                    {/* 8단계 Lifestyle */}
                    <div className="border border-gray-100 p-2 relative">
                      <span className="absolute -top-2 -left-2 bg-gray-900 text-white text-[10px] px-1">무드컷</span>
                      {generatedLifestyle ? <img src={generatedLifestyle} className="w-full" /> : <div className="h-40 bg-gray-50 flex items-center justify-center text-xs text-gray-300">대기 중...</div>}
                    </div>
                    {/* 9-10단계 Info & Size */}
                    <div className="border border-gray-100 p-2 relative">
                      <span className="absolute -top-2 -left-2 bg-gray-900 text-white text-[10px] px-1">상품 정보 및 사이즈</span>
                      {generatedInfo ? <img src={generatedInfo} className="w-full mb-2" /> : <div className="h-24 bg-gray-50 flex items-center justify-center text-xs text-gray-300 mb-2">대기 중...</div>}
                      {generatedSize ? <img src={generatedSize} className="w-full" /> : <div className="h-24 bg-gray-50 flex items-center justify-center text-xs text-gray-300">대기 중...</div>}
                    </div>
                </div>
            </div>
          </div>
       </div>
    </div>
  );
};

export default App;