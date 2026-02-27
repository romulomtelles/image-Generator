
import React, { useState, useCallback } from 'react';
import type { ImageData } from './types';
import * as geminiService from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import ImageDisplay from './components/ImageDisplay';
import Spinner from './components/Spinner';
import Icon from './components/Icon';

type AppStep = 'UPLOAD' | 'DESCRIBING' | 'GENERATE' | 'GENERATING' | 'COMPARE' | 'COMPARING' | 'DONE';

// Button component defined outside App to avoid re-renders
const ActionButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { isLoading?: boolean; icon?: 'sparkles' | 'compare' | 'reset' }> = ({ children, isLoading, icon, ...props }) => {
  return (
    <button
      className="flex items-center justify-center gap-2 w-full max-w-md bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition-colors duration-300 text-lg shadow-lg"
      {...props}
    >
      {isLoading ? <Spinner /> : (icon && <Icon type={icon} className="w-6 h-6" />)}
      {children}
    </button>
  );
};


const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>('UPLOAD');
  const [originalImage, setOriginalImage] = useState<ImageData | null>(null);
  const [imageDescription, setImageDescription] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string>('');
  const [comparisonResult, setComparisonResult] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleImageUpload = (imageData: ImageData) => {
    setOriginalImage(imageData);
    setStep('DESCRIBING');
    handleDescribeImage(imageData.file);
  };

  const handleDescribeImage = useCallback(async (file: File) => {
    setError('');
    try {
      const description = await geminiService.generateDescription(file);
      setImageDescription(description);
      setStep('GENERATE');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      setStep('UPLOAD');
      setOriginalImage(null);
    }
  }, []);
  
  const handleGenerateImage = useCallback(async () => {
    if (!imageDescription) return;
    setError('');
    setStep('GENERATING');
    try {
      const newImage = await geminiService.generateImage(imageDescription);
      setGeneratedImage(newImage);
      setStep('COMPARE');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      setStep('GENERATE');
    }
  }, [imageDescription]);

  const handleCompareImages = useCallback(async () => {
    if (!originalImage || !generatedImage) return;
    setError('');
    setStep('COMPARING');
    try {
      const result = await geminiService.compareImages(originalImage.file, generatedImage);
      setComparisonResult(result);
      setStep('DONE');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      setStep('COMPARE');
    }
  }, [originalImage, generatedImage]);

  const handleReset = () => {
    setStep('UPLOAD');
    setOriginalImage(null);
    setImageDescription('');
    setGeneratedImage('');
    setComparisonResult('');
    setError('');
  };

  const renderContent = () => {
    switch (step) {
      case 'UPLOAD':
        return (
          <>
            <h2 className="text-3xl font-bold text-center mb-2">Upload an Image</h2>
            <p className="text-slate-400 text-center mb-8">Let AI describe, regenerate, and compare it for you.</p>
            <ImageUploader onImageUpload={handleImageUpload} />
          </>
        );
      
      case 'DESCRIBING':
         return (
          <div className="text-center flex flex-col items-center">
            <h2 className="text-2xl font-semibold mb-4">Analyzing your image...</h2>
            {originalImage && <img src={originalImage.base64} alt="upload preview" className="rounded-xl max-h-64 shadow-lg mb-6 animate-pulse"/>}
            <Spinner size="h-12 w-12" />
            <p className="text-slate-400 mt-4">Generating a vivid description...</p>
          </div>
        );

      case 'GENERATE':
        return (
            <div className="w-full flex flex-col items-center gap-6">
                <ImageDisplay src={originalImage!.base64} title="Original Image" />
                <div>
                    <h3 className="text-lg font-semibold text-slate-300 mb-2">AI Generated Description</h3>
                    <textarea 
                        value={imageDescription}
                        onChange={(e) => setImageDescription(e.target.value)}
                        rows={6}
                        className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    />
                </div>
                <ActionButton onClick={handleGenerateImage} icon="sparkles">
                    Generate Similar Image
                </ActionButton>
            </div>
        );

      case 'GENERATING':
        return (
            <div className="text-center flex flex-col items-center">
                <h2 className="text-2xl font-semibold mb-4">Generating new image...</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
                  {originalImage && <ImageDisplay src={originalImage.base64} title="Original Image" />}
                  <div className="w-full flex flex-col items-center">
                    <h3 className="text-lg font-semibold text-slate-300 mb-2">AI Generated Image</h3>
                    <div className="aspect-square w-full max-w-md bg-slate-800 rounded-xl flex justify-center items-center shadow-lg">
                      <Spinner size="h-12 w-12" />
                    </div>
                  </div>
                </div>
                <p className="text-slate-400 mt-6">This can take a moment. Please wait.</p>
            </div>
        );
        
      case 'COMPARE':
      case 'COMPARING':
      case 'DONE':
        return (
          <div className="w-full flex flex-col items-center gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
              <ImageDisplay src={originalImage!.base64} title="Original Image" />
              <ImageDisplay src={generatedImage} title="AI Generated Image" />
            </div>
            
            {(step === 'COMPARE' || step === 'COMPARING') && (
              <ActionButton onClick={handleCompareImages} isLoading={step === 'COMPARING'} icon="compare" disabled={step === 'COMPARING'}>
                {step === 'COMPARING' ? 'Comparing with AI...' : 'Compare Images with AI'}
              </ActionButton>
            )}

            { (step === 'COMPARING' || step === 'DONE') && comparisonResult && (
               <div className="w-full max-w-4xl bg-slate-800/50 p-6 rounded-xl border border-slate-700">
                  <h3 className="text-xl font-bold text-indigo-400 mb-3">AI Comparison Analysis</h3>
                  <p className="text-slate-300 whitespace-pre-wrap">{comparisonResult}</p>
               </div>
            )}
             { (step === 'COMPARING' && !comparisonResult) && (
               <div className="w-full max-w-4xl bg-slate-800/50 p-6 rounded-xl border border-slate-700 flex flex-col items-center">
                  <h3 className="text-xl font-bold text-indigo-400 mb-3">AI Comparison Analysis</h3>
                   <Spinner size="h-8 w-8" />
                  <p className="text-slate-400 mt-2">Engaging expert analysis mode...</p>
               </div>
            )}
            
            {step === 'DONE' && (
              <ActionButton onClick={handleReset} icon="reset">
                Start Over
              </ActionButton>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      <main className="w-full max-w-5xl mx-auto flex flex-col items-center">
        <header className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-center">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
              Image Regenerator AI
            </span>
          </h1>
        </header>
        
        {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative mb-6 w-full max-w-4xl" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
            </div>
        )}

        <div className="w-full flex justify-center p-4">
            {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
