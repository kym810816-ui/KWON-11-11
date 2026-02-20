
import React, { useRef, useState, useEffect, useCallback } from 'react';

interface UploaderProps {
  onImagesSelect: (main: File | null, others: File[]) => void;
}

const Uploader: React.FC<UploaderProps> = ({ onImagesSelect }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isDraggingFile, setIsDraggingFile] = useState(false); // External file drop
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null); // Internal sorting

  // cleanup object URLs
  useEffect(() => {
    return () => {
      previews.forEach(url => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const updateFiles = useCallback((newFiles: File[]) => {
    // Generate new previews
    const newPreviews = newFiles.map(f => URL.createObjectURL(f));
    setPreviews(prev => {
      // revoke old ones to avoid leaks
      prev.forEach(url => URL.revokeObjectURL(url));
      return newPreviews;
    });
    setFiles(newFiles);

    // Notify parent immediately
    if (newFiles.length > 0) {
      onImagesSelect(newFiles[0], newFiles.slice(1));
    } else {
       // Reset if empty
       onImagesSelect(null, []);
    }
  }, [onImagesSelect]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      // Append new files
      updateFiles([...files, ...selectedFiles]);
    }
  };

  const handleExternalDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      updateFiles([...files, ...Array.from(e.dataTransfer.files)]);
    }
  };

  const handleDragOverExternal = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeaveExternal = () => {
    setIsDraggingFile(false);
  };

  // --- SORTING LOGIC ---

  const handleSortDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleSortDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault(); // Necessary to allow dropping
    if (draggedIndex === null || draggedIndex === index) return;

    // Reorder array
    const newFiles = [...files];
    const draggedItem = newFiles[draggedIndex];
    newFiles.splice(draggedIndex, 1);
    newFiles.splice(index, 0, draggedItem);

    setFiles(newFiles);
    
    // Sync previews immediately for visual feedback
    const newPreviews = [...previews];
    const draggedPreview = newPreviews[draggedIndex];
    newPreviews.splice(draggedIndex, 1);
    newPreviews.splice(index, 0, draggedPreview);
    setPreviews(newPreviews);

    setDraggedIndex(index);
  };

  const handleSortDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedIndex(null);
    // Finalize update to parent
    if (files.length > 0) {
      onImagesSelect(files[0], files.slice(1));
    }
  };

  const removeFile = (e: React.MouseEvent, index: number) => {
    e.stopPropagation(); // Prevent drag/click propagation
    const newFiles = [...files];
    newFiles.splice(index, 1);
    updateFiles(newFiles);
    if (fileInputRef.current) {
        fileInputRef.current.value = ''; // Reset input so same file can be selected again if needed
    }
  };

  const detectColorName = (filename: string): string => {
    if (filename.toLowerCase().includes('black')) return 'Black';
    if (filename.toLowerCase().includes('white')) return 'White';
    if (filename.toLowerCase().includes('beige')) return 'Beige';
    if (filename.toLowerCase().includes('blue')) return 'Blue';
    if (filename.toLowerCase().includes('green')) return 'Green';
    if (filename.toLowerCase().includes('red')) return 'Red';
    if (filename.toLowerCase().includes('pink')) return 'Pink';
    if (filename.toLowerCase().includes('yellow')) return 'Yellow';
    if (filename.toLowerCase().includes('gray')) return 'Gray';
    if (filename.toLowerCase().includes('brown')) return 'Brown';
    return 'Color';
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
        multiple
      />

      {files.length === 0 ? (
        // Empty State: Upload Zone
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleExternalDrop}
          onDragOver={handleDragOverExternal}
          onDragLeave={handleDragLeaveExternal}
          className={`
            border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all min-h-[250px] flex flex-col items-center justify-center
            ${isDraggingFile ? 'border-studio-accent bg-yellow-50' : 'border-gray-300 hover:border-studio-accent hover:bg-gray-50'}
          `}
        >
          <div className="bg-gray-100 p-4 rounded-full mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-700">이미지 일괄 업로드 (Drag & Drop)</h3>
          <p className="text-sm text-gray-400 mt-2">
            여러 장을 한 번에 드래그하세요.<br/>
            (순서 변경 가능: 맨 앞 이미지가 대표 이미지가 됩니다)
          </p>
        </div>
      ) : (
        // Populated State: Sortable Grid
        <div className="space-y-4 animate-fade-in">
          <div className="flex justify-between items-center bg-gray-50 px-4 py-3 rounded-lg border border-gray-100">
             <div className="flex items-center gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-studio-accent" viewBox="0 0 20 20" fill="currentColor">
                 <path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" />
               </svg>
               <span className="text-sm font-bold text-gray-700">이미지 순서 변경 (Drag & Drop to Sort)</span>
             </div>
             <button 
                onClick={() => {
                  updateFiles([]);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="text-xs text-red-400 hover:text-red-600 font-bold px-3 py-1 rounded hover:bg-red-50"
              >
                전체 초기화
              </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {files.map((file, idx) => (
              <div
                key={`${file.name}-${file.lastModified}-${idx}`}
                draggable
                onDragStart={(e) => handleSortDragStart(e, idx)}
                onDragOver={(e) => handleSortDragOver(e, idx)}
                onDrop={handleSortDrop}
                className={`
                  relative aspect-[3/4] rounded-lg overflow-hidden cursor-move transition-transform duration-200 shadow-sm
                  ${draggedIndex === idx ? 'opacity-50 scale-95 ring-2 ring-studio-accent' : 'hover:shadow-md hover:-translate-y-1'}
                  ${idx === 0 ? 'ring-4 ring-studio-accent' : 'border border-gray-200'}
                `}
              >
                <img src={previews[idx]} alt="preview" className="w-full h-full object-cover pointer-events-none" />
                
                {/* Delete Button */}
                <button
                  onClick={(e) => removeFile(e, idx)}
                  className="absolute top-2 right-2 h-6 w-6 flex items-center justify-center bg-red-500/90 hover:bg-red-600 text-white rounded-full shadow-md transition-all z-20"
                  title="삭제"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>

                {/* Labels */}
                <div className="absolute top-0 left-0 w-full p-2 bg-gradient-to-b from-black/50 to-transparent pointer-events-none">
                  {idx === 0 ? (
                    <span className="bg-studio-accent text-white text-[10px] px-2 py-0.5 rounded font-bold shadow-sm">
                      ★ 대표 (1번)
                    </span>
                  ) : (
                    <span className="bg-gray-800/80 text-white text-[10px] px-2 py-0.5 rounded font-medium backdrop-blur-sm">
                      Variation
                    </span>
                  )}
                </div>

                <div className="absolute bottom-0 left-0 w-full bg-white/90 py-1 px-2 text-center pointer-events-none">
                   <p className="text-[10px] font-bold text-gray-600 truncate">
                     {idx === 0 ? 'Main' : detectColorName(file.name)}
                   </p>
                </div>
              </div>
            ))}
            
            {/* Add More Button */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="aspect-[3/4] rounded-lg border-2 border-dashed border-gray-200 hover:border-studio-accent hover:bg-gray-50 flex flex-col items-center justify-center cursor-pointer text-gray-400 transition-colors"
            >
              <span className="text-2xl">+</span>
              <span className="text-xs font-bold mt-1">Add More</span>
            </div>
          </div>
          
          <div className="text-center text-xs text-gray-400 mt-2">
            * 드래그하여 순서를 변경하면 맨 앞(1번) 이미지가 자동으로 대표 이미지가 됩니다.
          </div>
        </div>
      )}
    </div>
  );
};

export default Uploader;
