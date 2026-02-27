
import React from 'react';

interface ImageDisplayProps {
  src: string;
  title: string;
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({ src, title }) => {
  return (
    <div className="w-full flex flex-col items-center">
      <h3 className="text-lg font-semibold text-slate-300 mb-2">{title}</h3>
      <div className="aspect-square w-full max-w-md bg-slate-800 rounded-xl overflow-hidden shadow-lg">
        <img src={src} alt={title} className="w-full h-full object-cover" />
      </div>
    </div>
  );
};

export default ImageDisplay;
