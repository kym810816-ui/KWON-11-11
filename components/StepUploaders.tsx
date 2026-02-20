import React, { useRef, useState } from 'react';
import { ColorVariantInput, DetailInput, ManualInfoData, SizeHeader, SizeRow, ManualSpecData, DetailPoint, DetailImageItem } from '../types';
import UploadBox from './UploadBox';
import ImageCropEditor from './ImageCropEditor';

// --- SHARED COMPONENTS ---

const ImagePreviewModal: React.FC<{ url: string | null; onClose: () => void }> = ({ url, onClose }) => {
  if (!url) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="relative max-w-4xl max-h-[90vh] w-full flex items-center justify-center">
        <img src={url} alt="Preview" className="max-w-full max-h-[90vh] object-contain rounded-lg" onClick={e => e.stopPropagation()} />
        <button 
          onClick={onClose} 
          className="absolute -top-12 right-0 text-white hover:text-gray-300 text-3xl font-bold"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

// Crop Modal Wrapper
const CropModal: React.FC<{ 
    isOpen: boolean; 
    src: string; 
    onClose: () => void; 
    onSave: (url: string) => void; 
}> = ({ isOpen, src, onClose, onSave }) => {
    if (!isOpen || !src) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white p-6 rounded-xl w-full max-w-lg shadow-2xl relative">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900">이미지 자르기 & 편집</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">✕</button>
                </div>
                
                <ImageCropEditor 
                    src={src} 
                    aspect={1} // Square aspect for details
                    outputWidth={800} 
                    onCropped={(url) => {
                        onSave(url);
                        onClose();
                    }}
                />
            </div>
        </div>
    );
};

// Step 1: Manual Intro (Name + Tip)
interface Step1IntroProps {
  productName: string;
  setProductName: (text: string) => void;
  tipText: string;
  setTipText: (text: string) => void;
  onUpdate: () => void;
}

export const Step1Intro: React.FC<Step1IntroProps> = ({ 
  productName, setProductName, 
  tipText, setTipText, 
  onUpdate 
}) => {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-4">
      <div className="flex items-center gap-2 mb-4">
        <span className="bg-gray-100 text-gray-600 px-2 py-1 text-xs font-bold rounded">1단계</span>
        <h3 className="text-md font-bold text-gray-800">Intro 설정 (상품명 & TIP)</h3>
      </div>
      
      <div className="space-y-4">
        {/* Product Name Input */}
        <div>
          <label className="block text-xs font-bold text-gray-500 mb-1">상품명 (Product Name)</label>
          <textarea
            className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-studio-black bg-gray-50 focus:bg-white transition-colors font-bold resize-none"
            placeholder="상품명을 입력하세요"
            style={{ width: "100%", minHeight: "60px" }}
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
          />
        </div>

        {/* Tip Text Input */}
        <div>
          <label className="block text-xs font-bold text-gray-500 mb-1">TIP 문구 (Short Comment)</label>
          <textarea
            className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-studio-black resize-none bg-gray-50 focus:bg-white transition-colors"
            rows={3}
            placeholder="예: 부드러운 촉감의 데일리 무드 자켓입니다."
            value={tipText}
            onChange={(e) => setTipText(e.target.value)}
          />
        </div>
      </div>

      <button 
        className="w-full mt-4 py-3 bg-white border-2 border-gray-100 text-gray-800 rounded-lg font-bold hover:bg-gray-50 hover:border-gray-200 transition-all flex items-center justify-center gap-2 shadow-sm"
        onClick={onUpdate}
      >
        <span>✓ 텍스트 적용하기 (미리보기)</span>
      </button>
    </div>
  );
};

// Step 2: Main Representative Image Uploader
interface MainUploaderProps {
  frontFile: File | null;
  setFrontFile: (f: File | null) => void;
  backFile: File | null;
  setBackFile: (f: File | null) => void;
  colorName: string;
  setColorName: (s: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  hasResult: boolean;
}

export const MainUploader: React.FC<MainUploaderProps> = ({ 
  frontFile, setFrontFile, 
  backFile, setBackFile,
  colorName, setColorName, 
  onGenerate, isGenerating, hasResult 
}) => {
  const handleFrontFiles = (files: File[]) => {
    if (files.length > 0) setFrontFile(files[0]);
  };

  const handleBackFiles = (files: File[]) => {
    if (files.length > 0) setBackFile(files[0]);
  };

  return (
    <div className="bg-white p-6 rounded-xl border-2 border-studio-black shadow-lg">
      <div className="flex items-center gap-2 mb-4">
        <span className="bg-studio-black text-white px-2 py-1 text-xs font-bold rounded">2단계</span>
        <h3 className="text-lg font-bold text-gray-900">대표 기본컷 이미지 업로드</h3>
      </div>
      <p className="text-sm text-gray-500 mb-6 leading-relaxed">
        정면 이미지(필수)와 후면 이미지(선택)를 업로드해주세요.<br/>
        이 단계는 이미지 업로드만 진행하며, <br/>
        <span className="text-studio-black font-bold">3단계부터 업로드한 이미지를 참고해서 자동 생성 이미지가 만들어집니다.</span>
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
           {!frontFile ? (
            <UploadBox label="📸 정면 이미지 (필수)" onFiles={handleFrontFiles} className="h-64">
              <div className="flex flex-col items-center group">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                   <span className="text-2xl">front</span>
                </div>
                <span className="text-xs font-bold text-gray-400">클릭, 드래그 또는 Ctrl+V</span>
              </div>
            </UploadBox>
          ) : (
            <div>
              <div className="block text-xs font-bold text-gray-700 mb-2">📸 정면 이미지 (필수)</div>
              <div className="relative group h-64">
                <img src={URL.createObjectURL(frontFile)} alt="Main Front" className="w-full h-full object-cover rounded-lg shadow-md border border-gray-200" />
                <button 
                  onClick={() => { setFrontFile(null); setColorName(''); }}
                  className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center shadow-lg transition-transform hover:scale-110 text-xs"
                >
                  ✕
                </button>
                <div className="absolute bottom-2 left-2 bg-black/70 text-white text-[10px] px-2 py-1 rounded">Main Front</div>
              </div>
            </div>
          )}
        </div>

        <div>
           {!backFile ? (
            <UploadBox label="🔙 후면 이미지 (선택 / 권장)" onFiles={handleBackFiles} className="h-64 border-gray-200 bg-white hover:border-studio-accent">
               <div className="flex flex-col items-center group">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:bg-white transition-colors">
                     <span className="text-2xl text-gray-300 group-hover:text-studio-accent">+</span>
                  </div>
                  <span className="text-xs text-gray-400">후면 참고용 업로드</span>
               </div>
            </UploadBox>
          ) : (
            <div>
              <div className="block text-xs font-bold text-gray-500 mb-2">🔙 후면 이미지 (선택 / 권장)</div>
              <div className="relative group h-64">
                <img src={URL.createObjectURL(backFile)} alt="Ref Back" className="w-full h-full object-cover rounded-lg shadow-md border border-gray-200 opacity-90" />
                <button 
                  onClick={() => setBackFile(null)}
                  className="absolute top-2 right-2 bg-gray-500 hover:bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center shadow-lg transition-transform hover:scale-110 text-xs"
                >
                  ✕
                </button>
                <div className="absolute bottom-2 left-2 bg-studio-accent text-white text-[10px] px-2 py-1 rounded">Back Reference</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4 pt-2 border-t border-gray-100">
         <div>
           <label className="text-xs font-bold text-studio-accent block mb-1 tracking-wider uppercase">색상 텍스트 입력</label>
           <input 
             type="text"
             value={colorName}
             onChange={(e) => setColorName(e.target.value)}
             placeholder="예: 브라운 Brown"
             className="w-full border-b-2 border-gray-200 focus:border-studio-black outline-none py-3 text-lg font-bold bg-transparent transition-colors"
           />
           <p className="text-[11px] text-gray-400 mt-2 leading-relaxed">
             * 입력된 텍스트는 모든 생성 이미지에 그대로 사용됩니다.
           </p>
         </div>
         
         <button 
           onClick={onGenerate}
           disabled={isGenerating || !colorName || !frontFile}
           className="w-full py-3 bg-studio-black text-white font-bold rounded-lg hover:bg-studio-accent disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
         >
            {isGenerating ? '생성 중...' : (hasResult ? '🔄 대표 정면컷 다시 생성하기' : '대표 정면컷 생성')}
         </button>
      </div>
    </div>
  );
};

// Generic Optional Uploader
interface OptionalUploaderProps {
  stepNumber: string;
  title: string;
  file: File | null;
  setFile: (f: File | null) => void;
  description: string;
  onGenerate?: () => void;
  isGenerating?: boolean;
  buttonLabel?: string;
  hasResult?: boolean;
  useAsReference?: boolean;
  disabled?: boolean;
}

export const OptionalUploader: React.FC<OptionalUploaderProps> = ({ 
  stepNumber, title, file, setFile, description, onGenerate, isGenerating, buttonLabel, hasResult, useAsReference = false, disabled = false 
}) => {
  const handleFiles = (files: File[]) => {
    if (files.length > 0) setFile(files[0]);
  };

  return (
    <div className={`bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="bg-gray-100 text-gray-600 px-2 py-1 text-xs font-bold rounded">{stepNumber}단계</span>
          <h3 className="text-md font-bold text-gray-800">{title}</h3>
        </div>
        {!file && !onGenerate && <span className="text-[10px] bg-studio-accent/10 text-studio-accent px-2 py-1 rounded font-bold">자동생성 가능</span>}
      </div>
      
      {!file ? (
        <div className="space-y-3">
           <p className="text-xs text-gray-400">{description}</p>
           
           <UploadBox onFiles={handleFiles} disabled={disabled} className="py-8">
              <div className="flex flex-col items-center gap-2 text-gray-400">
                  <span className="text-lg">+</span>
                  <span className="text-xs font-bold">직접 업로드하기 (선택)</span>
              </div>
           </UploadBox>
           
           {onGenerate && (
             <button 
                onClick={onGenerate}
                disabled={isGenerating}
                className="w-full py-3 mt-2 bg-gray-800 text-white font-bold rounded-lg hover:bg-gray-700 disabled:bg-gray-300 transition-colors"
             >
                {isGenerating ? '생성 중...' : (hasResult ? `🔄 ${buttonLabel || '재생성'}` : (buttonLabel || '생성하기'))}
             </button>
           )}
        </div>
      ) : (
        <div className="space-y-3">
            <div className="relative group">
              <img src={URL.createObjectURL(file)} alt="Uploaded" className="w-full h-48 object-cover rounded-lg shadow-sm" />
              <button 
                onClick={() => setFile(null)}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center shadow-md text-xs hover:bg-red-600"
              >
                ✕
              </button>
              {useAsReference && <div className="absolute bottom-2 left-2 bg-studio-accent text-white text-[10px] px-2 py-1 rounded">참고 이미지로 사용됨</div>}
            </div>
            {onGenerate && (
             <button 
                onClick={onGenerate}
                disabled={isGenerating}
                className="w-full py-3 bg-gray-800 text-white font-bold rounded-lg hover:bg-gray-700 disabled:bg-gray-300 transition-colors"
             >
                {isGenerating ? '생성 중...' : (hasResult ? `🔄 ${buttonLabel || '재생성'}` : (buttonLabel || '생성하기'))}
             </button>
           )}
        </div>
      )}
    </div>
  );
};

// Step 5: Multi Variants
interface MultiVariantUploaderProps {
  variants: ColorVariantInput[];
  setVariants: React.Dispatch<React.SetStateAction<ColorVariantInput[]>>;
  onGenerate: () => void;
  onGenerateOne: (id: string) => void;
  isGenerating: boolean;
  loadingMap?: Record<string, boolean>;
  hasResult: boolean;
}

export const MultiVariantUploader: React.FC<MultiVariantUploaderProps> = ({ 
  variants, 
  setVariants, 
  onGenerate, 
  onGenerateOne, 
  isGenerating, 
  loadingMap, 
  hasResult 
}) => {
  const handleFiles = (files: File[]) => {
    const newFiles = files.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      colorName: file.name.split('.')[0] 
    }));
    setVariants([...variants, ...newFiles]);
  };

  const removeVariant = (id: string) => {
    setVariants(variants.filter(v => v.id !== id));
  };

  const updateColorName = (id: string, name: string) => {
    setVariants(variants.map(v => v.id === id ? { ...v, colorName: name } : v));
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="bg-gray-100 text-gray-600 px-2 py-1 text-xs font-bold rounded">6단계 (필수)</span>
          <h3 className="text-md font-bold text-gray-800">아더컬러 정면컷 생성 (Variation)</h3>
        </div>
      </div>
      
      <p className="text-xs text-gray-400 mb-6 leading-relaxed">
        다른 색상 제품의 정면 사진을 업로드하세요.<br/>
        대표 정면컷과 동일한 구도와 배경으로 아더컬러 정면컷을 생성합니다.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {variants.map((item, idx) => {
          const isLoadingThis = loadingMap?.[`variation_${item.id}`];

          return (
            <div key={item.id} className="flex flex-col gap-2 bg-gray-50 p-3 rounded-xl border border-gray-100 relative group">
              <button onClick={() => removeVariant(item.id)} className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] z-10 shadow-sm">✕</button>
              {/* Changed to aspect-square as requested */}
              <div className="w-full aspect-square rounded-lg overflow-hidden bg-white shadow-sm border border-gray-200 relative">
                <img 
                  src={item.generatedUrl || URL.createObjectURL(item.file)} 
                  alt={`Variation ${idx + 1}`} 
                  className={`w-full h-full object-cover transition-opacity ${isLoadingThis ? 'opacity-50' : ''}`} 
                />
                {isLoadingThis && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
                {item.generatedUrl && !isLoadingThis && (
                  <div className="absolute top-2 left-2 bg-studio-accent text-white text-[9px] px-1.5 py-0.5 rounded font-bold shadow-sm">
                    Generated
                  </div>
                )}
              </div>
              <div className="w-full">
                <label className="block text-[10px] font-bold text-gray-400 mb-1 ml-1">색상명 (필수)</label>
                <input 
                    type="text" 
                    value={item.colorName}
                    onChange={(e) => updateColorName(item.id, e.target.value)}
                    className="w-full px-2 py-1.5 rounded border border-gray-300 text-xs focus:outline-none focus:border-studio-black bg-white"
                    placeholder="예: 블랙 / 화이트"
                  />
              </div>
              <button 
                onClick={() => onGenerateOne(item.id)}
                disabled={isLoadingThis || isGenerating}
                className="mt-1 w-full py-1.5 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-700 disabled:bg-gray-300 transition-colors"
              >
                {isLoadingThis ? '생성 중...' : (item.generatedUrl ? '🔄 다시 생성' : '개별 생성')}
              </button>
            </div>
          );
        })}

        {/* Updated placeholder aspect ratio */}
        <UploadBox onFiles={handleFiles} multiple className="aspect-square min-h-[150px] border-gray-300">
           <div className="flex flex-col items-center gap-2 text-gray-400">
             <span className="text-2xl font-light">+</span>
             <span className="text-xs font-bold">이미지 추가</span>
           </div>
        </UploadBox>
      </div>

      <button 
        onClick={onGenerate}
        disabled={isGenerating || variants.length === 0}
        className="w-full py-3 bg-gray-800 text-white font-bold rounded-lg hover:bg-gray-700 disabled:bg-gray-300 transition-colors"
      >
        {isGenerating ? '아더컬러 정면컷 생성 중...' : (hasResult ? '🔄 전체 재생성' : '전체 생성하기')}
      </button>
    </div>
  );
};

// Step 6: Color View Grid
interface ColorViewStepProps {
  onGenerate: () => void;
  isGenerating: boolean;
  hasResult: boolean;
  mainImageExists: boolean;
  variantCount: number;
}

export const ColorViewStep: React.FC<ColorViewStepProps> = ({ onGenerate, isGenerating, hasResult, mainImageExists, variantCount }) => {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mt-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="bg-gray-100 text-gray-600 px-2 py-1 text-xs font-bold rounded">3단계</span>
          <h3 className="text-md font-bold text-gray-800">컬러뷰(Color View) 생성</h3>
        </div>
      </div>
      <p className="text-xs text-gray-400 mb-4 leading-relaxed">
        대표 정면컷과 생성된 아더컬러 정면컷({variantCount}장)을 모아<br/>
        한 눈에 비교할 수 있는 컬러뷰 그리드 이미지를 생성합니다.
      </p>
      <button 
        onClick={onGenerate}
        disabled={isGenerating || !mainImageExists}
        style={{ width: '33%' }}
        className="py-3 bg-gray-800 text-white font-bold rounded-lg hover:bg-gray-700 disabled:bg-gray-300 transition-colors disabled:cursor-not-allowed"
      >
        {isGenerating ? '생성 중...' : (hasResult ? '재생성' : '컬러뷰 생성하기')}
      </button>
      {!mainImageExists && (
        <p className="text-[10px] text-red-400 mt-2 font-bold">
          * Step 2 대표 정면컷 생성 후 이용 가능합니다.
        </p>
      )}
    </div>
  );
};

// Step 7: New Detail Panel (Dark Theme, Thumbnails, Editing)
interface Step7DetailPanelProps {
  detailImages: DetailImageItem[];
  setDetailImages: React.Dispatch<React.SetStateAction<DetailImageItem[]>>;
  onAutoGenerate: () => void;
  onRemoveText: () => void;
  onUpscale: () => void;
  isGenerating: boolean;
}

export const Step7DetailPanel: React.FC<Step7DetailPanelProps> = ({
  detailImages,
  setDetailImages,
  onAutoGenerate,
  onRemoveText,
  onUpscale,
  isGenerating
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFiles = (files: File[]) => {
    if (detailImages.length + files.length > 4) {
      alert("디테일컷은 최대 4장까지 가능합니다.");
      return;
    }
    const newItems: DetailImageItem[] = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      url: URL.createObjectURL(file),
      file,
      isSelected: false
    }));
    setDetailImages([...detailImages, ...newItems]);
  };

  const handleToggleSelect = (id: string) => {
    setDetailImages(prev => prev.map(item => item.id === id ? { ...item, isSelected: !item.isSelected } : item));
  };

  const handleSelectAll = () => {
    setDetailImages(prev => prev.map(item => ({ ...item, isSelected: true })));
  };

  const handleDeselectAll = () => {
    setDetailImages(prev => prev.map(item => ({ ...item, isSelected: false })));
  };
  
  const handleRemove = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setDetailImages(prev => prev.filter(i => i.id !== id));
  };
  
  const handlePreview = (e: React.MouseEvent, url: string) => {
      e.stopPropagation();
      setPreviewUrl(url);
  }

  // Drag & Drop
  const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          handleFiles(Array.from(e.dataTransfer.files));
      }
  };
  
  // Paste
  const handlePaste = (e: React.ClipboardEvent) => {
      if (e.clipboardData.files && e.clipboardData.files.length > 0) {
          handleFiles(Array.from(e.clipboardData.files));
      }
  };

  return (
    <>
      <ImagePreviewModal url={previewUrl} onClose={() => setPreviewUrl(null)} />
      <div className="bg-white p-0 rounded-xl overflow-hidden shadow-lg border border-gray-200 mt-4">
        <div className="p-5 border-b border-gray-100 flex items-center gap-2 bg-white">
           <span className="bg-gray-900 text-white px-2 py-1 text-xs font-bold rounded">7단계</span>
           <h3 className="text-lg font-bold text-gray-900">디테일 컷 (2~4장)</h3>
        </div>
        
        {/* Dark Panel Area */}
        <div 
          className="bg-[#1a1a1a] p-6 text-center focus:outline-none"
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onPaste={handlePaste}
          tabIndex={0}
        >
           {/* Thumbnails Grid */}
           <div className="grid grid-cols-4 gap-4 mb-6 min-h-[120px]">
              {detailImages.map((img) => (
                  <div 
                      key={img.id} 
                      onClick={() => handleToggleSelect(img.id)}
                      className={`
                          relative aspect-[4/5] bg-gray-800 rounded-lg overflow-hidden cursor-pointer group transition-all
                          ${img.isSelected ? 'ring-4 ring-blue-500 border-transparent' : 'border border-gray-600 hover:border-gray-400'}
                      `}
                  >
                      <img src={img.url} className="w-full h-full object-cover" alt="detail" />
                      
                      {/* Checkbox */}
                      <div className={`absolute top-2 left-2 w-6 h-6 rounded-md border-2 ${img.isSelected ? 'bg-blue-500 border-blue-500' : 'bg-black/40 border-white/60'} flex items-center justify-center transition-colors`}>
                          {img.isSelected && <span className="text-white text-xs font-bold">✓</span>}
                      </div>

                      {/* Remove Button */}
                      <button 
                          onClick={(e) => handleRemove(img.id, e)}
                          className="absolute top-2 right-2 w-6 h-6 bg-red-500/80 text-white rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-600"
                          title="삭제"
                      >
                          ✕
                      </button>

                      {/* Zoom Button */}
                       <button 
                          onClick={(e) => handlePreview(e, img.url)}
                          className="absolute bottom-2 right-2 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                          title="확대보기"
                      >
                          🔍
                      </button>
                  </div>
              ))}
              
              {/* Empty Slots */}
              {Array.from({ length: Math.max(0, 4 - detailImages.length) }).map((_, i) => (
                  <div key={i} className="aspect-[4/5] bg-[#222] rounded-lg border border-[#333] flex items-center justify-center hover:border-[#444] transition-colors">
                      <span className="text-gray-600 text-3xl font-light">+</span>
                  </div>
              ))}
           </div>

           {/* Upload Text */}
           <div 
              onClick={() => fileInputRef.current?.click()}
              className="text-gray-400 text-sm cursor-pointer hover:text-white transition-colors py-4 border-t border-gray-800 flex flex-col items-center gap-1"
           >
              <div>
                <span className="text-blue-400 font-bold hover:underline">파일 업로드</span>, 드래그 & 드롭, 또는 붙여넣기.
              </div>
              <input 
                  ref={fileInputRef}
                  type="file" 
                  multiple 
                  className="hidden" 
                  onChange={e => e.target.files && handleFiles(Array.from(e.target.files))} 
              />
           </div>
        </div>

        {/* Buttons Area */}
        <div className="p-6 bg-gray-50 space-y-3 border-t border-gray-200">
            {/* Row 1: Selection Buttons */}
            <div className="flex gap-3">
                <button onClick={handleSelectAll} className="flex-1 py-3 bg-white border border-gray-200 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors text-gray-700 shadow-sm">
                    전체 선택
                </button>
                <button onClick={handleDeselectAll} className="flex-1 py-3 bg-white border border-gray-200 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors text-gray-700 shadow-sm">
                    선택 해제
                </button>
            </div>

            {/* Row 2: Remove Text */}
            <button 
              onClick={onRemoveText}
              disabled={isGenerating || detailImages.filter(i => i.isSelected).length === 0}
              className="w-full py-3 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-800 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-50 disabled:bg-gray-100 transition-all shadow-sm flex items-center justify-center gap-2"
            >
               ✨ 선택된 디테일 컷 텍스트 제거
            </button>

            {/* Row 3: Upscale */}
            <button 
               onClick={onUpscale}
               disabled={isGenerating || detailImages.filter(i => i.isSelected).length === 0}
               className="w-full py-3 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-800 hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200 disabled:opacity-50 disabled:bg-gray-100 transition-all shadow-sm flex items-center justify-center gap-2"
            >
               ✨ 선택된 디테일 컷 화질 개선
            </button>

            {/* Row 4: Auto Generate */}
            <button 
               onClick={onAutoGenerate}
               disabled={isGenerating}
               className="w-full py-4 bg-studio-black text-white rounded-lg text-md font-bold hover:bg-studio-accent transition-colors shadow-md flex items-center justify-center gap-2 mt-2"
            >
               {isGenerating ? '생성 중...' : '✂ 메인 이미지에서 디테일 컷 자동 생성'}
            </button>
        </div>
      </div>
    </>
  );
};

// Step 7-2: Detail Text Editor
interface Step7DetailEditorProps {
  images: string[];
  points: DetailPoint[];
  setPoints: (points: DetailPoint[]) => void;
  onUpdate: () => void;
  isUpdating: boolean;
  onDelete: (index: number) => void;
  onAutoGenerateText: () => void; 
  isGeneratingText: boolean; 
  onImageUpdate: (index: number, newUrl: string) => void; // New Prop
}

export const Step7DetailEditor: React.FC<Step7DetailEditorProps> = ({
  images,
  points,
  setPoints,
  onUpdate,
  isUpdating,
  onDelete,
  onAutoGenerateText,
  isGeneratingText,
  onImageUpdate
}) => {
  const [editingImageIndex, setEditingImageIndex] = useState<number | null>(null);

  const handlePointChange = (index: number, field: keyof DetailPoint, value: string) => {
    const next = [...points];
    // Ensure object exists
    if (!next[index]) next[index] = { title: '', description: '' };
    next[index] = { ...next[index], [field]: value };
    setPoints(next);
  };

  const handleSaveCrop = (url: string) => {
      if (editingImageIndex !== null) {
          onImageUpdate(editingImageIndex, url);
      }
  };

  return (
    <>
        <CropModal 
            isOpen={editingImageIndex !== null}
            src={editingImageIndex !== null ? images[editingImageIndex] : ''}
            onClose={() => setEditingImageIndex(null)}
            onSave={handleSaveCrop}
        />

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mt-4">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-md font-bold text-gray-800">디테일컷 텍스트 수정</h3>
            {/* New Button */}
            <button 
                onClick={onAutoGenerateText}
                disabled={isGeneratingText}
                className="px-4 py-2 bg-blue-50 text-blue-600 text-xs font-bold rounded hover:bg-blue-100 transition-colors flex items-center gap-1 shadow-sm border border-blue-100"
            >
                {isGeneratingText ? (
                    <>
                        <span className="animate-spin">⏳</span> AI 텍스트 작성 중...
                    </>
                ) : (
                    <>
                        ✨ AI 텍스트 자동 생성 (전체)
                    </>
                )}
            </button>
        </div>
        <p className="text-xs text-gray-400 mb-6">생성된 디테일컷의 설명을 수정하여 상세페이지에 적용합니다. 글자수 제한 없이 긴 설명이 가능합니다.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {images.map((img, idx) => {
            const point = points[idx] || { title: '', description: '' };
            return (
                <div key={idx} className="flex flex-col gap-2 relative group">
                {/* Image Preview */}
                <div className="w-full aspect-square rounded-lg overflow-hidden border border-gray-200 bg-gray-50 relative">
                    <img src={img} alt={`Detail ${idx+1}`} className="w-full h-full object-cover" />
                    <button
                        onClick={() => onDelete(idx)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center shadow-md hover:bg-red-600 transition-colors z-10"
                        title="삭제"
                    >
                        ✕
                    </button>
                    {/* Crop Button */}
                    <button
                        onClick={() => setEditingImageIndex(idx)}
                        className="absolute bottom-2 right-2 bg-black/70 text-white px-3 py-1 rounded text-xs font-bold hover:bg-black transition-colors backdrop-blur-sm flex items-center gap-1"
                    >
                        ✂ 자르기
                    </button>
                </div>
                
                {/* Editors */}
                <div className="space-y-2">
                    <input 
                    className="w-full p-2 text-xs font-bold border border-gray-300 rounded bg-gray-50 focus:bg-white focus:outline-none focus:border-studio-black"
                    placeholder="디테일 제목 (예: FABRIC DETAIL)"
                    value={point.title}
                    onChange={(e) => handlePointChange(idx, 'title', e.target.value)}
                    />
                    <textarea
                    className="w-full p-2 text-xs border border-gray-300 rounded bg-gray-50 focus:bg-white focus:outline-none focus:border-studio-black resize-none"
                    rows={6} // Increased rows for longer text
                    placeholder="디테일 설명을 입력하세요."
                    value={point.description}
                    onChange={(e) => handlePointChange(idx, 'description', e.target.value)}
                    />
                </div>
                </div>
            );
            })}
        </div>

        <button 
            onClick={onUpdate}
            disabled={isUpdating}
            className="w-full mt-6 py-3 bg-gray-900 text-white text-xs font-bold rounded-lg disabled:opacity-60 hover:bg-studio-accent transition-colors"
        >
            {isUpdating ? '텍스트 적용 중...' : '✓ 디테일 텍스트 적용하기 (미리보기 업데이트)'}
        </button>
        </div>
    </>
  );
};

// Step 9-2: Manual Info Editor
interface Step9InfoEditorProps {
  info: ManualInfoData;
  spec: ManualSpecData;
  setInfo: (v: ManualInfoData) => void;
  setSpec: (v: ManualSpecData) => void;
  
  sizeHeaders: SizeHeader[];
  setSizeHeaders: (headers: SizeHeader[]) => void;
  sizeRows: SizeRow[];
  setSizeRows: (rows: SizeRow[]) => void;

  onUpdate: () => void;
  isUpdating: boolean;
}

export const Step9InfoEditor: React.FC<Step9InfoEditorProps> = ({
  info,
  spec,
  setInfo,
  setSpec,
  sizeHeaders,
  setSizeHeaders,
  sizeRows,
  setSizeRows,
  onUpdate,
  isUpdating,
}) => {
  const handleHeaderChange = (index: number, value: string) => {
    const next = [...sizeHeaders];
    next[index] = { ...next[index], label: value };
    setSizeHeaders(next);
  };

  const handleRowValueChange = (rowIndex: number, colIndex: number, value: string) => {
    const next = [...sizeRows];
    const row = { ...next[rowIndex] };
    const vals = [...row.values];
    vals[colIndex] = value;
    row.values = vals;
    next[rowIndex] = row;
    setSizeRows(next);
  };

  const addRow = () => {
    setSizeRows([
      ...sizeRows,
      { sizeName: '', values: Array(sizeHeaders.length).fill('') },
    ]);
  };

  const removeRow = (idx: number) => {
    setSizeRows(sizeRows.filter((_, i) => i !== idx));
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mt-4">
      <div className="flex items-center gap-2 mb-4">
        <span className="bg-gray-100 text-gray-600 px-2 py-1 text-xs font-bold rounded">
          9단계
        </span>
        <h3 className="text-md font-bold text-gray-800">
          Info & Size Table (수동 편집)
        </h3>
      </div>
      <p className="text-xs text-gray-400 mb-6">자동 생성된 정보를 수정하여 적용할 수 있습니다.</p>

      {/* INFO 영역 */}
      <div className="grid grid-cols-2 gap-3 mb-6 text-xs">
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-gray-500">COLOR</span>
          <input
            className="border rounded px-2 py-2 bg-gray-50 focus:bg-white transition-colors outline-none focus:border-studio-black"
            value={info.color}
            onChange={(e) => setInfo({ ...info, color: e.target.value })}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-gray-500">SIZE</span>
          <input
            className="border rounded px-2 py-2 bg-gray-50 focus:bg-white transition-colors outline-none focus:border-studio-black"
            value={info.size}
            onChange={(e) => setInfo({ ...info, size: e.target.value })}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-gray-500">FABRIC</span>
          <input
            className="border rounded px-2 py-2 bg-gray-50 focus:bg-white transition-colors outline-none focus:border-studio-black"
            value={info.fabric}
            onChange={(e) => setInfo({ ...info, fabric: e.target.value })}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-gray-500">WASHING</span>
          <input
            className="border rounded px-2 py-2 bg-gray-50 focus:bg-white transition-colors outline-none focus:border-studio-black"
            value={info.washing}
            onChange={(e) => setInfo({ ...info, washing: e.target.value })}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-gray-500">제조사</span>
          <input
            className="border rounded px-2 py-2 bg-gray-50 focus:bg-white transition-colors outline-none focus:border-studio-black"
            value={info.manufacturer}
            onChange={(e) => setInfo({ ...info, manufacturer: e.target.value })}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-gray-500">원산지</span>
          <input
            className="border rounded px-2 py-2 bg-gray-50 focus:bg-white transition-colors outline-none focus:border-studio-black"
            value={info.origin}
            onChange={(e) => setInfo({ ...info, origin: e.target.value })}
          />
        </label>
      </div>

      {/* SIZE TABLE 편집 영역 */}
      <div className="mb-6 space-y-4">
          <h4 className="text-sm font-bold text-gray-800">SIZE INFO 편집</h4>

          {/* 헤더 편집 */}
          <div className="text-xs font-semibold text-gray-500">SIZE INFO 표 헤더 수정</div>
          <div className="grid grid-cols-[80px_repeat(4,minmax(0,1fr))_30px] gap-2 mb-3 items-center">
            <div className="text-[10px] font-bold text-gray-400 text-center">SIZE (단위: CM)</div>
            {sizeHeaders.map((h, idx) => (
              <input
                key={h.id}
                className="border rounded px-2 py-1 text-xs text-center font-bold bg-gray-50 focus:bg-white outline-none focus:border-studio-black"
                value={h.label}
                onChange={(e) => handleHeaderChange(idx, e.target.value)}
              />
            ))}
            <div></div>
          </div>

          {/* 데이터 행 편집 */}
          <div className="space-y-2">
            {sizeRows.map((row, rIdx) => (
              <div key={rIdx} className="grid grid-cols-[80px_repeat(4,minmax(0,1fr))_30px] gap-2 items-center">
                 {/* Size Name */}
                 <input
                    className="border rounded px-2 py-1.5 text-xs font-bold text-center outline-none focus:border-studio-black"
                    value={row.sizeName}
                    onChange={(e) => {
                      const next = [...sizeRows];
                      next[rIdx] = { ...next[rIdx], sizeName: e.target.value };
                      setSizeRows(next);
                    }}
                    placeholder="SIZE"
                 />
                 {/* Dynamic Values */}
                 {sizeHeaders.map((_, cIdx) => (
                    <input
                      key={cIdx}
                      className="border rounded px-2 py-1.5 text-xs text-center outline-none focus:border-studio-black"
                      value={row.values[cIdx] ?? ''}
                      onChange={(e) => handleRowValueChange(rIdx, cIdx, e.target.value)}
                    />
                 ))}
                 {/* Remove Button */}
                 <button
                    type="button"
                    className="text-red-400 hover:text-red-600 font-bold text-xs"
                    onClick={() => removeRow(rIdx)}
                 >
                   ✕
                 </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="text-xs px-3 py-1 border rounded hover:bg-gray-50 font-bold text-gray-600"
            onClick={addRow}
          >
            + 행 추가
          </button>
      </div>

      {/* SPEC 체크 (신축성/비침/안감) */}
      <div className="mb-6 text-xs space-y-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
        <div>
          <span className="font-bold mr-3 inline-block w-12">신축성</span>
          {["없음", "조금있음", "적당함", "좋음"].map((v) => (
            <label key={v} className="mr-3 cursor-pointer">
              <input
                type="radio"
                className="mr-1 align-middle"
                checked={spec.stretch === v}
                onChange={() => setSpec({ ...spec, stretch: v as any })}
              />
              <span className="align-middle">{v}</span>
            </label>
          ))}
        </div>
        <div>
          <span className="font-bold mr-3 inline-block w-12">비침</span>
          {["없음", "조금비침", "비침", "밝은색상만 비침"].map((v) => (
            <label key={v} className="mr-3 cursor-pointer">
              <input
                type="radio"
                className="mr-1 align-middle"
                checked={spec.seeThrough === v}
                onChange={() => setSpec({ ...spec, seeThrough: v as any })}
              />
              <span className="align-middle">{v}</span>
            </label>
          ))}
        </div>
        <div>
          <span className="font-bold mr-3 inline-block w-12">안감</span>
          {["없음", "부분안감", "기모안감", "전체안감"].map((v) => (
            <label key={v} className="mr-3 cursor-pointer">
              <input
                type="radio"
                className="mr-1 align-middle"
                checked={spec.lining === v}
                onChange={() => setSpec({ ...spec, lining: v as any })}
              />
              <span className="align-middle">{v}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onUpdate}
        disabled={isUpdating}
        className="w-full py-3 bg-studio-black text-white text-sm font-bold rounded-lg disabled:opacity-60 hover:bg-studio-accent transition-colors"
      >
        {isUpdating ? "Info & Size 다시 생성 중..." : "✓ 수정한 내용으로 Info & Size 적용하기"}
      </button>
    </div>
  );
};