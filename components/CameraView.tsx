
import React, { useRef, useEffect, useState, useCallback } from 'react';

interface CameraViewProps {
  onCapture: (imageData: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', 
          width: { ideal: 1080 }, 
          height: { ideal: 1920 } 
        },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }

      // Check for torch/flash capability
      const track = mediaStream.getVideoTracks()[0];
      const capabilities = track.getCapabilities() as any;
      if (capabilities.torch) {
        setHasTorch(true);
      }
    } catch (err) {
      setError("Unable to access camera. Please ensure you've granted permissions.");
      console.error(err);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  const captureImage = async () => {
    if (videoRef.current && canvasRef.current && stream) {
      const track = stream.getVideoTracks()[0];
      
      try {
        // 1. Turn on physical torch if supported
        if (hasTorch) {
          await track.applyConstraints({
            advanced: [{ torch: true }]
          } as any);
          // Wait a brief moment for the flash to trigger and camera exposure to settle
          await new Promise(resolve => setTimeout(resolve, 250));
        }

        // 2. Trigger visual flash overlay
        setIsFlashing(true);

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        
        if (context) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = canvas.toDataURL('image/jpeg', 0.9);
          
          // 3. Turn off physical torch immediately after capture
          if (hasTorch) {
            await track.applyConstraints({
              advanced: [{ torch: false }]
            } as any);
          }

          // 4. Fade out visual flash and proceed
          setTimeout(() => {
            setIsFlashing(false);
            onCapture(imageData);
          }, 150);
        }
      } catch (err) {
        console.error("Flash/Capture error:", err);
        // Fallback capture if flash constraints fail
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (context) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          onCapture(canvas.toDataURL('image/jpeg', 0.9));
        }
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4">
      {/* Visual Flash Overlay (Always used as UI feedback) */}
      <div 
        className={`fixed inset-0 z-[60] bg-white pointer-events-none transition-opacity duration-200 ${isFlashing ? 'opacity-100' : 'opacity-0'}`}
      />

      <div className="relative w-full max-w-md aspect-[3/4] bg-neutral-900 rounded-2xl overflow-hidden border-2 border-purple-500/30 shadow-2xl shadow-purple-500/20">
        {error ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <p className="text-red-400 mb-4">{error}</p>
            <button onClick={onCancel} className="px-6 py-2 bg-neutral-800 rounded-full hover:bg-neutral-700 transition">
              Go Back
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            {/* Overlay Guide */}
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
              <div className="w-64 h-80 border-2 border-dashed border-white/30 rounded-[100px] flex items-center justify-center">
                 <div className="text-white/30 text-xs font-mystic uppercase tracking-widest text-center px-4">
                   Align your palm here
                 </div>
              </div>
            </div>
            
            <div className="absolute bottom-8 left-0 right-0 flex justify-around items-center px-8">
              <button 
                onClick={onCancel}
                className="w-12 h-12 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              
              <button 
                onClick={captureImage}
                className="w-20 h-20 rounded-full bg-white p-1 shadow-lg active:scale-95 transition flex items-center justify-center"
              >
                <div className="w-full h-full rounded-full border-4 border-neutral-900 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center">
                    {hasTorch && (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-50"><path d="M15.147 15.147 8.5 21.793a.5.5 0 0 1-.707 0l-3.586-3.586a.5.5 0 0 1 0-.707l6.647-6.647"/><path d="m16.647 16.647 3-3a.5.5 0 0 0 0-.707l-5.586-5.586a.5.5 0 0 0-.707 0l-3 3"/><path d="m18 11 2.293-2.293a1 1 0 0 0 0-1.414l-3.586-3.586a1 1 0 0 0-1.414 0L13 6"/><path d="m10 18-2.293 2.293a1 1 0 0 1-1.414 0l-3.586-3.586a1 1 0 0 1 0-1.414L5 13"/></svg>
                    )}
                  </div>
                </div>
              </button>

              <div className="w-12"></div> {/* Spacer */}
            </div>
          </>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
      <p className="mt-6 text-purple-300 font-mystic text-sm tracking-widest animate-pulse">
        {hasTorch ? "Flash Enabled • Hold steady..." : "Hold steady..."}
      </p>
    </div>
  );
};

export default CameraView;
