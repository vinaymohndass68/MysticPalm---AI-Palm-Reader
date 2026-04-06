
import React, { useState, useEffect, useRef } from 'react';
import { AppState, PalmReading } from './types';
import { analyzePalm } from './services/geminiService';
import CameraView from './components/CameraView';
import AnalysisDisplay from './components/AnalysisDisplay';

const ANALYSIS_STAGES = [
  "Mapping palm topology...",
  "Tracing major lines: Heart, Head, and Life...",
  "Analyzing celestial mounts and plains...",
  "Interpreting relationship and Rasceta markers...",
  "Revealing special mystical signs...",
  "Consulting the oracle for your final path..."
];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>('IDLE');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [reading, setReading] = useState<PalmReading | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cycle through analysis stages for a better UX
  useEffect(() => {
    let interval: number | undefined;
    if (state === 'ANALYZING') {
      setCurrentStageIdx(0);
      interval = window.setInterval(() => {
        setCurrentStageIdx((prev) => (prev + 1) % ANALYSIS_STAGES.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [state]);

  const handleCapture = async (imageData: string) => {
    setCapturedImage(imageData);
    setState('ANALYZING');
    setError(null);

    try {
      const result = await analyzePalm(imageData);
      setReading(result);
      setState('RESULT');
    } catch (err) {
      console.error(err);
      setError("The cosmos are clouded right now. Please try again with a clearer picture.");
      setState('ERROR');
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError("Please upload a valid image file of your palm.");
      setState('ERROR');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      handleCapture(base64);
    };
    reader.onerror = () => {
      setError("Failed to read the image file. Please try another.");
      setState('ERROR');
    };
    reader.readAsDataURL(file);
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const reset = () => {
    setCapturedImage(null);
    setReading(null);
    setError(null);
    setState('IDLE');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-purple-500/30">
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/20 rounded-full blur-[120px]"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 py-8 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-600/30">
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14"/><path d="M2 20h20"/><path d="M14 12v.01"/><path d="M10 12v.01"/><path d="M10 16v.01"/><path d="M14 16v.01"/><path d="M10 8v.01"/><path d="M14 8v.01"/></svg>
          </div>
          <h1 className="text-2xl font-mystic tracking-widest text-white glow">MYSTICPALM</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-grow px-6 py-4 flex flex-col items-center">
        {state === 'IDLE' && (
          <div className="max-w-xl text-center space-y-12 my-auto animate-in fade-in zoom-in duration-700">
            <div className="space-y-4">
              <h2 className="text-5xl md:text-7xl font-mystic text-white leading-tight">
                Read Your <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Destiny</span>
              </h2>
              <p className="text-lg text-neutral-400 font-light max-w-md mx-auto">
                Discover the insights hidden in your palm. Our advanced AI bridges the gap between ancient wisdom and modern technology.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <div className="relative inline-block group">
                <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur opacity-50 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                <button 
                  onClick={() => setState('CAPTURING')}
                  className="relative px-10 py-5 bg-neutral-900 text-white rounded-full font-mystic tracking-[0.2em] flex items-center gap-4 border border-white/10 hover:bg-black transition-all duration-300"
                >
                  Scan Palm
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
                </button>
              </div>

              <button 
                onClick={triggerFileUpload}
                className="px-10 py-5 bg-white/5 hover:bg-white/10 text-white rounded-full font-mystic tracking-[0.2em] flex items-center gap-4 border border-white/10 transition-all duration-300 backdrop-blur-sm"
              >
                Upload Photo
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
              </button>
              
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileUpload}
              />
            </div>

            <div className="grid grid-cols-3 gap-8 pt-12 border-t border-white/5">
              <div className="text-center">
                <div className="text-purple-400 font-mystic text-xl mb-1">99%</div>
                <div className="text-neutral-500 text-xs uppercase tracking-widest">Detail Trace</div>
              </div>
              <div className="text-center">
                <div className="text-pink-400 font-mystic text-xl mb-1">Fast</div>
                <div className="text-neutral-500 text-xs uppercase tracking-widest">Analysis</div>
              </div>
              <div className="text-center">
                <div className="text-blue-400 font-mystic text-xl mb-1">Insight</div>
                <div className="text-neutral-500 text-xs uppercase tracking-widest">Driven</div>
              </div>
            </div>
          </div>
        )}

        {state === 'CAPTURING' && (
          <CameraView onCapture={handleCapture} onCancel={() => setState('IDLE')} />
        )}

        {state === 'ANALYZING' && (
          <div className="flex flex-col items-center justify-center my-auto space-y-12 animate-in fade-in duration-500 w-full max-w-md">
            <div className="relative">
              <div className="w-32 h-32 border-4 border-purple-500/10 rounded-full"></div>
              <div className="absolute top-0 left-0 w-32 h-32 border-4 border-t-purple-500 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                 <svg className="w-14 h-14 text-purple-400 animate-pulse" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2v20"/><path d="M2 12h20"/><path d="m4.93 4.93 14.14 14.14"/><path d="m4.93 19.07 14.14-14.14"/></svg>
              </div>
              
              {/* Decorative rings */}
              <div className="absolute -inset-4 border border-purple-500/5 rounded-full animate-[spin_10s_linear_infinite]"></div>
              <div className="absolute -inset-8 border border-blue-500/5 rounded-full animate-[spin_15s_linear_infinite_reverse]"></div>
            </div>
            
            <div className="text-center space-y-4 px-4 h-24 flex flex-col justify-center">
              <h2 className="text-2xl font-mystic text-white tracking-widest">Reading the Stars</h2>
              <div key={currentStageIdx} className="animate-in fade-in slide-in-from-bottom-2 duration-700">
                <p className="text-purple-300 italic font-light text-lg">
                  {ANALYSIS_STAGES[currentStageIdx]}
                </p>
              </div>
              <div className="flex justify-center gap-1.5 pt-2">
                {ANALYSIS_STAGES.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1 rounded-full transition-all duration-500 ${i === currentStageIdx ? 'w-6 bg-purple-500' : 'w-1 bg-white/10'}`}
                  ></div>
                ))}
              </div>
            </div>
          </div>
        )}

        {state === 'ERROR' && (
          <div className="max-w-md w-full bg-red-900/10 border border-red-500/30 rounded-3xl p-10 text-center my-auto animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </div>
            <h2 className="text-xl font-mystic text-white mb-4">Cosmic Interference</h2>
            <p className="text-neutral-400 mb-8">{error}</p>
            <button 
              onClick={reset}
              className="w-full py-4 bg-neutral-800 hover:bg-neutral-700 text-white rounded-full font-mystic tracking-widest transition active:scale-95"
            >
              Try Again
            </button>
          </div>
        )}

        {state === 'RESULT' && reading && capturedImage && (
          <AnalysisDisplay reading={reading} imageUrl={capturedImage} onReset={reset} />
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 p-8 border-t border-white/5 text-center text-neutral-500 text-sm">
        <p className="font-mystic tracking-widest uppercase text-xs opacity-50">&copy; 2024 MysticPalm AI • Seek and you shall find</p>
      </footer>
    </div>
  );
};

export default App;
