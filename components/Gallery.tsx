
import React from 'react';
import { GeneratedImage, SHOT_DESCRIPTIONS } from '../types';

interface GalleryProps {
  images: GeneratedImage[];
}

const Gallery: React.FC<GalleryProps> = ({ images }) => {
  if (images.length === 0) return null;

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-light mb-6 flex items-center gap-2">
        <span className="w-1 h-8 bg-studio-accent block"></span>
        Studio Results
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((img) => (
          <div key={img.id} className="group relative bg-white rounded-sm shadow-sm hover:shadow-xl transition-shadow duration-300">
            {/* Changed to aspect-square to reflect new 1:1 format */}
            <div className="aspect-square overflow-hidden bg-gray-100">
              <img 
                src={img.url} 
                alt={img.type} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="p-4">
              <div className="text-xs text-studio-accent font-bold tracking-widest mb-1">NANO BANANA PRO</div>
              <h3 className="text-sm font-medium text-gray-900">{SHOT_DESCRIPTIONS[img.type].split('(')[0]}</h3>
              <p className="text-xs text-gray-500 mt-1">{SHOT_DESCRIPTIONS[img.type].match(/\((.*?)\)/)?.[1]}</p>
            </div>
            
            {/* Actions */}
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
              <a 
                href={img.url} 
                download={`nanobanana_${img.type}_${img.timestamp}.png`}
                className="bg-white text-black p-2 rounded-full shadow-lg hover:bg-studio-accent hover:text-white transition-colors"
                title="Download High-Res"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Gallery;
