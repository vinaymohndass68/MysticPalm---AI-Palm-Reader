
import React, { useRef, useState, useMemo } from 'react';
import { PalmReading } from '../types';

interface AnalysisDisplayProps {
  reading: PalmReading;
  imageUrl: string;
  onReset: () => void;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ reading, imageUrl, onReset }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const sparkles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 4}s`,
      scale: 0.5 + Math.random()
    }));
  }, []);

  const handleDownloadPDF = async () => {
    if (!contentRef.current || isExporting) return;
    setIsExporting(true);
    await new Promise(resolve => setTimeout(resolve, 100));
    const element = contentRef.current;
    const opt = {
      margin: [10, 5, 10, 5],
      filename: 'MysticPalm-Reading.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#090511' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    try {
      // @ts-ignore
      await window.html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.error(err);
      alert("Error generating PDF.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    let shareUrl = window.location.href;
    if (shareUrl.startsWith('about:') || shareUrl.startsWith('blob:') || shareUrl.startsWith('data:')) {
      shareUrl = 'https://mysticpalm.ai'; 
    }

    const shareData = {
      title: 'My MysticPalm AI Reading',
      text: `🔮 My palm reveals: "${reading.overallCharacter}". Discover your destiny with MysticPalm AI!`,
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error("Share API failed:", err);
        copyToClipboard(shareData.text + " " + shareData.url);
      }
    } else {
      copyToClipboard(shareData.text + " " + shareData.url);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setShareStatus('copied');
      setTimeout(() => setShareStatus('idle'), 3000);
    } catch (err) {
      setShareStatus('error');
      setTimeout(() => setShareStatus('idle'), 3000);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="mystic-orb w-[400px] h-[400px] bg-purple-600/10 top-20 -left-20"></div>
        <div className="mystic-orb w-[300px] h-[300px] bg-pink-600/10 bottom-20 -right-20" style={{ animationDelay: '-5s' }}></div>
      </div>

      <div ref={contentRef} className="relative space-y-8 p-4 md:p-8 rounded-3xl overflow-hidden" style={{ backgroundColor: '#090511' }}>
        {sparkles.map((s, i) => (
          <div key={i} className="sparkle" style={{ top: s.top, left: s.left, animationDelay: s.delay, transform: `scale(${s.scale})` }} />
        ))}

        {/* Hero Card */}
        <div className="relative group">
          <div className="relative bg-neutral-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
            <div className="shimmer-overlay pointer-events-none"></div>
            <div className="flex flex-col md:flex-row">
              <div className="md:w-1/2 h-80 md:h-auto overflow-hidden relative">
                <img src={imageUrl} alt="Palm" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" crossOrigin="anonymous"/>
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent opacity-60"></div>
              </div>
              <div className="md:w-1/2 p-8 flex flex-col justify-center relative z-10">
                <h2 className="text-3xl font-mystic mb-4 text-purple-400 glow">Divine Essence</h2>
                <div className="w-12 h-1 bg-gradient-to-r from-purple-500 to-transparent mb-6"></div>
                <p className="text-neutral-300 italic leading-relaxed text-lg">"{reading.overallCharacter}"</p>
              </div>
            </div>
          </div>
        </div>

        {/* Marriage & Unions Highlight */}
        <section className="relative">
          <h3 className="text-2xl font-mystic mb-6 text-pink-300 flex items-center gap-4">
            <span className="flex-1 h-[1px] bg-gradient-to-r from-transparent to-pink-500/50"></span>
            Sacred Union Forecast
            <span className="flex-1 h-[1px] bg-gradient-to-l from-transparent to-pink-500/50"></span>
          </h3>
          
          <div className="bg-gradient-to-br from-pink-900/20 to-purple-900/20 border border-pink-500/30 rounded-3xl p-8 relative overflow-hidden group">
            <div className="absolute -top-4 -right-4 opacity-5 group-hover:opacity-10 transition-opacity">
               <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24" fill="currentColor" className="text-pink-400"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            </div>

            <div className="relative z-10 space-y-6">
              <div className="flex flex-col md:flex-row gap-8">
                <div className="md:w-1/3">
                  <span className="text-[10px] uppercase tracking-[0.3em] text-pink-400 font-bold block mb-2">The Oracle Speaks</span>
                  <h4 className="text-xl font-mystic text-white mb-2">Marriage Potential</h4>
                  <p className="text-neutral-400 text-sm italic">{reading.relationshipAnalysis.description}</p>
                </div>
                <div className="md:w-2/3 border-l border-white/10 pl-0 md:pl-8 space-y-6">
                  <div>
                    <p className="text-pink-100 text-lg leading-relaxed font-light mb-4">
                      {reading.relationshipAnalysis.marriagePrediction}
                    </p>
                    <div className="p-4 bg-black/40 rounded-xl border border-pink-500/10">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-pink-500/60 font-bold block mb-1">Union Markers Analysis</span>
                      <p className="text-neutral-300 text-sm">{reading.relationshipAnalysis.marriageLines}</p>
                    </div>
                  </div>

                  {/* New Relationship Advice Block */}
                  {reading.relationshipAnalysis.marriageAdvice && (
                    <div className="p-5 bg-pink-500/5 border border-pink-500/20 rounded-2xl relative">
                      <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-12 bg-pink-500/50 rounded-full"></div>
                      <span className="text-[9px] uppercase tracking-[0.3em] text-pink-300 font-black block mb-2">Counsel for the Heart</span>
                      <p className="text-pink-100/90 text-sm italic leading-relaxed">
                        " {reading.relationshipAnalysis.marriageAdvice} "
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Major Lines */}
        <section className="relative">
          <h3 className="text-2xl font-mystic mb-6 text-purple-300 flex items-center gap-4">
            <span className="flex-1 h-[1px] bg-gradient-to-r from-transparent to-purple-500/50"></span>
            Major Lines
            <span className="flex-1 h-[1px] bg-gradient-to-l from-transparent to-purple-500/50"></span>
          </h3>
          <div className="grid grid-cols-1 gap-6">
            {reading.majorLines.map((line, idx) => (
              <div key={idx} className="relative group p-6 bg-white/5 border border-white/5 rounded-2xl hover:border-purple-500/30 transition-all duration-500 overflow-hidden">
                <div className="absolute inset-0 bg-purple-500/0 group-hover:bg-purple-500/5 transition-colors duration-500"></div>
                <div className="relative z-10">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-xl font-mystic text-purple-200">{line.name}</h4>
                    <span className="text-[10px] uppercase tracking-[0.3em] text-purple-500/60 font-bold">Principal Line</span>
                  </div>
                  <p className="text-sm text-neutral-400 mb-3 italic">{line.description}</p>
                  <p className="text-neutral-200 leading-relaxed mb-4">{line.meaning}</p>
                  {line.advice && (
                    <div className="pt-4 border-t border-white/10">
                      <p className="text-purple-300 text-sm italic font-light">" {line.advice} "</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Other Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="space-y-6">
            <h3 className="text-xl font-mystic text-purple-300 border-b border-white/10 pb-2">Celestial Markers</h3>
            <div className="space-y-4">
              {reading.specialMarkers.map((marker, idx) => (
                <div key={idx} className="p-4 bg-purple-900/10 border border-purple-500/20 rounded-xl">
                  <h4 className="text-purple-100 font-bold mb-1 flex items-center gap-2">
                    <svg className="w-4 h-4 text-purple-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                    {marker.name}
                  </h4>
                  <p className="text-neutral-300 text-sm leading-relaxed">{marker.meaning}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <h3 className="text-xl font-mystic text-purple-300 border-b border-white/10 pb-2">Vitality & Minor Channels</h3>
            <div className="p-4 bg-blue-900/10 border border-blue-500/20 rounded-xl">
              <h4 className="text-blue-100 font-bold mb-1 flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12h18M3 16h18M3 20h18"/></svg>
                The Rasceta Bracelets
              </h4>
              <p className="text-neutral-300 text-sm leading-relaxed">{reading.wristLines.rascetaLines}</p>
            </div>
            
            <div className="space-y-4">
              {reading.minorLines.map((line, idx) => (
                <div key={idx} className="p-5 bg-white/5 border border-white/5 rounded-xl transition-all hover:bg-white/10 group">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-neutral-200 font-bold">{line.name}</h4>
                    <span className="text-[8px] uppercase tracking-widest text-neutral-500">Subtle Channel</span>
                  </div>
                  <p className="text-neutral-400 text-sm leading-relaxed mb-3">{line.meaning}</p>
                  {line.advice && (
                    <div className="pl-4 border-l-2 border-purple-500/30">
                      <p className="text-purple-300/80 text-xs italic">
                        Guidance: {line.advice}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Prediction & Advice */}
        <div className="p-10 bg-gradient-to-br from-purple-900/60 to-indigo-900/60 border border-purple-500/30 rounded-3xl relative overflow-hidden shadow-inner">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
          <h3 className="text-3xl font-mystic mb-8 text-center text-white glow">The Path Ahead</h3>
          <div className="space-y-8 max-w-xl mx-auto relative z-10 text-center">
            <div>
              <span className="text-[10px] uppercase tracking-[0.4em] text-purple-300 font-black block mb-4">Destiny Revealed</span>
              <p className="text-xl text-neutral-100 leading-relaxed font-light italic">"{reading.lifePrediction}"</p>
            </div>
            <div className="pt-8 border-t border-white/10">
              <span className="text-[10px] uppercase tracking-[0.4em] text-blue-300 font-black block mb-4">Oracle's Counsel</span>
              <p className="text-neutral-300">{reading.advice}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-4 md:gap-6 pb-16 no-print">
        <button onClick={handleDownloadPDF} disabled={isExporting} className={`px-8 md:px-10 py-4 md:py-5 ${isExporting ? 'bg-neutral-800' : 'bg-indigo-600 hover:bg-indigo-500'} text-white rounded-full font-mystic tracking-[0.15em] shadow-xl transform transition-all duration-300 hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3 border border-white/10 group text-sm md:text-base`}>
          {isExporting ? 'Inscribing...' : 'Full Export'}
        </button>
        <button onClick={handleShare} className="px-8 md:px-10 py-4 md:py-5 bg-pink-600 hover:bg-pink-500 text-white rounded-full font-mystic tracking-[0.15em] shadow-xl transform hover:-translate-y-1 transition-all duration-300 active:scale-95 border border-white/10 flex items-center justify-center gap-3 text-sm md:text-base relative">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
          Share Prediction
          {shareStatus === 'copied' && <span className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white text-neutral-900 px-3 py-1 rounded text-[10px] font-bold">Copied</span>}
          {shareStatus === 'error' && <span className="absolute -top-12 left-1/2 -translate-x-1/2 bg-red-500 text-white px-3 py-1 rounded text-[10px] font-bold">Failed</span>}
        </button>
        <button onClick={onReset} className="px-8 md:px-10 py-4 md:py-5 bg-purple-600 hover:bg-purple-500 text-white rounded-full font-mystic tracking-[0.15em] shadow-xl border border-white/10 text-sm md:text-base">New Consultation</button>
      </div>
    </div>
  );
};

export default AnalysisDisplay;
