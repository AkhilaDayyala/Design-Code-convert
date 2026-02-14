
import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import { GeneratedImage } from '../types';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const imageUrl = await generateImage(prompt);
      if (imageUrl) {
        setImages(prev => [{ url: imageUrl, prompt, timestamp: Date.now() }, ...prev]);
        setPrompt('');
      }
    } catch (error) {
      console.error("Image generation failed", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 shadow-xl backdrop-blur-sm">
        <h2 className="text-2xl font-bold text-white mb-2">Visual Imaginator</h2>
        <p className="text-slate-400 mb-6">Describe an image and let Gemini 2.5 Flash bring it to life.</p>
        
        <div className="flex gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic city in the style of cyberpunk with neon lights..."
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-2xl px-6 py-5 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white px-8 rounded-2xl font-semibold transition-all shadow-lg shadow-indigo-600/20 active:scale-95 whitespace-nowrap"
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <i className="fas fa-circle-notch animate-spin"></i>
                Visualizing...
              </span>
            ) : 'Generate Visual'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {images.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4 border-2 border-dashed border-slate-800 rounded-3xl">
            <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center">
              <i className="fas fa-image text-3xl"></i>
            </div>
            <p className="font-medium">No visuals generated yet. Start your journey above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map((img, idx) => (
              <div key={idx} className="group relative bg-slate-800 rounded-3xl overflow-hidden border border-slate-700 shadow-lg hover:shadow-indigo-500/10 transition-all">
                <img src={img.url} alt={img.prompt} className="w-full aspect-square object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end">
                  <p className="text-xs text-indigo-400 font-bold uppercase tracking-widest mb-1">Prompt</p>
                  <p className="text-sm text-slate-100 line-clamp-2 mb-4 leading-relaxed">{img.prompt}</p>
                  <div className="flex gap-2">
                    <button className="flex-1 bg-white/10 backdrop-blur hover:bg-white/20 text-white text-xs font-bold py-2 rounded-xl transition-all">
                      Download
                    </button>
                    <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 rounded-xl transition-all">
                      <i className="fas fa-share-alt"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;
