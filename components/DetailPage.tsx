
import React from 'react';
import { ProductDetails, GeneratedImage, ShotType } from '../types';

interface DetailPageProps {
  details: ProductDetails;
  mainImages: GeneratedImage[];
  detailImages: GeneratedImage[];
  variationImages: GeneratedImage[]; // Other colors
}

const DetailPage: React.FC<DetailPageProps> = ({ details, mainImages, detailImages, variationImages }) => {
  // Find specific shots
  const mainFront = mainImages.find(img => img.type === ShotType.FULL_BODY);
  const mainSide = mainImages.find(img => img.type === ShotType.SIDE_BODY || img.type === ShotType.SIDE_30);
  const mainBack = mainImages.find(img => img.type === ShotType.BACK_BODY);
  
  // Section Spacing: 2cm approx 75px
  const GAP = "mb-[75px]";
  
  // Use generated detail points if available, otherwise fall back to generics
  const detailPoints = details.detailPoints || [];
  const fallbackDetailLabels = [
      { title: "PREMIUM NECKLINE", description: "깔끔하고 견고한 넥라인 마감으로\n늘어짐 없이 오래 착용 가능합니다." },
      { title: "SLEEVE DETAIL", description: "자연스러운 소매 핏과 편안한 마감으로\n데일리하게 착용하기 좋습니다." },
      { title: "HIGH QUALITY FABRIC", description: "부드러운 터치감의 프리미엄 원단으로\n피부에 닿는 느낌이 쾌적합니다." },
      { title: "FINISHING TOUCH", description: "보이지 않는 곳까지 꼼꼼한 봉제와\n디테일한 마감이 돋보입니다." },
      { title: "POINT DETAIL", description: "심플한 디자인에 은은한 포인트를 더해\n고급스러운 무드를 연출합니다." }
  ];

  return (
    <div className="w-[860px] mx-auto bg-white text-gray-900 shadow-2xl overflow-hidden font-sans pb-[100px]">
      
      {/* 1) Subtitle & 2) Product Name */}
      <div className={`text-center pt-[80px] ${GAP}`}>
        <p className="text-[1.2rem] font-bold tracking-[0.3em] text-gray-400 mb-6 uppercase">{details.brandLabel}</p>
        <div className="text-[1.8rem] font-semibold leading-snug text-gray-900 tracking-tight">{details.productName}</div>
      </div>

      {/* 3) Main Representative Shot (Front) */}
      <div className={`w-full ${GAP}`}>
        {mainFront ? (
          <img src={mainFront.url} alt="Main Front" className="w-full h-auto block" />
        ) : (
          <div className="w-full h-[1000px] bg-gray-100 flex items-center justify-center text-gray-400 font-mono">[Generating Main Front...]</div>
        )}
      </div>

      {/* 4) Short Comment (TIP) */}
      <div className={`px-[60px] text-center ${GAP}`}>
        <div className="border-t border-b border-gray-100 py-10 px-10">
          <p className="text-[1.5rem] leading-relaxed text-gray-600 whitespace-pre-line font-medium break-keep">
            {details.shortComment}
          </p>
        </div>
      </div>

      {/* 5) Detail Cuts Block - Premium Layout */}
      <div className={`w-full px-[30px] ${GAP}`}>
        <div className="flex items-center justify-center mb-12">
          <span className="h-[1px] w-8 bg-gray-300"></span>
          <span className="px-4 text-[1.2rem] font-bold uppercase tracking-widest text-gray-400">Detail View</span>
          <span className="h-[1px] w-8 bg-gray-300"></span>
        </div>
        
        <div className="space-y-[40px]">
          {detailImages.length > 0 ? (
            detailImages.map((img, idx) => {
              // Use dynamic point or fallback
              const point = detailPoints[idx] || fallbackDetailLabels[idx % fallbackDetailLabels.length];
              const isLeft = idx % 2 === 0;

              return (
                  <div key={img.id} className={`flex items-center justify-between gap-[40px] ${!isLeft ? 'flex-row-reverse' : ''}`}>
                      {/* Image */}
                      <div className="w-1/2 aspect-square bg-gray-50">
                          <img src={img.url} alt="Detail" className="w-full h-full object-cover" />
                      </div>
                      
                      {/* Text Box */}
                      <div className="w-1/2 flex flex-col justify-center text-left">
                          <h4 className="text-[1.6rem] font-bold text-gray-900 mb-3 tracking-wide uppercase">{point.title}</h4>
                          <p className="text-[1.4rem] font-medium text-gray-600 mt-4 leading-relaxed whitespace-pre-line">{point.description}</p>
                      </div>
                  </div>
              )
            })
          ) : (
            <div className="text-center text-gray-300 py-10">No details generated yet</div>
          )}
        </div>
      </div>

      {/* 6) 4-Cut Composition */}
      <div className={`w-full px-[20px] ${GAP}`}>
         <div className="flex items-center justify-center mb-6">
          <span className="h-[1px] w-8 bg-gray-300"></span>
          <span className="px-4 text-[1.2rem] font-bold uppercase tracking-widest text-gray-400">Item Check</span>
          <span className="h-[1px] w-8 bg-gray-300"></span>
        </div>
        <div className="grid grid-cols-2 gap-[20px]">
          {/* Front */}
          <div className="relative">
             {mainFront && <img src={mainFront.url} className="w-full h-auto block" alt="Front" />}
             <span className="absolute bottom-3 left-3 text-[1.2rem] bg-white/90 px-3 py-1 tracking-wider text-gray-600 font-bold">FRONT</span>
          </div>
          {/* Side */}
          <div className="relative">
             {mainSide && <img src={mainSide.url} className="w-full h-auto block" alt="Side" />}
             <span className="absolute bottom-3 left-3 text-[1.2rem] bg-white/90 px-3 py-1 tracking-wider text-gray-600 font-bold">SIDE</span>
          </div>
          {/* Back */}
          <div className="relative">
             {mainBack && <img src={mainBack.url} className="w-full h-auto block" alt="Back" />}
             <span className="absolute bottom-3 left-3 text-[1.2rem] bg-white/90 px-3 py-1 tracking-wider text-gray-600 font-bold">BACK</span>
          </div>
          {/* 1st Other Color */}
          <div className="relative">
             {variationImages.length > 0 ? (
               <img src={variationImages[0].url} className="w-full h-auto block" alt="Other Color" />
             ) : (
               <div className="w-full h-full bg-gray-50 flex items-center justify-center text-xs text-gray-400">No Variation</div>
             )}
             <span className="absolute bottom-3 left-3 text-[1.2rem] bg-white/90 px-3 py-1 tracking-wider text-gray-600 font-bold">VARIATION</span>
          </div>
        </div>
      </div>

      {/* 7) Other Colors Front List */}
      {variationImages.length > 0 && (
        <div className={`w-full px-[20px] ${GAP}`}>
           <div className="flex items-center justify-center mb-6">
            <span className="h-[1px] w-8 bg-gray-300"></span>
            <span className="px-4 text-[1.2rem] font-bold uppercase tracking-widest text-gray-400">Color Variations</span>
            <span className="h-[1px] w-8 bg-gray-300"></span>
          </div>
           <div className="space-y-[20px]">
             {variationImages.map((img, idx) => (
               <div key={img.id} className="relative">
                 <img src={img.url} className="w-full h-auto block" alt={`Color ${idx}`} />
                 <div className="text-center mt-3 text-[1.4rem] text-gray-600 font-bold uppercase tracking-widest">
                   {img.label || `Color ${idx + 1}`}
                 </div>
               </div>
             ))}
           </div>
        </div>
      )}

      {/* 8) Product Info (YNM Studio Style) */}
      <div className={`w-full px-[40px] ${GAP}`}>
        <div className="w-full border-t border-gray-300 mt-6">
          <h3 className="text-[1.8rem] font-bold text-center tracking-[0.15em] py-8">PRODUCT INFO</h3>
          <div className="divide-y divide-gray-300 border-b border-gray-300">
             {[
                 { label: 'COLOR', value: variationImages.length > 0 ? variationImages.map(v => v.label).join(', ') : 'Main' },
                 { label: 'SIZE', value: 'FREE' },
                 { label: 'FABRIC', value: details.fabric },
                 { label: 'WASHING', value: details.washingTip || '드라이크리닝 권장' },
                 { label: '제조사', value: 'YNM협력사' },
                 { label: '원산지', value: '중국' },
             ].map((row, i) => (
                 <div key={i} className="flex">
                     <div className="w-1/4 bg-gray-50 px-4 py-4 font-bold text-[1.6rem] flex items-center">{row.label}</div>
                     <div className="w-3/4 px-4 py-4 text-gray-800 font-medium text-[1.6rem] flex items-center">{row.value}</div>
                 </div>
             ))}
          </div>
        </div>
      </div>

      {/* 9) Size Info (YNM Studio Style) */}
      <div className={`w-full px-[40px] ${GAP}`}>
        <h3 className="text-[1.8rem] font-bold text-center tracking-[0.15em] mt-10 mb-8">SIZE INFO</h3>
        <table className="w-full text-center border-t border-b border-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-4 px-4 font-bold text-[1.6rem]">SIZE (단위: CM)</th>
              <th className="py-4 px-4 font-bold text-[1.6rem]">총기장</th>
              <th className="py-4 px-4 font-bold text-[1.6rem]">어깨</th>
              <th className="py-4 px-4 font-bold text-[1.6rem]">가슴</th>
              <th className="py-4 px-4 font-bold text-[1.6rem]">소매길이</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-4 px-4 text-[1.6rem] font-medium">FREE</td>
              <td className="py-4 px-4 text-[1.6rem] font-medium">{details.sizeInfo.totalLength}</td>
              <td className="py-4 px-4 text-[1.6rem] font-medium">{details.sizeInfo.shoulder}</td>
              <td className="py-4 px-4 text-[1.6rem] font-medium">{details.sizeInfo.chest}</td>
              <td className="py-4 px-4 text-[1.6rem] font-medium">{details.sizeInfo.sleeve}</td>
            </tr>
          </tbody>
        </table>
        
        {/* Visual Checkboxes for Specs */}
        <div className="mt-8 space-y-6 pl-4">
             {[
                 { title: '[ 신축성 ]', options: ['없음', '조금있음', '적당함', '좋음'], value: details.specs.stretch },
                 { title: '[ 비침 ]', options: ['없음', '조금비침', '비침', '밝은색상만 비침'], value: details.specs.sheerness },
                 { title: '[ 안감 ]', options: ['없음', '부분안감', '기모안감', '전체안감'], value: details.specs.lining }
             ].map((spec, i) => (
                 <div key={i} className="flex items-center">
                     <span className="font-bold w-32 mr-4 text-[1.6rem]">{spec.title}</span>
                     <div className="flex gap-8">
                         {spec.options.map((opt, j) => {
                             const isChecked = (spec.value || '').includes(opt);
                             return (
                                 <div key={j} className="flex items-center gap-2">
                                     <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[12px] ${isChecked ? 'border-gray-900 text-black' : 'border-gray-300 text-transparent'}`}>
                                         {isChecked && '✔'}
                                     </span>
                                     <span className={isChecked ? 'text-gray-900 font-bold text-[1.4rem]' : 'text-gray-400 text-[1.4rem]'}>{opt}</span>
                                 </div>
                             );
                         })}
                     </div>
                 </div>
             ))}
        </div>
      </div>

      {/* Footer Branding */}
      <div className="text-center pt-20 pb-10">
        <p className="text-[1.2rem] font-bold text-gray-300 tracking-[0.5em] uppercase">Nano Banana Studio</p>
      </div>

    </div>
  );
};

export default DetailPage;
