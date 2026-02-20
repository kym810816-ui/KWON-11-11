import React, { useState, useEffect } from 'react';

interface FileNameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (name: string) => void;
  title?: string;
  defaultName?: string;
}

const FileNameModal: React.FC<FileNameModalProps> = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "파일 다운로드", 
  defaultName = "" 
}) => {
  const [fileName, setFileName] = useState(defaultName);

  useEffect(() => {
    if (isOpen) {
        setFileName(defaultName);
    }
  }, [isOpen, defaultName]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-sm border border-gray-100 transform transition-all scale-100 m-4">
        <h3 className="text-lg font-bold text-gray-900 mb-4">{title}</h3>
        
        <div className="mb-6">
            <label className="block text-xs font-bold text-gray-500 mb-1">파일 이름</label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-studio-black bg-gray-50 focus:bg-white transition-colors font-bold"
              placeholder="파일명을 입력하세요"
              autoFocus
              onKeyDown={(e) => {
                  if (e.key === 'Enter') onConfirm(fileName);
                  if (e.key === 'Escape') onClose();
              }}
            />
            <p className="text-[10px] text-gray-400 mt-2 text-right">확장자는 자동으로 추가됩니다.</p>
        </div>

        <div className="flex gap-3">
            <button 
                onClick={onClose}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200 transition-colors"
            >
                취소
            </button>
            <button 
                onClick={() => onConfirm(fileName)}
                className="flex-1 py-3 bg-studio-black text-white font-bold rounded-lg hover:bg-studio-accent transition-colors shadow-lg"
            >
                다운로드
            </button>
        </div>
      </div>
    </div>
  );
};

export default FileNameModal;