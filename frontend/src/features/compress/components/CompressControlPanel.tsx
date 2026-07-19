import React from 'react'
import axios from 'axios'
import { Sliders, HelpCircle, Shield, Expand, Loader2 } from 'lucide-react'
import { useCompressStore } from '../../../store/compressStore'

export default function CompressControlPanel() {
  const {
    settings,
    originalFile,
    originalWidth,
    originalHeight,
    updateSettings,
    setIsLoading,
    setCompressedResult,
    setError,
    isLoading
  } = useCompressStore()

  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value === '' ? '' : parseInt(e.target.value)
    if (val === '') {
      updateSettings({ width: '', height: '' })
      return
    }
    let newHeight = settings.height
    if (settings.keepAspectRatio && originalWidth && originalHeight) {
      newHeight = Math.round((val / originalWidth) * originalHeight)
    }
    updateSettings({ width: val, height: newHeight })
  }

  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value === '' ? '' : parseInt(e.target.value)
    if (val === '') {
      updateSettings({ width: '', height: '' })
      return
    }
    let newWidth = settings.width
    if (settings.keepAspectRatio && originalWidth && originalHeight) {
      newWidth = Math.round((val / originalHeight) * originalWidth)
    }
    updateSettings({ height: val, width: newWidth })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!originalFile) return

    if (settings.qualityMode === 'target') {
      if (settings.targetSize === '' || settings.targetSize < 0.001) {
        setError('Minimum target size must be at least 0.001. Please enter a valid value.')
        return
      }
    }

    setIsLoading(true)
    setError(null)

    const formData = new FormData()
    formData.append('image', originalFile)
    
    if (settings.qualityMode === 'target') {
      formData.append('target_size', String(settings.targetSize))
      formData.append('unit', settings.unit)
    } else {
      formData.append('quality', String(settings.quality))
    }
    
    formData.append('quality_mode', settings.qualityMode)
    
    if (settings.width !== '') {
      formData.append('width', String(settings.width))
    }
    if (settings.height !== '') {
      formData.append('height', String(settings.height))
    }
    
    formData.append('keep_aspect_ratio', String(settings.keepAspectRatio))
    formData.append('remove_metadata', String(settings.removeMetadata))
    
    if (settings.outputFormat !== 'original') {
      formData.append('output_format', settings.outputFormat)
    }

    const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
    try {
      const response = await axios.post(`${apiUrl}/api/v1/image/compress`, formData, {
        responseType: 'blob',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      // Extract custom metadata headers with case-insensitive fallbacks
      const getHeader = (key: string): string | undefined => {
        if (!response.headers) return undefined
        if (typeof response.headers.get === 'function') {
          const val = response.headers.get(key)
          return typeof val === 'string' ? val : undefined
        }
        const headersObj = response.headers as any
        const val = headersObj[key] || headersObj[key.toLowerCase()] || headersObj[key.toUpperCase()]
        return typeof val === 'string' ? val : undefined
      }

      const origHeader = getHeader('X-Original-Size')
      const compHeader = getHeader('X-Compressed-Size')
      const ratioHeader = getHeader('X-Compression-Ratio')

      const originalSize = origHeader ? parseInt(origHeader, 10) : originalFile.size
      const compressedSize = compHeader ? parseInt(compHeader, 10) : response.data.size
      
      let compressionRatio = ratioHeader
      if (!compressionRatio && !isNaN(originalSize) && !isNaN(compressedSize) && originalSize > 0) {
        compressionRatio = `${((1 - (compressedSize / originalSize)) * 100).toFixed(2)}%`
      } else if (!compressionRatio) {
        compressionRatio = '0%'
      }

      setCompressedResult(response.data, compressedSize, compressionRatio)

    } catch (err: any) {
      console.error(err)
      setError('Failed to compress image. Please ensure the backend is running and try again.')
    }
  }

  if (!originalFile) return null

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6 bg-white border border-border p-6 rounded-20 shadow-soft">
      <div className="flex items-center gap-2 pb-2 border-b border-border">
        <Sliders className="w-4 h-4 text-primary" />
        <h3 className="font-semibold text-primary text-base md:text-lg">
          Compression Settings
        </h3>
      </div>

      {/* Mode Selector */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-secondary uppercase tracking-wider">
          Compression Mode
        </label>
        <div className="grid grid-cols-2 gap-2 p-1 bg-surface rounded-xl border border-border">
          <button
            type="button"
            onClick={() => updateSettings({ qualityMode: 'target' })}
            className={`py-2 text-xs font-semibold rounded-lg transition-premium ${
              settings.qualityMode === 'target'
                ? 'bg-white text-primary shadow-sm border border-border/60'
                : 'text-secondary hover:text-primary'
            }`}
          >
            Target Size
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ qualityMode: 'constant' })}
            className={`py-2 text-xs font-semibold rounded-lg transition-premium ${
              settings.qualityMode === 'constant'
                ? 'bg-white text-primary shadow-sm border border-border/60'
                : 'text-secondary hover:text-primary'
            }`}
          >
            Manual Quality
          </button>
        </div>
      </div>

      {/* Target Size Controls */}
      {settings.qualityMode === 'target' ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider flex items-center gap-1">
              Target File Size
            </label>
            <div className="group relative">
              <HelpCircle className="w-3.5 h-3.5 text-secondary cursor-help" />
              <div className="absolute right-0 bottom-6 hidden group-hover:block w-48 bg-primary text-white text-[10px] p-2 rounded-lg shadow-lg z-50">
                The engine will binary search image qualities to closely match this target size.
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              step="any"
              placeholder="e.g. 0.5"
              value={settings.targetSize}
              onChange={(e) => {
                const val = e.target.value === '' ? '' : parseFloat(e.target.value)
                updateSettings({ targetSize: val })
              }}
              className="flex-1 px-4 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:border-primary transition-premium"
            />
            <select
              value={settings.unit}
              onChange={(e) => updateSettings({ unit: e.target.value as 'KB' | 'MB' })}
              className="px-3 bg-surface border border-border rounded-xl text-sm font-semibold focus:outline-none focus:border-primary transition-premium cursor-pointer"
            >
              <option value="KB">KB</option>
              <option value="MB">MB</option>
            </select>
          </div>
        </div>
      ) : (
        /* Manual Quality Slider */
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-secondary uppercase tracking-wider">
              Quality Level
            </label>
            <span className="text-sm font-bold text-primary">{settings.quality}%</span>
          </div>
          <input
            type="range"
            min="5"
            max="95"
            value={settings.quality}
            onChange={(e) => updateSettings({ quality: parseInt(e.target.value) })}
            className="w-full h-1 bg-border rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none"
          />
          <div className="flex justify-between text-[10px] text-secondary font-semibold">
            <span>Small file (Lossy)</span>
            <span>High quality (Large)</span>
          </div>
        </div>
      )}

      {/* Resize Option */}
      <div className="space-y-3 pt-2 border-t border-border">
        <label className="text-xs font-semibold text-secondary uppercase tracking-wider flex items-center gap-1">
          <Expand className="w-3.5 h-3.5" />
          Resize Dimensions (Optional)
        </label>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <span className="text-[10px] text-secondary font-semibold">Width (px)</span>
            <input
              type="number"
              placeholder={originalWidth ? String(originalWidth) : 'Width'}
              value={settings.width}
              onChange={handleWidthChange}
              className="w-full px-3 py-2 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:border-primary transition-premium"
            />
          </div>
          
          <div className="space-y-1">
            <span className="text-[10px] text-secondary font-semibold">Height (px)</span>
            <input
              type="number"
              placeholder={originalHeight ? String(originalHeight) : 'Height'}
              value={settings.height}
              onChange={handleHeightChange}
              className="w-full px-3 py-2 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:border-primary transition-premium"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none py-1">
          <input
            type="checkbox"
            checked={settings.keepAspectRatio}
            onChange={(e) => updateSettings({ keepAspectRatio: e.target.checked })}
            className="w-4 h-4 rounded text-primary focus:ring-0 accent-primary cursor-pointer border-border"
          />
          <span className="text-xs font-semibold text-secondary">
            Lock aspect ratio
          </span>
        </label>
      </div>

      {/* Export Format & Privacy */}
      <div className="space-y-4 pt-2 border-t border-border">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-secondary uppercase tracking-wider">
            Output Format
          </label>
          <select
            value={settings.outputFormat}
            onChange={(e) => updateSettings({ outputFormat: e.target.value as any })}
            className="w-full px-3 py-2 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:border-primary transition-premium cursor-pointer"
          >
            <option value="original">Original Format</option>
            <option value="jpg">JPEG</option>
            <option value="png">PNG</option>
            <option value="webp">WebP</option>
          </select>
        </div>

        {/* Metadata Switch (Privacy Mode) */}
        <label className="flex items-start gap-2.5 cursor-pointer select-none p-3 bg-surface border border-border/80 rounded-xl hover:border-primary/20 transition-premium">
          <input
            type="checkbox"
            checked={settings.removeMetadata}
            onChange={(e) => updateSettings({ removeMetadata: e.target.checked })}
            className="w-4 h-4 rounded text-primary focus:ring-0 accent-primary cursor-pointer border-border mt-0.5"
          />
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-primary flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-success" />
              Remove metadata (EXIF)
            </span>
            <p className="text-[10px] text-secondary leading-normal">
              Strips location, camera model, and dates from image tags for maximum privacy.
            </p>
          </div>
        </label>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className={`w-full py-3.5 text-sm font-semibold rounded-20 transition-premium shadow-soft ${
          isLoading
            ? 'bg-primary/60 text-white cursor-not-allowed opacity-80 scale-100 pointer-events-none'
            : 'bg-primary text-white hover:bg-primary-hover hover:scale-[1.01] active:scale-[0.99]'
        }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-white" />
          </span>
        ) : (
          'Compress Image'
        )}
      </button>
    </form>
  )
}
