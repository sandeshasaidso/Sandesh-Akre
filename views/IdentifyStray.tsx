import React, { useState, useEffect, useRef } from 'react';
import { Panel } from '../components/Panel';
import { ScanLine, Upload, Loader2, Camera, QrCode, X, Image as ImageIcon, RefreshCcw } from 'lucide-react';
import { identifyStray } from '../services/gemini';
import { fileToBase64, stopMediaStream } from '../utils';
import ReactMarkdown from 'react-markdown';
import { ViewState } from '../types';
// @ts-ignore
import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';

interface IdentifyStrayProps {
  onNavigate?: (view: ViewState) => void;
}

export const IdentifyStray: React.FC<IdentifyStrayProps> = ({ onNavigate }) => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [qrInput, setQrInput] = useState('');
  
  // Scanner States
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false); // For text-only QR scanning
  const [isCameraOpen, setIsCameraOpen] = useState(false); // For taking animal photos
  
  const [qrStatus, setQrStatus] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // --- Image Handling ---

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const base64 = await fileToBase64(file);
      processImage(base64, file);
    }
  };

  const processImage = async (base64: string, file?: File) => {
    setImage(base64);
    setResult(null);
    setQrStatus('Analyzing image content...');
    
    // Auto-scan for QR code if file object is available
    if (file) {
      try {
        const html5QrCode = new Html5Qrcode("image-qr-reader");
        const decodedText = await html5QrCode.scanFile(file, true);
        setQrInput(decodedText);
        setQrStatus('QR Code found in photo!');
        html5QrCode.clear();
      } catch (err) {
        console.log("No QR found in file via client scan");
        setQrStatus('');
        // We don't clear qrInput here to preserve manual entry
      }
    }
  };

  // --- Camera Handling for Photo ---

  const startCamera = async () => {
    setIsCameraOpen(true);
    setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera failed", err);
      alert("Unable to access camera. Please use upload option.");
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    stopMediaStream(streamRef.current);
    streamRef.current = null;
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg');
        const base64 = dataUrl.split(',')[1];
        
        // We pass base64 to processImage. 
        processImage(base64); 
      }
    }
    stopCamera();
  };

  // --- Analysis ---

  const handleIdentify = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const analysis = await identifyStray(image, qrInput);
      setResult(analysis);
    } catch (error) {
      console.error(error);
      setResult("Error identifying stray. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // --- Effects ---

  useEffect(() => {
    let scanner: any = null;
    
    if (isQrScannerOpen) {
      const timer = setTimeout(() => {
        try {
          scanner = new Html5QrcodeScanner(
            "reader",
            { 
              fps: 10, 
              qrbox: { width: 250, height: 250 },
              aspectRatio: 1.0 
            },
            false
          );
          
          scanner.render(
            (decodedText: string) => {
              setQrInput(decodedText);
              setIsQrScannerOpen(false);
              scanner.clear().catch((err: any) => console.warn("Failed to clear scanner", err));
            }, 
            (error: any) => {
              // Ignore scan failures
            }
          );
        } catch (e) {
          console.error("Error initializing scanner:", e);
        }
      }, 100);

      return () => clearTimeout(timer);
    }

    return () => {
      if (scanner) {
        scanner.clear().catch((err: any) => console.warn("Failed to clear scanner on unmount", err));
      }
    };
  }, [isQrScannerOpen]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      stopMediaStream(streamRef.current);
    };
  }, []);

  return (
    <Panel 
      title="Identify Stray" 
      description="Take a photo or upload to identify an animal or scan a QR tag."
      icon={<ScanLine className="w-8 h-8" />}
    >
      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          
          {/* --- Image Selection Area --- */}
          {!image && !isCameraOpen && (
            <div className="grid grid-cols-2 gap-4 h-48">
              <button 
                onClick={startCamera}
                className="flex flex-col items-center justify-center gap-3 bg-stone-800 text-white rounded-xl hover:bg-stone-700 transition-colors shadow-md group"
              >
                <div className="p-4 bg-white/10 rounded-full group-hover:bg-white/20 transition-colors">
                  <Camera className="w-8 h-8" />
                </div>
                <span className="font-semibold">Take Photo</span>
              </button>

              <label className="flex flex-col items-center justify-center gap-3 bg-white border-2 border-dashed border-stone-300 text-stone-600 rounded-xl hover:bg-stone-50 hover:border-amber-300 hover:text-amber-600 transition-all cursor-pointer shadow-sm">
                <div className="p-4 bg-stone-100 rounded-full">
                  <Upload className="w-8 h-8" />
                </div>
                <span className="font-semibold">Upload Photo</span>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              
              {/* Hidden div for file scanning */}
              <div id="image-qr-reader" className="hidden"></div>
            </div>
          )}

          {/* --- Live Camera View --- */}
          {isCameraOpen && (
            <div className="relative bg-black rounded-xl overflow-hidden aspect-[4/3] shadow-lg flex items-center justify-center">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-8">
                <button 
                  onClick={stopCamera}
                  className="p-3 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30"
                >
                  <X className="w-6 h-6" />
                </button>
                <button 
                  onClick={capturePhoto}
                  className="w-16 h-16 bg-white rounded-full border-4 border-stone-300 shadow-xl hover:scale-105 transition-transform"
                />
              </div>
            </div>
          )}

          {/* --- Image Preview --- */}
          {image && (
            <div className="relative bg-stone-50 rounded-xl overflow-hidden shadow-md border border-stone-200 group">
              <img src={`data:image/jpeg;base64,${image}`} alt="Preview" className="w-full max-h-64 object-contain mx-auto" />
              <button 
                onClick={() => setImage(null)}
                className="absolute top-2 right-2 bg-black/60 text-white p-2 rounded-lg hover:bg-black/80 transition-colors opacity-0 group-hover:opacity-100"
              >
                <RefreshCcw className="w-4 h-4" />
              </button>
              {qrStatus && (
                <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs p-2 text-center backdrop-blur-sm">
                  {qrStatus}
                </div>
              )}
            </div>
          )}

          {/* --- ID Input --- */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-stone-700">QR / ID Data</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="Auto-detected or enter manually..."
                className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-amber-500 outline-none text-sm bg-white"
              />
              <button 
                onClick={() => setIsQrScannerOpen(true)}
                className="bg-stone-100 text-stone-700 border border-stone-200 p-3 rounded-lg hover:bg-stone-200 transition-colors flex items-center justify-center"
                title="Scan QR Only"
              >
                <QrCode className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-stone-500">
              We try to detect QRs in the photo automatically. Use the button on the right to scan a neckband specifically.
            </p>
          </div>

          <button
            onClick={handleIdentify}
            disabled={!image || loading}
            className="w-full bg-amber-600 text-white py-3 rounded-xl font-semibold hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Analyze & Identify'}
          </button>
        </div>

        {/* --- Results Area --- */}
        <div className="bg-stone-50 rounded-xl p-6 border border-stone-200 min-h-[400px]">
          {result ? (
            <div className="prose prose-stone prose-headings:text-stone-800 prose-a:text-amber-700 max-w-none prose-p:text-sm">
              <ReactMarkdown>{result}</ReactMarkdown>
              <div className="mt-6 pt-6 border-t border-stone-200">
                <button 
                  onClick={() => onNavigate && onNavigate('create')}
                  className="w-full py-2 border-2 border-amber-600 text-amber-600 rounded-lg font-medium hover:bg-amber-50"
                >
                  Generate New QR ID
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-stone-400">
              <div className="flex gap-4 mb-4 opacity-20">
                <ImageIcon className="w-12 h-12" />
                <ScanLine className="w-12 h-12" />
              </div>
              <p>Upload or take a photo to begin</p>
              <p className="text-xs">Matches will show previous photos</p>
            </div>
          )}
        </div>
      </div>

      {/* --- QR Scanner Modal (Text Only) --- */}
      {isQrScannerOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden relative shadow-2xl">
            <div className="p-4 bg-stone-900 text-white flex justify-between items-center">
              <h3 className="font-semibold flex items-center gap-2">
                <QrCode className="w-5 h-5" /> Scan Neckband
              </h3>
              <button 
                onClick={() => setIsQrScannerOpen(false)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-4 bg-black">
              <div id="reader" className="w-full overflow-hidden rounded-lg bg-black text-white"></div>
            </div>
            <div className="p-4 text-center text-sm text-stone-500 bg-stone-50">
              Point camera at the QR code on the animal's collar.
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
};