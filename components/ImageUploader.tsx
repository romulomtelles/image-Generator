
import React, { useCallback, useRef } from 'react';
import type { ImageData } from '../types';
import Icon from './Icon';

interface ImageUploaderProps {
  onImageUpload: (imageData: ImageData) => void;
  disabled?: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageUpload({
          file: file,
          base64: reader.result as string,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const onDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (disabled) return;
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
            onImageUpload({
                file: file,
                base64: reader.result as string,
            });
        };
        reader.readAsDataURL(file);
    }
  }, [onImageUpload, disabled]);

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div
      onClick={handleClick}
      onDrop={onDrop}
      onDragOver={onDragOver}
      className={`relative w-full max-w-lg mx-auto aspect-video border-2 border-dashed border-slate-600 rounded-2xl flex flex-col justify-center items-center text-slate-400
      hover:border-indigo-500 hover:text-indigo-400 transition-colors duration-300 cursor-pointer group ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />
      <div className="text-center">
        <Icon type="upload" className="w-12 h-12 mx-auto mb-4 group-hover:scale-110 transition-transform"/>
        <p className="font-semibold">Click to upload or drag & drop</p>
        <p className="text-sm">PNG, JPG, WEBP, etc.</p>
      </div>
    </div>
  );
};

export default ImageUploader;
