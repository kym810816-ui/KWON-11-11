import { ProductDetails, ManualInfoData, SizeHeader, SizeRow, ManualSpecData } from "../types";

const WIDTH = 860;

// Helper to wrap text
function getLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
    const chars = text.split(''); 
    let lines: string[] = [];
    let currentLine = '';

    for (let i = 0; i < chars.length; i++) {
        const char = chars[i];
        if (char === '\n') {
            lines.push(currentLine);
            currentLine = '';
            continue;
        }

        const testLine = currentLine + char;
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;

        if (testWidth > maxWidth && i > 0) {
            lines.push(currentLine);
            currentLine = char;
        } else {
            currentLine = testLine;
        }
    }
    lines.push(currentLine);
    return lines;
}

// Helper for rounded images
function roundedImage(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function clamp(v: number) { return Math.max(0, Math.min(255, v)); }

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = url;
  });
}

// 아주 가벼운 블러(언샵용). 빠르고 안정적
function boxBlur(image: ImageData, radius: number): ImageData {
  const { width, height, data } = image;
  const out = new ImageData(width, height);
  const o = out.data;

  const r = radius;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let rs=0, gs=0, bs=0, as=0, c=0;
      for (let dy = -r; dy <= r; dy++) {
        const yy = Math.min(height - 1, Math.max(0, y + dy));
        for (let dx = -r; dx <= r; dx++) {
          const xx = Math.min(width - 1, Math.max(0, x + dx));
          const idx = (yy * width + xx) * 4;
          rs += data[idx]; gs += data[idx+1]; bs += data[idx+2]; as += data[idx+3];
          c++;
        }
      }
      const oi = (y * width + x) * 4;
      o[oi]   = rs / c;
      o[oi+1] = gs / c;
      o[oi+2] = bs / c;
      o[oi+3] = as / c;
    }
  }
  return out;
}

function unsharp(orig: ImageData, blur: ImageData, amount: number): ImageData {
  const out = new ImageData(orig.width, orig.height);
  const o = out.data, a = orig.data, b = blur.data;
  const amt = amount * 1.5; // 체감 보정
  for (let i = 0; i < a.length; i += 4) {
    o[i]   = clamp(a[i]   + (a[i]   - b[i])   * amt);
    o[i+1] = clamp(a[i+1] + (a[i+1] - b[i+1]) * amt);
    o[i+2] = clamp(a[i+2] + (a[i+2] - b[i+2]) * amt);
    o[i+3] = a[i+3];
  }
  return out;
}

export const createBlankImage = async (width: number = WIDTH, height: number = 1000): Promise<string> => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
  }
  return canvas.toDataURL('image/jpeg', 0.95);
};

export const resizeImage = async (imageUrl: string, targetWidth: number, targetHeight: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error("No context"));
        return;
      }

      const scale = Math.max(targetWidth / img.naturalWidth, targetHeight / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      const x = (targetWidth - w) / 2;
      const y = (targetHeight - h) / 2;

      ctx.drawImage(img, x, y, w, h);
      resolve(canvas.toDataURL('image/jpeg', 1.0));
    };
    img.onerror = reject;
    img.src = imageUrl;
  });
};

export async function cropRectFromDataUrl(
  dataUrl: string,
  box: { x: number; y: number; w: number; h: number }, // 0~1
  outW: number,
  outH: number
): Promise<string> {
  const img = new Image();
  img.src = dataUrl;

  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = () => rej(new Error("Image load failed"));
  });

  const sx = Math.max(0, Math.floor(box.x * img.width));
  const sy = Math.max(0, Math.floor(box.y * img.height));
  const sw = Math.max(1, Math.floor(box.w * img.width));
  const sh = Math.max(1, Math.floor(box.h * img.height));

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, outW, outH);

  // ✅ "꽉 차게" (cover) 옵션: 디테일을 크게 보여주기
  const scale = Math.max(outW / sw, outH / sh);
  const dw = Math.ceil(sw * scale);
  const dh = Math.ceil(sh * scale);
  const dx = Math.floor((outW - dw) / 2);
  const dy = Math.floor((outH - dh) / 2);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);

  return canvas.toDataURL("image/jpeg", 0.92);
}

export async function cropDetailFromImage(file: File, key: string): Promise<string> {
  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });

  return cropDetailFromUrl(dataUrl, key);
}

export async function cropDetailFromUrl(dataUrl: string, key: string): Promise<string> {
  // Heuristic boxes (x, y, w, h in 0~1)
  const boxes: Record<string, { x: number, y: number, w: number, h: number }> = {
    FABRIC: { x: 0.35, y: 0.4, w: 0.3, h: 0.2 },
    NECK:   { x: 0.35, y: 0.1, w: 0.3, h: 0.2 },
    CUFF:   { x: 0.15, y: 0.6, w: 0.15, h: 0.2 },
    HEM:    { x: 0.3, y: 0.75, w: 0.4, h: 0.2 },
    BTN:    { x: 0.45, y: 0.3, w: 0.1, h: 0.2 },
    POCKET: { x: 0.65, y: 0.5, w: 0.2, h: 0.25 },
    PRINT:  { x: 0.3, y: 0.25, w: 0.4, h: 0.25 },
  };

  const box = boxes[key] || boxes.FABRIC;
  return cropRectFromDataUrl(dataUrl, box, 860, 520);
}

export async function upscaleDetailCrisp(
  srcUrl: string,
  targetW: number,
  targetH: number,
  opts?: { sharpen?: number; contrast?: number }
): Promise<string> {
  const sharpen = opts?.sharpen ?? 0.55;   // 0~1 추천
  const contrast = opts?.contrast ?? 1.06; // 1.0~1.12 추천

  const img = await loadImage(srcUrl);

  // 1) 먼저 고품질 리사이즈(한 번만)
  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  (ctx as any).imageSmoothingQuality = "high";

  ctx.drawImage(img, 0, 0, targetW, targetH);

  // 2) 약한 대비 보정(선명함 체감에 도움)
  if (contrast !== 1) {
    const im = ctx.getImageData(0, 0, targetW, targetH);
    const d = im.data;
    // simple contrast around mid-point 128
    for (let i = 0; i < d.length; i += 4) {
      d[i]   = clamp((d[i]   - 128) * contrast + 128);
      d[i+1] = clamp((d[i+1] - 128) * contrast + 128);
      d[i+2] = clamp((d[i+2] - 128) * contrast + 128);
    }
    ctx.putImageData(im, 0, 0);
  }

  // 3) 언샵 마스크(가장 중요: 결/립/니트 라인 살아남)
  if (sharpen > 0) {
    const im = ctx.getImageData(0, 0, targetW, targetH);
    const blurred = boxBlur(im, 2); // radius=2 정도면 안전
    const out = unsharp(im, blurred, sharpen); // amount=0~1
    ctx.putImageData(out, 0, 0);
  }

  return canvas.toDataURL("image/jpeg", 0.92);
}

export const generateTipImage = async (details: ProductDetails): Promise<string> => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error("No Context");

  // Config based on specs
  const BOX_WIDTH = 700;
  const BOX_HEIGHT = 140; 
  const MARGIN_TOP = 80;
  const DESC_MARGIN_TOP = 80;
  const DESC_BOTTOM_PADDING = 120;
  const NAME_FONT_SIZE = 48;
  const DESC_FONT_SIZE = 30; // Increased
  const DESC_LINE_HEIGHT = 50;

  let productName = details.productName || "상품명";
  if (productName.length > 15) {
      productName = productName.substring(0, 15);
  }

  const shortComment = details.shortComment || "";

  ctx.font = `500 ${DESC_FONT_SIZE}px "Malgun Gothic", sans-serif`;
  const maxDescWidth = WIDTH - 120;
  const descLines = [];
  const paragraphs = shortComment.split('\n');
  
  for(const p of paragraphs) {
      descLines.push(...getLines(ctx, p, maxDescWidth));
  }
  const descHeight = descLines.length * DESC_LINE_HEIGHT;

  const totalHeight = MARGIN_TOP + BOX_HEIGHT + DESC_MARGIN_TOP + descHeight + DESC_BOTTOM_PADDING;

  canvas.width = WIDTH;
  canvas.height = totalHeight;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const boxX = (WIDTH - BOX_WIDTH) / 2;
  const boxY = MARGIN_TOP;
  ctx.fillStyle = '#111111'; 
  ctx.fillRect(boxX, boxY, BOX_WIDTH, BOX_HEIGHT);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${NAME_FONT_SIZE}px "Malgun Gothic", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(productName, WIDTH / 2, boxY + (BOX_HEIGHT / 2) + 3);

  ctx.textBaseline = 'top';
  ctx.font = `500 ${DESC_FONT_SIZE}px "Malgun Gothic", sans-serif`;
  ctx.fillStyle = '#333333';
  
  let currentY = boxY + BOX_HEIGHT + DESC_MARGIN_TOP;
  for (const line of descLines) {
      ctx.fillText(line.trim(), WIDTH / 2, currentY);
      currentY += DESC_LINE_HEIGHT;
  }

  return canvas.toDataURL('image/jpeg', 0.95);
};

export const createColorGridImage = async (
    items: { url: string; label: string; isMain?: boolean }[]
): Promise<string> => {
  // Layout Config based on new specs - MAXIMIZED SIZE (3 Columns = ~1.4x larger than 4 columns)
  const COLUMNS = 3;
  const GAP = 15; // Tight gap
  const PADDING = 20; // Minimal outer padding
  const HEADER_HEIGHT = 80; 
  const TEXT_MARGIN_TOP = 15; 
  const TEXT_HEIGHT = 40; // Increased for larger font
  const BORDER_RADIUS = 8;

  const contentWidth = WIDTH - (PADDING * 2);
  const itemWidth = (contentWidth - (GAP * (COLUMNS - 1))) / COLUMNS;
  // Aspect ratio 4:5 for images (Taller)
  const itemImageHeight = itemWidth * (5/4); 
  // Total item height including text
  const itemTotalHeight = itemImageHeight + TEXT_MARGIN_TOP + TEXT_HEIGHT;
  
  const count = items.length;
  const rows = Math.ceil(count / COLUMNS);
  
  let gridHeight = 0;
  if (count > 0) {
    gridHeight = (rows * itemTotalHeight) + ((rows - 1) * GAP);
  }
  const totalHeight = HEADER_HEIGHT + gridHeight + (PADDING * 2) + 20; // Extra bottom padding

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error("No context");

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, WIDTH, totalHeight);

  // Title: COLOR VIEW
  const titleY = HEADER_HEIGHT / 2;
  ctx.fillStyle = '#111111';
  ctx.font = 'bold 28px "Malgun Gothic", sans-serif'; 
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("COLOR VIEW", WIDTH / 2, titleY - 10);

  // Separator Line
  ctx.strokeStyle = '#e5e7eb'; // light gray
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PADDING + 10, titleY + 15);
  ctx.lineTo(WIDTH - PADDING - 10, titleY + 15);
  ctx.stroke();

  if (count === 0) return canvas.toDataURL('image/jpeg', 0.95);

  // Load images
  const loadedImages = await Promise.all(items.map(item => new Promise<{img: HTMLImageElement, label: string}>((resolve) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.onload = () => resolve({ img, label: item.label });
      img.onerror = () => resolve({ img, label: item.label });
      img.src = item.url;
  })));

  // Center the grid if there's only one row and it's not full
  let startX = PADDING;
  if (rows === 1 && count < COLUMNS) {
      const rowWidth = (count * itemWidth) + ((count - 1) * GAP);
      startX = (WIDTH - rowWidth) / 2;
  }

  loadedImages.forEach(({ img, label }, i) => {
      const col = i % COLUMNS;
      const row = Math.floor(i / COLUMNS);
      
      const rowStartX = (rows === 1 && count < COLUMNS) ? startX : PADDING;
      // Handle centered last row if multiple rows
      let finalX = rowStartX + (col * (itemWidth + GAP));
      
      // Center last row items if it's not full and we have multiple rows
      if (rows > 1 && row === rows - 1) {
          const itemsInLastRow = count % COLUMNS || COLUMNS;
          if (itemsInLastRow < COLUMNS) {
               const rowWidth = (itemsInLastRow * itemWidth) + ((itemsInLastRow - 1) * GAP);
               const centeredStart = (WIDTH - rowWidth) / 2;
               finalX = centeredStart + (col * (itemWidth + GAP));
          }
      }

      const x = finalX;
      const y = HEADER_HEIGHT + (row * (itemTotalHeight + GAP)); 
      
      const scale = Math.max(itemWidth / img.naturalWidth, itemImageHeight / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      const ox = (itemWidth - w) / 2;
      const oy = (itemImageHeight - h) / 2;
      
      ctx.save();
      // Draw Rounded Image Rect
      roundedImage(ctx, x, y, itemWidth, itemImageHeight, BORDER_RADIUS);
      ctx.clip();
      ctx.drawImage(img, x + ox, y + oy, w, h);
      ctx.restore();

      // Draw Label
      ctx.font = 'bold 26px "Malgun Gothic", sans-serif'; // Increased font size
      ctx.fillStyle = '#333333'; 
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      
      // Center text below image
      const textX = x + (itemWidth / 2);
      const textY = y + itemImageHeight + TEXT_MARGIN_TOP;
      
      let displayLabel = label;
      if (displayLabel.length > 15) displayLabel = displayLabel.substring(0, 14) + '..';

      ctx.fillText(displayLabel, textX, textY);
  });

  return canvas.toDataURL('image/jpeg', 0.95);
};

// Generate Detail Section with Rectangular Vertical Stack
export async function generateDetailLayoutImage(
  detailUrls: string[],
  _points?: any[]
): Promise<string> {
  const WIDTH = 860;          // 상세페이지 폭
  const GAP = 40;             // 이미지 간격
  const TILE_H = 520;         // 가로 긴 직사각형 높이
  const MAX = 4;

  const urls = detailUrls.filter(Boolean).slice(0, MAX);
  if (urls.length === 0) return createBlankImage(WIDTH, 200);

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = urls.length * TILE_H + (urls.length - 1) * GAP;

  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const drawContain = (
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number
  ) => {
    const ir = img.width / img.height;
    const tr = w / h;

    let dw = w, dh = h;
    if (ir > tr) {
      dh = w / ir;
    } else {
      dw = h * ir;
    }

    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, w, h);
    ctx.drawImage(img, dx, dy, dw, dh);
  };

  for (let i = 0; i < urls.length; i++) {
    try {
      const img = await loadImage(urls[i]);
      const y = i * (TILE_H + GAP);
      drawContain(img, 0, y, WIDTH, TILE_H);
    } catch (e) {
      console.warn("Failed to load detail image", urls[i]);
    }
  }

  return canvas.toDataURL("image/jpeg", 0.92);
}

export const generateInfoImage = async (details: ProductDetails, colorNames: string[] = []): Promise<string> => {
    // Adapter to use manual generation with details
    const manualInfo: ManualInfoData = {
        color: colorNames.length > 0 ? colorNames.join(', ') : '상세참조',
        size: 'FREE',
        fabric: details.fabric || '상세페이지 참조',
        washing: details.washingTip || '드라이크리닝 권장',
        manufacturer: 'YNM협력사',
        origin: '중국'
    };
    return generateInfoFromManual(manualInfo);
};

export const generateSizeImage = async (details: ProductDetails): Promise<string> => {
    // Adapter to use manual generation with details. Map standard fields to rows.
    const headers: SizeHeader[] = [
        { id: 'total', label: '총기장' },
        { id: 'shoulder', label: '어깨' },
        { id: 'chest', label: '가슴' },
        { id: 'sleeve', label: '소매길이' }
    ];

    const manualRows: SizeRow[] = [{
        sizeName: 'FREE',
        values: [
            details.sizeInfo.totalLength,
            details.sizeInfo.shoulder,
            details.sizeInfo.chest,
            details.sizeInfo.sleeve
        ]
    }];
    
    const liningVal = details.specs.lining || '없음';

    const manualSpec: ManualSpecData = {
        stretch: details.specs.stretch,
        seeThrough: details.specs.sheerness,
        lining: liningVal
    };
    
    return generateSizeFromManual(headers, manualRows, manualSpec);
};


// --- MANUAL GENERATION FUNCTIONS ---

export const generateInfoFromManual = async (info: ManualInfoData): Promise<string> => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error("No Context");
  
  canvas.width = WIDTH;
  
  const ROW_HEIGHT = 70;
  const LABEL_WIDTH = WIDTH * 0.25;
  const HEADER_HEIGHT = 100;
  
  const data = [
      { label: 'COLOR', value: info.color },
      { label: 'SIZE', value: info.size },
      { label: 'FABRIC', value: info.fabric },
      { label: 'WASHING', value: info.washing },
      { label: '제조사', value: info.manufacturer },
      { label: '원산지', value: info.origin },
  ];

  const tableHeight = data.length * ROW_HEIGHT;
  canvas.height = HEADER_HEIGHT + tableHeight + 50; 

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#111111';
  ctx.font = 'bold 30px "Malgun Gothic", sans-serif';
  ctx.fillText('PRODUCT INFO', WIDTH / 2, 60);

  let currentY = HEADER_HEIGHT;
  
  ctx.strokeStyle = '#d1d5db';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, currentY);
  ctx.lineTo(WIDTH, currentY);
  ctx.stroke();

  ctx.font = 'bold 24px "Malgun Gothic", sans-serif'; 
  ctx.textBaseline = 'middle';

  data.forEach((row) => {
      ctx.fillStyle = '#f9fafb';
      ctx.fillRect(0, currentY, LABEL_WIDTH, ROW_HEIGHT);
      
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(LABEL_WIDTH, currentY, WIDTH - LABEL_WIDTH, ROW_HEIGHT);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#111827';
      ctx.fillText(row.label, 20, currentY + (ROW_HEIGHT/2));

      ctx.fillStyle = '#1f2937';
      ctx.fillText(row.value, LABEL_WIDTH + 20, currentY + (ROW_HEIGHT/2));

      currentY += ROW_HEIGHT;
      ctx.strokeStyle = '#d1d5db';
      ctx.beginPath();
      ctx.moveTo(0, currentY);
      ctx.lineTo(WIDTH, currentY);
      ctx.stroke();
  });

  return canvas.toDataURL('image/jpeg', 0.95);
};

export const generateSizeFromManual = async (
    headers: SizeHeader[],
    rows: SizeRow[],
    spec: ManualSpecData
): Promise<string> => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error("No Context");
    
    canvas.width = WIDTH;
    const HEADER_HEIGHT = 100;
    const ROW_HEIGHT = 70;
    
    const specCategories = [
        { title: '[ 신축성 ]', options: ['없음', '조금있음', '적당함', '좋음'], value: spec.stretch },
        { title: '[ 비침 ]', options: ['없음', '조금비침', '비침', '밝은색상만 비침'], value: spec.seeThrough },
        { title: '[ 안감 ]', options: ['없음', '부분안감', '기모안감', '전체안감'], value: spec.lining } 
    ];

    const specsHeight = 220; 
    const tableHeight = (rows.length + 1) * ROW_HEIGHT; // Header row + data rows
    canvas.height = HEADER_HEIGHT + tableHeight + specsHeight + 50;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#111';
    ctx.font = 'bold 30px "Malgun Gothic", sans-serif';
    ctx.fillText('SIZE INFO', WIDTH / 2, 60);

    let currentY = HEADER_HEIGHT;

    ctx.strokeStyle = '#d1d5db'; 
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, currentY);
    ctx.lineTo(WIDTH, currentY);
    ctx.stroke();

    // Table Header Row
    ctx.fillStyle = '#f9fafb'; 
    ctx.fillRect(0, currentY, WIDTH, ROW_HEIGHT);
    
    // Dynamic Column Calculation
    const colCount = 1 + headers.length;
    const colWidth = WIDTH / colCount;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 24px "Malgun Gothic", sans-serif'; 
    ctx.fillStyle = '#111';

    // 1st Column Header: SIZE (Unit: CM)
    ctx.strokeRect(0, currentY, colWidth, ROW_HEIGHT);
    ctx.fillText("SIZE (단위: CM)", colWidth / 2, currentY + (ROW_HEIGHT/2));

    // Dynamic Headers
    headers.forEach((h, i) => {
        const x = ((i + 1) * colWidth);
        ctx.strokeRect(x, currentY, colWidth, ROW_HEIGHT);
        ctx.fillText(h.label, x + (colWidth / 2), currentY + (ROW_HEIGHT/2));
    });

    currentY += ROW_HEIGHT;
    
    // Data Rows
    ctx.font = '500 24px "Malgun Gothic", sans-serif'; 
    
    rows.forEach(row => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, currentY, WIDTH, ROW_HEIGHT);
        ctx.fillStyle = '#111';

        // 1st Column: Size Name
        ctx.strokeRect(0, currentY, colWidth, ROW_HEIGHT);
        ctx.fillText(row.sizeName, colWidth / 2, currentY + (ROW_HEIGHT/2));

        // Dynamic Values
        headers.forEach((_, i) => {
            const val = row.values[i] || '-';
            const x = ((i + 1) * colWidth);
            ctx.strokeRect(x, currentY, colWidth, ROW_HEIGHT);
            ctx.fillText(val, x + (colWidth / 2), currentY + (ROW_HEIGHT/2));
        });

        currentY += ROW_HEIGHT;
    });

    // SPECS
    currentY += 60;
    ctx.textAlign = 'left';
    
    specCategories.forEach((cat) => {
        const labelX = 30; 
        const optionsStartX = 160; 
        const availableWidth = WIDTH - optionsStartX - 20;
        const optionGap = availableWidth / 4; 

        ctx.font = 'bold 24px "Malgun Gothic", sans-serif'; 
        ctx.fillStyle = '#111';
        ctx.fillText(cat.title, labelX, currentY);

        cat.options.forEach((opt, idx) => {
            const optX = optionsStartX + (idx * optionGap);
            const isChecked = (cat.value || '').includes(opt); 
            
            ctx.beginPath();
            ctx.arc(optX, currentY - 6, 8, 0, 2 * Math.PI); 
            ctx.strokeStyle = '#9ca3af'; 
            ctx.stroke();
            
            if (isChecked) {
                ctx.fillStyle = '#111';
                ctx.font = 'bold 20px sans-serif';
                ctx.fillText('✔', optX - 7, currentY + 1);
            }

            ctx.fillStyle = isChecked ? '#111' : '#6b7280'; 
            ctx.font = `normal 22px "Malgun Gothic", sans-serif`;
            ctx.fillText(opt, optX + 20, currentY);
        });

        currentY += 50; 
    });

    return canvas.toDataURL('image/jpeg', 0.95);
};

export const mergeImagesVertically = async (images: string[]): Promise<string> => {
  const GAP = 80;
  const PADDING_TOP = 80;
  const PADDING_BOTTOM = 80;
  const CANVAS_BG = "#ffffff";
  const FIXED_WIDTH = 860; 

  if (images.length === 0) {
      return createBlankImage(FIXED_WIDTH, 100);
  }

  const loadedImages = await Promise.all(images.map(src => new Promise<HTMLImageElement>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => {
          console.warn("Failed to load image for merge", src);
          resolve(new Image());
      }
      img.src = src;
  })));

  let totalContentHeight = 0;
  
  const scaledImages = loadedImages.map(img => {
      if (!img.naturalWidth) return { img, w: FIXED_WIDTH, h: 0 };
      
      const scale = FIXED_WIDTH / img.naturalWidth;
      const h = img.naturalHeight * scale;
      return { img, w: FIXED_WIDTH, h };
  });

  const validImagesCount = scaledImages.filter(item => item.h > 0).length;
  
  totalContentHeight = scaledImages.reduce((acc, item) => acc + item.h, 0);
  
  const totalGapHeight = validImagesCount > 1 ? (validImagesCount - 1) * GAP : 0;
  const totalHeight = PADDING_TOP + totalContentHeight + totalGapHeight + PADDING_BOTTOM;

  const canvas = document.createElement('canvas');
  canvas.width = FIXED_WIDTH;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error("No context");

  ctx.fillStyle = CANVAS_BG;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let currentY = PADDING_TOP;
  
  scaledImages.forEach((item) => {
      if (item.h > 0) {
          ctx.drawImage(item.img, 0, currentY, item.w, item.h);
          currentY += item.h + GAP;
      }
  });

  return canvas.toDataURL('image/jpeg', 0.95);
};
