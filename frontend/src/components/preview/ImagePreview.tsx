import { useState, useRef, useEffect } from 'react'
import { Eye } from 'lucide-react'
import { useCompressStore } from '../../store/compressStore'

export default function ImagePreview() {
  const {
    originalPreview,
    compressedPreview,
    isLoading
  } = useCompressStore()

  const [sliderPosition, setSliderPosition] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = clientX - rect.left
    const position = Math.max(0, Math.min(100, (x / rect.width) * 100))
    setSliderPosition(position)
  }

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging) return
    handleMove(e.touches[0].clientX)
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return
    handleMove(e.clientX)
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      window.addEventListener('touchmove', handleTouchMove)
      window.addEventListener('touchend', handleMouseUp)
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleMouseUp)
    }
  }, [isDragging])

  if (!originalPreview) return null

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-primary text-base md:text-lg flex items-center gap-2">
          <Eye className="w-4 h-4 text-secondary" />
          Image Preview
        </h3>
        {compressedPreview && (
          <p className="text-xs text-secondary hidden sm:block">
            Drag the divider to compare quality
          </p>
        )}
      </div>

      <div
        ref={containerRef}
        className="relative w-full aspect-[4/3] md:aspect-[16/10] bg-surface rounded-20 border border-border overflow-hidden select-none"
      >
        {/* Loading Indicator Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-30 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 rounded-full border-2 border-border border-t-primary animate-spin" />
            <p className="text-xs font-semibold text-primary animate-pulse">
              Optimizing image...
            </p>
          </div>
        )}

        {/* If compressed preview exists, show Before/After slider */}
        {compressedPreview ? (
          <div className="absolute inset-0 w-full h-full">
            {/* Before (Original Image) - Underneath */}
            <img
              src={originalPreview}
              alt="Original"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
            />
            <div className="absolute left-4 top-4 bg-primary/75 backdrop-blur-md text-white text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-md z-10">
              Before
            </div>

            {/* After (Compressed Image) - Overlay */}
            <div
              className="absolute inset-0 h-full overflow-hidden"
              style={{ width: `${sliderPosition}%` }}
            >
              <img
                src={compressedPreview}
                alt="Compressed"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none max-w-none"
                style={{ width: containerRef.current?.getBoundingClientRect().width }}
              />
              <div className="absolute right-4 top-4 bg-success/90 backdrop-blur-md text-white text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-md z-10">
                After
              </div>
            </div>

            {/* Interactive Drag Line & Handle */}
            <div
              className="absolute top-0 bottom-0 z-20 w-1 cursor-ew-resize bg-white shadow-[0_0_10px_rgba(0,0,0,0.3)]"
              style={{ left: `${sliderPosition}%` }}
              onMouseDown={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onTouchStart={() => {
                setIsDragging(true)
              }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-border shadow-soft flex items-center justify-center pointer-events-none">
                <div className="flex gap-0.5 items-center justify-center">
                  <div className="w-1 h-3 rounded-full bg-secondary" />
                  <div className="w-1 h-3 rounded-full bg-secondary" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          // If only original is uploaded
          <div className="absolute inset-0 w-full h-full flex items-center justify-center">
            <img
              src={originalPreview}
              alt="Original preview"
              className="w-full h-full object-contain"
            />
            <div className="absolute left-4 top-4 bg-primary/75 backdrop-blur-md text-white text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-md">
              Original
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
