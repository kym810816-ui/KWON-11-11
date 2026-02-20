
import React, { useEffect, useRef, useState } from "react";

interface ImageCropEditorProps {
  /** 편집할 이미지 URL (업로드 후 URL.createObjectURL(file) 등) */
  src: string;
  /** 크롭 비율 (기본 1 = 정사각형) */
  aspect?: number;
  /** 결과 이미지 가로 픽셀 (세로는 aspect로 자동 계산) */
  outputWidth?: number;
  /** 잘라낸 결과 (dataURL) 콜백 */
  onCropped: (dataUrl: string) => void;
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;

const ImageCropEditor: React.FC<ImageCropEditorProps> = ({
  src,
  aspect = 1,
  outputWidth = 800,
  onCropped,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);

  // container 크기
  const [size, setSize] = useState({ width: 0, height: 0 });

  // 드래그/줌 상태
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // 이미지 로드
  useEffect(() => {
    if (!src) return;
    const image = new Image();
    image.crossOrigin = "Anonymous"; // Added for CORS safety
    image.src = src;
    image.onload = () => setImg(image);
    return () => {
      setImg(null);
    };
  }, [src]);

  // container 크기 세팅
  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const w = rect.width;
      setSize({ width: w, height: w / aspect });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [aspect]);

  // 드래그 시작
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setDragging(true);
    setDragStart({
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    });
  };

  // 드래그 중
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    const nx = e.clientX - dragStart.x;
    const ny = e.clientY - dragStart.y;
    setOffset({ x: nx, y: ny });
  };

  // 드래그 종료
  const stopDrag = () => setDragging(false);

  // 휠 줌
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = -e.deltaY / 500;
    setScale((prev) => {
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev + delta));
      return next;
    });
  };

  const zoom = (dir: "in" | "out") => {
    setScale((prev) => {
      const step = dir === "in" ? 0.1 : -0.1;
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev + step));
      return next;
    });
  };

  // 실제 크롭 (canvas)
  const handleCrop = () => {
    if (!img || !size.width || !size.height) return;

    const cropW = outputWidth;
    const cropH = Math.round(outputWidth / aspect);

    const canvas = document.createElement("canvas");
    canvas.width = cropW;
    canvas.height = cropH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // container 내에서의 확대 배율 (이미지→렌더링)
    const baseScale = size.width / img.width; // 이미지가 container 가로에 맞춰지는 기준
    const renderScale = baseScale * scale;

    // container (0,0) 이 이미지의 어느 위치인지 계산
    // container에서 (0,0)은 이미지 좌표 (-offset.x, -offset.y)를 의미
    const srcX = -offset.x / renderScale;
    const srcY = -offset.y / renderScale;
    const srcW = size.width / renderScale;
    const srcH = size.height / renderScale;

    // 흰색 배경 초기화
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cropW, cropH);

    ctx.drawImage(
      img,
      srcX,
      srcY,
      srcW,
      srcH,
      0,
      0,
      cropW,
      cropH
    );

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    onCropped(dataUrl);
  };

  // 이미지 스타일 계산
  let imgStyle: React.CSSProperties = {};
  if (img && size.width) {
    const baseScale = size.width / img.width;
    const renderScale = baseScale * scale;
    imgStyle = {
      width: img.width * renderScale,
      height: img.height * renderScale,
      transform: `translate(${offset.x}px, ${offset.y}px)`,
    };
  }

  return (
    <div className="space-y-3 select-none">
      {/* 편집 프레임 */}
      <div
        ref={containerRef}
        style={{ height: size.height || undefined }}
        className="relative w-full overflow-hidden rounded-2xl bg-gray-900 border border-gray-700 shadow-inner cursor-move"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        onWheel={handleWheel}
      >
        {src && (
          <img
            src={src}
            alt="crop-target"
            draggable={false}
            className="absolute top-0 left-0 select-none pointer-events-none origin-top-left"
            style={imgStyle}
          />
        )}

        {/* 가운데 가이드 (선택사항) */}
        <div className="pointer-events-none absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-white/30 dashed" />
        <div className="pointer-events-none absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-white/30 dashed" />
        
        {/* Overlay Helper */}
        <div className="absolute bottom-2 right-2 bg-black/50 text-white text-[10px] px-2 py-1 rounded pointer-events-none">
            Drag to Move • Wheel to Zoom
        </div>
      </div>

      {/* 줌 & 적용 버튼들 */}
      <div className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded-lg border border-gray-200">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => zoom("out")}
            className="h-8 w-8 rounded-full border border-gray-300 bg-white text-lg font-bold text-gray-600 hover:bg-gray-100 flex items-center justify-center"
          >
            −
          </button>
          <span className="text-xs font-mono font-bold text-gray-500 w-16 text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => zoom("in")}
            className="h-8 w-8 rounded-full border border-gray-300 bg-white text-lg font-bold text-gray-600 hover:bg-gray-100 flex items-center justify-center"
          >
            +
          </button>
        </div>

        <button
          type="button"
          onClick={handleCrop}
          className="rounded-lg bg-studio-black px-4 py-2 text-xs font-bold text-white hover:bg-studio-accent transition-colors shadow-sm flex items-center gap-1"
        >
          <span>✓</span> 자르기 적용
        </button>
      </div>
    </div>
  );
};

export default ImageCropEditor;
