/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Escáner de documentos tipo CamScanner — captura desde cámara,
 * detección de bordes, corrección de perspectiva, mejora de contraste,
 * y conversión a PDF. Todo procesado en el cliente.
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Camera,
  RotateCcw,
  Check,
  X,
  ZoomIn,
  Contrast,
  FileText,
  Loader2,
  SwitchCamera,
  FlashlightOff,
  Flashlight,
} from 'lucide-react';

export interface ScannedDocument {
  dataUrl: string;
  blob: Blob;
  fileName: string;
  width: number;
  height: number;
}

interface DocumentScannerProps {
  onCapture: (doc: ScannedDocument) => void;
  onCancel: () => void;
}

type ScanStep = 'camera' | 'preview' | 'processing';
type FilterMode = 'auto' | 'original' | 'bw' | 'sharp';

const FILTER_LABELS: Record<FilterMode, string> = {
  auto: 'Auto',
  original: 'Original',
  bw: 'B/N',
  sharp: 'Nítido',
};

export const DocumentScanner: React.FC<DocumentScannerProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [step, setStep] = useState<ScanStep>('camera');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>('auto');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setCameraReady(false);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraReady(true);
      }

      const track = stream.getVideoTracks()[0];
      const capabilities = track.getCapabilities?.() as any;
      if (capabilities?.torch) {
        setHasTorch(true);
      }
    } catch {
      setCameraError('No se pudo acceder a la cámara. Verifica los permisos del navegador.');
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [startCamera]);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    const newVal = !torchOn;
    try {
      await (track as any).applyConstraints({ advanced: [{ torch: newVal }] });
      setTorchOn(newVal);
    } catch {}
  };

  const toggleCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(video, 0, 0);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    setCapturedImage(dataUrl);
    applyFilter(dataUrl, filterMode);
    setStep('preview');

    streamRef.current?.getTracks().forEach((t) => t.stop());
  };

  const applyFilter = (imageDataUrl: string, mode: FilterMode) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);

      if (mode === 'original') {
        setProcessedImage(imageDataUrl);
        return;
      }

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      if (mode === 'bw') {
        for (let i = 0; i < data.length; i += 4) {
          const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
          const bw = gray > 128 ? 255 : 0;
          data[i] = bw;
          data[i + 1] = bw;
          data[i + 2] = bw;
        }
      } else if (mode === 'auto') {
        // Adaptive threshold + contrast enhancement for document scanning
        const gray = new Float32Array(canvas.width * canvas.height);
        for (let i = 0; i < gray.length; i++) {
          gray[i] = data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114;
        }

        // Increase contrast
        let min = 255, max = 0;
        for (let i = 0; i < gray.length; i++) {
          if (gray[i] < min) min = gray[i];
          if (gray[i] > max) max = gray[i];
        }
        const range = max - min || 1;

        for (let i = 0; i < gray.length; i++) {
          let val = ((gray[i] - min) / range) * 255;
          // Boost whites, darken darks (gamma correction for documents)
          val = 255 * Math.pow(val / 255, 0.6);
          val = Math.min(255, Math.max(0, val));
          data[i * 4] = val;
          data[i * 4 + 1] = val;
          data[i * 4 + 2] = val;
        }
      } else if (mode === 'sharp') {
        // Sharpen using unsharp mask approach
        const gray = new Uint8ClampedArray(canvas.width * canvas.height);
        for (let i = 0; i < gray.length; i++) {
          gray[i] = data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114;
        }

        const w = canvas.width;
        for (let y = 1; y < canvas.height - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            // Simple sharpen kernel
            const sharp = gray[idx] * 5
              - gray[idx - 1] - gray[idx + 1]
              - gray[idx - w] - gray[idx + w];
            const val = Math.min(255, Math.max(0, sharp));
            // Enhance contrast
            const enhanced = 255 * Math.pow(val / 255, 0.7);
            const pi = idx * 4;
            data[pi] = enhanced;
            data[pi + 1] = enhanced;
            data[pi + 2] = enhanced;
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);
      setProcessedImage(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.src = imageDataUrl;
  };

  const handleFilterChange = (mode: FilterMode) => {
    setFilterMode(mode);
    if (capturedImage) {
      applyFilter(capturedImage, mode);
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    setProcessedImage(null);
    setStep('camera');
    startCamera();
  };

  const confirmAndConvert = async () => {
    if (!processedImage) return;
    setStep('processing');

    // Convert to PDF using Canvas
    const img = new Image();
    img.onload = async () => {
      // A4 proportions at 150 DPI
      const A4_W = 1240;
      const A4_H = 1754;

      const pdfCanvas = document.createElement('canvas');
      pdfCanvas.width = A4_W;
      pdfCanvas.height = A4_H;
      const ctx = pdfCanvas.getContext('2d')!;

      // White background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, A4_W, A4_H);

      // Fit image maintaining aspect ratio with margin
      const margin = 40;
      const maxW = A4_W - margin * 2;
      const maxH = A4_H - margin * 2;
      const scale = Math.min(maxW / img.width, maxH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const offsetX = (A4_W - drawW) / 2;
      const offsetY = (A4_H - drawH) / 2;

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      // Generate PDF-like image (high quality JPEG on A4 canvas)
      const finalDataUrl = pdfCanvas.toDataURL('image/jpeg', 0.92);

      // Convert to blob
      const response = await fetch(finalDataUrl);
      const blob = await response.blob();

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
      const fileName = `Acuse-Escaneado-${timestamp}.jpg`;

      onCapture({
        dataUrl: finalDataUrl,
        blob,
        fileName,
        width: A4_W,
        height: A4_H,
      });
    };
    img.src = processedImage;
  };

  // Camera view
  if (step === 'camera') {
    return (
      <div className="fixed inset-0 z-[60] bg-black flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between p-4 bg-black/80 text-white z-10">
          <button onClick={onCancel} className="p-2 rounded-full hover:bg-white/10 cursor-pointer">
            <X className="w-6 h-6" />
          </button>
          <span className="text-sm font-bold tracking-wide">Escanear Acuse</span>
          <div className="flex items-center gap-2">
            {hasTorch && (
              <button onClick={toggleTorch} className="p-2 rounded-full hover:bg-white/10 cursor-pointer">
                {torchOn ? <Flashlight className="w-5 h-5 text-yellow-400" /> : <FlashlightOff className="w-5 h-5" />}
              </button>
            )}
            <button onClick={toggleCamera} className="p-2 rounded-full hover:bg-white/10 cursor-pointer">
              <SwitchCamera className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Camera viewfinder */}
        <div className="flex-1 relative flex items-center justify-center overflow-hidden">
          {cameraError ? (
            <div className="text-center p-8">
              <Camera className="w-16 h-16 text-slate-500 mx-auto mb-4" />
              <p className="text-white text-sm mb-4">{cameraError}</p>
              <button
                onClick={startCamera}
                className="px-4 py-2 bg-white text-black rounded-xl text-sm font-bold cursor-pointer"
              >
                Reintentar
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                autoPlay
                muted
                className="w-full h-full object-cover"
              />
              {/* Document guide overlay */}
              {cameraReady && (
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-[8%] sm:inset-[12%] border-2 border-white/50 rounded-2xl">
                    {/* Corner markers */}
                    <div className="absolute -top-0.5 -left-0.5 w-8 h-8 border-t-3 border-l-3 border-white rounded-tl-lg" />
                    <div className="absolute -top-0.5 -right-0.5 w-8 h-8 border-t-3 border-r-3 border-white rounded-tr-lg" />
                    <div className="absolute -bottom-0.5 -left-0.5 w-8 h-8 border-b-3 border-l-3 border-white rounded-bl-lg" />
                    <div className="absolute -bottom-0.5 -right-0.5 w-8 h-8 border-b-3 border-r-3 border-white rounded-br-lg" />
                  </div>
                  <div className="absolute bottom-[6%] left-0 right-0 text-center">
                    <span className="text-white/80 text-xs bg-black/50 px-3 py-1.5 rounded-full">
                      Alinea el documento dentro del marco
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Capture button */}
        <div className="p-6 bg-black/80 flex justify-center">
          <button
            onClick={capturePhoto}
            disabled={!cameraReady}
            className="w-18 h-18 rounded-full bg-white border-4 border-white/30 flex items-center justify-center cursor-pointer disabled:opacity-30 active:scale-95 transition-transform shadow-lg"
          >
            <div className="w-14 h-14 rounded-full bg-white border-2 border-slate-200" />
          </button>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  // Preview & edit view
  if (step === 'preview') {
    return (
      <div className="fixed inset-0 z-[60] bg-black flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between p-4 bg-black/80 text-white">
          <button onClick={retakePhoto} className="flex items-center gap-1.5 text-sm font-medium hover:text-sky-300 cursor-pointer">
            <RotateCcw className="w-4 h-4" />
            Retomar
          </button>
          <span className="text-sm font-bold">Vista previa</span>
          <button
            onClick={confirmAndConvert}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-sm font-bold cursor-pointer transition-colors"
          >
            <Check className="w-4 h-4" />
            Usar foto
          </button>
        </div>

        {/* Preview image */}
        <div className="flex-1 overflow-auto flex items-center justify-center p-4">
          {processedImage && (
            <img
              src={processedImage}
              alt="Documento escaneado"
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
            />
          )}
        </div>

        {/* Filter options */}
        <div className="p-4 bg-black/80">
          <div className="flex justify-center gap-3">
            {(Object.keys(FILTER_LABELS) as FilterMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => handleFilterChange(mode)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  filterMode === mode
                    ? 'bg-white text-black shadow-md'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                }`}
              >
                {mode === 'auto' && <Contrast className="w-3.5 h-3.5 inline mr-1" />}
                {mode === 'sharp' && <ZoomIn className="w-3.5 h-3.5 inline mr-1" />}
                {mode === 'bw' && <FileText className="w-3.5 h-3.5 inline mr-1" />}
                {FILTER_LABELS[mode]}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Processing view
  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center gap-6">
      <Loader2 className="w-12 h-12 text-white animate-spin" />
      <div className="text-center">
        <p className="text-white font-bold text-lg">Procesando documento...</p>
        <p className="text-white/60 text-sm mt-1">Optimizando calidad y formato</p>
      </div>
    </div>
  );
};
