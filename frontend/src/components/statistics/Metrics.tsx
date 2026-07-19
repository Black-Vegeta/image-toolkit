import { Download, RotateCcw, BarChart2 } from 'lucide-react'
import { useCompressStore } from '../../store/compressStore'

export default function Metrics() {
  const {
    originalSize,
    compressedSize,
    compressionRatio,
    compressedBlob,
    originalFile,
    reset,
    settings
  } = useCompressStore()

  if (!originalSize) return null

  const formatSize = (bytes: number | null): string => {
    if (bytes === null || bytes === undefined) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleDownload = () => {
    if (!compressedBlob || !originalFile) return
    
    // Determine extension based on settings or original file
    let ext = originalFile.name.split('.').pop()
    if (settings.outputFormat !== 'original') {
      ext = settings.outputFormat
    }
    
    const baseName = originalFile.name.substring(0, originalFile.name.lastIndexOf('.'))
    const downloadName = `${baseName}_optimized.${ext}`
    
    const link = document.createElement('a')
    link.href = URL.createObjectURL(compressedBlob)
    link.download = downloadName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-2">
        <BarChart2 className="w-4 h-4 text-secondary" />
        <h3 className="font-semibold text-primary text-base md:text-lg">
          Compression Statistics
        </h3>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Original Size Card */}
        <div className="bg-surface border border-border p-4 rounded-20 space-y-1">
          <p className="text-[10px] uppercase tracking-wider font-semibold text-secondary">
            Original
          </p>
          <p className="font-bold text-primary text-sm sm:text-base">
            {formatSize(originalSize)}
          </p>
        </div>

        {/* Optimized Size Card */}
        <div className="bg-surface border border-border p-4 rounded-20 space-y-1">
          <p className="text-[10px] uppercase tracking-wider font-semibold text-secondary">
            Optimized
          </p>
          <p className="font-bold text-primary text-sm sm:text-base">
            {compressedSize ? formatSize(compressedSize) : '—'}
          </p>
        </div>

        {/* Savings Card */}
        <div className="bg-surface border border-border p-4 rounded-20 space-y-1">
          <p className="text-[10px] uppercase tracking-wider font-semibold text-secondary">
            Savings
          </p>
          <p className="font-bold text-success text-sm sm:text-base">
            {compressionRatio ? compressionRatio : '—'}
          </p>
        </div>
      </div>

      {compressedBlob && (
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 bg-primary text-white hover:bg-primary-hover py-3 rounded-20 font-semibold transition-premium shadow-soft hover:scale-[1.01]"
          >
            <Download className="w-4 h-4" />
            Download Optimized Image
          </button>
          
          <button
            onClick={reset}
            className="flex items-center justify-center gap-2 border border-border bg-white text-secondary hover:bg-surface py-3 px-6 rounded-20 font-semibold transition-premium"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      )}
    </div>
  )
}
