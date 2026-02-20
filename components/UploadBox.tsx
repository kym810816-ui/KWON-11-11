import React, { useRef, useState, useCallback } from "react";

type UploadBoxProps = {
  label?: string;
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  className?: string;
  disabled?: boolean;
  children?: React.ReactNode;
};

const UploadBox: React.FC<UploadBoxProps> = ({ 
  label, 
  onFiles, 
  accept = "image/*", 
  multiple = false, 
  className = "", 
  disabled = false,
  children 
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      onFiles(Array.from(files));
    },
    [onFiles]
  );

  const handleClick = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!disabled) handleFiles(e.dataTransfer.files);
  };

  // 붙여넣기 (Ctrl+V)
  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const items = e.clipboardData.items;
    const files: File[] = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }

    if (files.length > 0) {
      onFiles(files);
    }
  };

  return (
    <div className={`w-full ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      {label && <div className="text-[13px] font-semibold text-gray-900 mb-[6px]">{label}</div>}

      <div
        className={`
          border border-dashed rounded-[10px] p-[18px] text-center cursor-pointer transition-all outline-none flex flex-col items-center justify-center
          ${isDragging 
            ? "border-sky-400 bg-sky-50" 
            : "border-gray-400 bg-gray-50 hover:border-gray-500 hover:bg-gray-100"
          }
          ${className}
        `}
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onPaste={handlePaste}
        tabIndex={disabled ? -1 : 0}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          style={{ display: "none" }}
          onChange={(e) => handleFiles(e.target.files)}
          disabled={disabled}
        />
        
        {children ? children : (
            <>
                <p className="text-[13px] text-gray-900 m-0">
                  <span className="text-sky-500 font-bold">파일 업로드</span>, 드래그&amp;드롭, 또는 붙여넣기
                </p>
                <p className="text-[11px] text-gray-500 mt-1">
                  이미지를 클릭해서 선택하거나, 끌어다 놓거나, 캡처 이미지를 Ctrl+V 로 붙여넣기
                </p>
            </>
        )}
      </div>
    </div>
  );
};

export default UploadBox;