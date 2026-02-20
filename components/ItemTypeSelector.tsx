
import React from "react";
import { ItemType } from "../types";

interface ItemTypeSelectorProps {
  value: ItemType;
  onChange: (value: ItemType) => void;
}

const ItemTypeSelector: React.FC<ItemTypeSelectorProps> = ({ value, onChange }) => {
  return (
    <div className="mb-6">
      <label className="text-xs font-bold text-gray-400 mb-2 block">상품 유형 (Item Type)</label>

      <div className="grid grid-cols-5 gap-2">
        <button
          type="button"
          className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
            value === "top"
              ? "bg-studio-black text-white border-studio-black shadow-md"
              : "bg-white border-gray-200 hover:bg-gray-50 text-gray-600"
          }`}
          onClick={() => onChange("top")}
        >
          <span className="text-xl">👕</span>
          <span className="text-[10px] font-bold">상의</span>
        </button>

        <button
          type="button"
          className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
            value === "bottom"
              ? "bg-studio-black text-white border-studio-black shadow-md"
              : "bg-white border-gray-200 hover:bg-gray-50 text-gray-600"
          }`}
          onClick={() => onChange("bottom")}
        >
          <span className="text-xl">👖</span>
          <span className="text-[10px] font-bold">하의</span>
        </button>

        <button
          type="button"
          className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
            value === "outer"
              ? "bg-studio-black text-white border-studio-black shadow-md"
              : "bg-white border-gray-200 hover:bg-gray-50 text-gray-600"
          }`}
          onClick={() => onChange("outer")}
        >
          <span className="text-xl">🧥</span>
          <span className="text-[10px] font-bold">아우터</span>
        </button>

        <button
          type="button"
          className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
            value === "set"
              ? "bg-studio-black text-white border-studio-black shadow-md"
              : "bg-white border-gray-200 hover:bg-gray-50 text-gray-600"
          }`}
          onClick={() => onChange("set")}
        >
          <span className="text-xl">👗</span>
          <span className="text-[10px] font-bold">세트</span>
        </button>

        <button
          type="button"
          className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
            value === "acc"
              ? "bg-studio-black text-white border-studio-black shadow-md"
              : "bg-white border-gray-200 hover:bg-gray-50 text-gray-600"
          }`}
          onClick={() => onChange("acc")}
        >
          <span className="text-xl">🎒</span>
          <span className="text-[10px] font-bold">잡화</span>
        </button>
      </div>
    </div>
  );
};

export default ItemTypeSelector;
