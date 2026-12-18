import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Check, Loader2, Move, RotateCw, SlidersHorizontal, X, ZoomIn } from 'lucide-react';

export type CropAspectPreset = '16:10' | '21:9' | '4:3' | '4:5' | '1:1';

interface ImageCropModalProps {
  isOpen: boolean;
  imageSrc: string;
  title: string;
  defaultAspect?: CropAspectPreset;
  onClose: () => void;
  onApply: (croppedDataUrl: string) => void;
}

const ASPECT_OPTIONS: Array<{ id: CropAspectPreset; label: string; ratio: number }> = [
  { id: '21:9', label: '21:9 Banner', ratio: 21 / 9 },
  { id: '16:10', label: '16:10 Lanskap', ratio: 16 / 10 },
  { id: '4:3', label: '4:3 Galeri', ratio: 4 / 3 },
  { id: '4:5', label: '4:5 Potret', ratio: 4 / 5 },
  { id: '1:1', label: '1:1 Persegi', ratio: 1 },
];

export function ImageCropModal({
  isOpen,
  imageSrc,
  title,
  defaultAspect = '4:3',
  onClose,
  onApply,
}: ImageCropModalProps) {
  const [aspect, setAspect] = useState<CropAspectPreset>(defaultAspect);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<number>(0);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [loadingImg, setLoadingImg] = useState<boolean>(true);
  const [imgError, setImgError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<boolean>(false);

  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 520, h: 340 });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  useEffect(() => {
    if (!isOpen) return;
    setAspect(defaultAspect);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRotation(0);
    setBrightness(100);
    setContrast(100);
    setLoadingImg(true);
    setImgError(null);
  }, [isOpen, imageSrc, defaultAspect]);

  useEffect(() => {
    if (!isOpen) return;
    const measure = () => {
      if (stageRef.current) {
        setStageSize({
          w: Math.max(1, stageRef.current.clientWidth),
          h: Math.max(1, stageRef.current.clientHeight),
        });
      }
    };
    const raf = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [isOpen, aspect]);

  if (!isOpen) return null;

  const currentAspectRatio =
    ASPECT_OPTIONS.find((opt) => opt.id === aspect)?.ratio ?? 4 / 3;

  const effectiveDim = naturalSize
    ? rotation % 180 === 0
      ? naturalSize
      : { w: naturalSize.h, h: naturalSize.w }
    : { w: 1600, h: 1200 };

  const clampPan = (nextX: number, nextY: number, currentZoom: number) => {
    const stage = stageRef.current;
    const boxW = stage?.clientWidth || stageSize.w;
    const boxH = stage?.clientHeight || stageSize.h;
    const imgRatio = effectiveDim.w / Math.max(1, effectiveDim.h);
    const boxRatio = boxW / Math.max(1, boxH);

    // Base cover dimensions so image always covers the crop box
    let coverW = boxW;
    let coverH = boxH;
    if (imgRatio > boxRatio) {
      coverH = boxH;
      coverW = boxH * imgRatio;
    } else {
      coverW = boxW;
      coverH = boxW / imgRatio;
    }

    const scaledW = coverW * currentZoom;
    const scaledH = coverH * currentZoom;
    const maxOffsetX = Math.max(0, (scaledW - boxW) / 2);
    const maxOffsetY = Math.max(0, (scaledH - boxH) / 2);

    return {
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, nextX)),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, nextY)),
    };
  };

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom);
    setPan((curr) => clampPan(curr.x, curr.y, nextZoom));
  };

  const handleRotate = () => {
    const nextRot = (rotation + 90) % 360;
    setRotation(nextRot);
    setPan({ x: 0, y: 0 });
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRotation(0);
    setBrightness(100);
    setContrast(100);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (loadingImg || imgError) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    setPan(clampPan(dragStateRef.current.originX + dx, dragStateRef.current.originY + dy, zoom));
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const handleApplyCrop = () => {
    const imgEl = imgRef.current;
    const stageEl = stageRef.current;
    if (!imgEl || !stageEl || !naturalSize) return;

    setExporting(true);
    try {
      const boxW = Math.max(1, stageEl.clientWidth);
      const boxH = Math.max(1, stageEl.clientHeight);
      const targetLongEdge = 1400;

      let outW: number;
      let outH: number;
      if (currentAspectRatio >= 1) {
        outW = targetLongEdge;
        outH = Math.round(targetLongEdge / currentAspectRatio);
      } else {
        outH = targetLongEdge;
        outW = Math.round(targetLongEdge * currentAspectRatio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setExporting(false);
        return;
      }

      // Compute cover dimensions in stage coordinates
      const imgRatio = effectiveDim.w / Math.max(1, effectiveDim.h);
      const boxRatio = boxW / Math.max(1, boxH);
      let coverW = boxW;
      let coverH = boxH;
      if (imgRatio > boxRatio) {
        coverH = boxH;
        coverW = boxH * imgRatio;
      } else {
        coverW = boxW;
        coverH = boxW / imgRatio;
      }

      // Scale factor from preview stage to high-res output canvas
      const outputScale = outW / boxW;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;

      ctx.save();
      ctx.translate(outW / 2 + pan.x * outputScale, outH / 2 + pan.y * outputScale);
      ctx.rotate((rotation * Math.PI) / 180);

      const drawW = (rotation % 180 === 0 ? coverW : coverH) * zoom * outputScale;
      const drawH = (rotation % 180 === 0 ? coverH : coverW) * zoom * outputScale;
      ctx.drawImage(imgEl, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      let dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      if (dataUrl.length > 1_800_000) {
        dataUrl = canvas.toDataURL('image/jpeg', 0.78);
      }
      onApply(dataUrl);
    } catch {
      setImgError('Foto gagal diproses oleh browser. Coba unggah langsung dari file JPG/PNG.');
    } finally {
      setExporting(false);
    }
  };

  // Compute CSS preview geometry matching exact canvas output
  const stageW = stageSize.w;
  const stageH = stageSize.h;
  const imgRatio = effectiveDim.w / Math.max(1, effectiveDim.h);
  const boxRatio = stageW / Math.max(1, stageH);
  let coverW = stageW;
  let coverH = stageH;
  if (imgRatio > boxRatio) {
    coverH = stageH;
    coverW = stageH * imgRatio;
  } else {
    coverW = stageW;
    coverH = stageW / imgRatio;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-stone-200 rounded-xl max-w-2xl w-full max-h-[94vh] overflow-y-auto shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8C4A27]">
              Editor Bingkai &amp; Pencahayaan Foto
            </p>
            <h3 id="crop-modal-title" className="font-display text-lg font-semibold text-[#181A18]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor foto"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Aspect Selector Bar */}
        <div className="px-5 py-3 bg-[#F7F8F6] border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {ASPECT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setAspect(opt.id);
                  setPan({ x: 0, y: 0 });
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  aspect === opt.id
                    ? 'bg-[#1B3B2B] text-white font-semibold'
                    : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRotate}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md bg-white border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Putar 90°</span>
          </button>
        </div>

        {/* Interactive Crop Stage */}
        <div className="p-5 bg-[#141715] flex flex-col items-center justify-center">
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ aspectRatio: String(currentAspectRatio) }}
            className="relative w-full max-w-[520px] max-h-[340px] mx-auto overflow-hidden rounded-lg border-2 border-white/80 bg-black touch-none select-none cursor-grab active:cursor-grabbing"
          >
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Pratinjau crop foto"
              draggable={false}
              onLoad={(e) => {
                const el = e.currentTarget;
                setNaturalSize({ w: el.naturalWidth, h: el.naturalHeight });
                setLoadingImg(false);
                setImgError(null);
              }}
              onError={() => {
                setLoadingImg(false);
                setImgError('Gambar tidak dapat dimuat ke editor crop.');
              }}
              style={{
                width: `${(rotation % 180 === 0 ? coverW : coverH) * zoom}px`,
                height: `${(rotation % 180 === 0 ? coverH : coverW) * zoom}px`,
                maxWidth: 'none',
                maxHeight: 'none',
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px) rotate(${rotation}deg)`,
                filter: `brightness(${brightness}%) contrast(${contrast}%)`,
              }}
            />

            {/* Rule-of-thirds crop guide lines */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-white/25" />
              <div className="border-r border-white/25" />
              <div />
            </div>

            {loadingImg && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-xs gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memuat foto...</span>
              </div>
            )}

            {imgError && (
              <div className="absolute inset-0 bg-black/85 flex items-center justify-center p-4 text-center text-xs text-red-200">
                {imgError}
              </div>
            )}
          </div>

          <p className="text-[11px] text-stone-300 mt-3 inline-flex items-center gap-1.5">
            <Move className="w-3.5 h-3.5" />
            <span>Geser foto untuk mengatur posisi bingkai, lalu atur zoom bila perlu</span>
          </p>
        </div>

        {/* Sliders: Zoom, Brightness, Contrast */}
        <div className="p-5 space-y-4 bg-white border-t border-stone-200">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5 block">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
                <span className="inline-flex items-center gap-1">
                  <ZoomIn className="w-3.5 h-3.5 text-[#1B3B2B]" />
                  Perbesar (Zoom)
                </span>
                <span className="font-mono text-stone-500">{Math.round(zoom * 100)}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={2.8}
                step={0.05}
                value={zoom}
                onChange={(e) => handleZoomChange(Number(e.target.value))}
                className="w-full accent-[#1B3B2B]"
              />
            </label>

            <label className="space-y-1.5 block">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
                <span className="inline-flex items-center gap-1">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#8C4A27]" />
                  Kecerahan
                </span>
                <span className="font-mono text-stone-500">{brightness}%</span>
              </div>
              <input
                type="range"
                min={80}
                max={130}
                step={1}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-[#8C4A27]"
              />
            </label>

            <label className="space-y-1.5 block">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
                <span className="inline-flex items-center gap-1">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#8C4A27]" />
                  Kontras
                </span>
                <span className="font-mono text-stone-500">{contrast}%</span>
              </div>
              <input
                type="range"
                min={85}
                max={125}
                step={1}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-[#8C4A27]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-200">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-stone-600 hover:text-[#181A18] hover:underline cursor-pointer"
            >
              Kembalikan Pengaturan Awal
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-md border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={loadingImg || Boolean(imgError) || exporting}
                onClick={handleApplyCrop}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1B3B2B] text-white text-xs font-semibold hover:bg-[#142D20] disabled:opacity-50 cursor-pointer"
              >
                {exporting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>{exporting ? 'Memproses...' : 'Terapkan Hasil Crop'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
