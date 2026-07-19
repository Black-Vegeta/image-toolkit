import { Shield, Sparkles, AlertCircle } from 'lucide-react'
import { useCompressStore } from './store/compressStore'
import Dropzone from './components/upload/Dropzone'
import ImagePreview from './components/preview/ImagePreview'
import Metrics from './components/statistics/Metrics'
import CompressControlPanel from './features/compress/components/CompressControlPanel'

export default function App() {
  const { originalFile, error } = useCompressStore()

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      {/* Premium Header */}
      <header className="border-b border-border bg-white/70 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shadow-soft">
              <span className="font-bold text-lg select-none">🖼️</span>
            </div>
            <div>
              <h1 className="font-bold text-lg text-primary leading-tight">
                Image Toolkit
              </h1>
              <p className="text-[10px] font-semibold text-secondary flex items-center gap-1 uppercase tracking-wider">
                <Shield className="w-3 h-3 text-success" />
                Local & Privacy-Focused
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold text-secondary border border-border px-2.5 py-1 rounded-full bg-surface select-none">
              Module: Compression
            </span>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 md:py-12 flex flex-col justify-center">
        {error && (
          <div className="mb-6 p-4 bg-error/5 border border-error/20 text-error rounded-20 flex items-start gap-3 shadow-sm animate-shake">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-bold">Optimization Error</p>
              <p className="text-xs leading-normal opacity-90">{error}</p>
            </div>
          </div>
        )}

        {!originalFile ? (
          /* Landing Screen (No file uploaded) */
          <div className="space-y-8 md:space-y-12 max-w-3xl mx-auto w-full text-center py-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface border border-border rounded-full text-xs font-semibold text-secondary shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span>Next-Gen Image Processing</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-primary tracking-tight leading-none">
                Compress images without losing quality.
              </h2>
              <p className="text-sm md:text-base text-secondary max-w-xl mx-auto leading-relaxed">
                A premium, open-source compression toolkit designed to optimize files to your exact target size. Zero ads, zero accounts, and absolute privacy.
              </p>
            </div>

            <div className="w-full">
              <Dropzone />
            </div>

            {/* Core Features Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 text-left">
              <div className="space-y-2 border border-border/80 p-5 rounded-20 bg-surface">
                <p className="font-semibold text-sm text-primary">🔒 Local Processing</p>
                <p className="text-xs text-secondary leading-normal">
                  Images are processed locally on your backend. No tracking, cloud storage, or external API uploads.
                </p>
              </div>
              <div className="space-y-2 border border-border/80 p-5 rounded-20 bg-surface">
                <p className="font-semibold text-sm text-primary">🎯 Target Size Match</p>
                <p className="text-xs text-secondary leading-normal">
                  Specify exactly what size you need (e.g., 50 KB for government forms) and let our binary search engine do the work.
                </p>
              </div>
              <div className="space-y-2 border border-border/80 p-5 rounded-20 bg-surface">
                <p className="font-semibold text-sm text-primary">⚙️ Complete Control</p>
                <p className="text-xs text-secondary leading-normal">
                  Customize image dimensions, strip metadata tags, and convert formats (PNG, JPG, WebP) effortlessly.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Editor Workspace (File uploaded) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Preview and Stats */}
            <div className="lg:col-span-7 space-y-6">
              <ImagePreview />
              <Metrics />
            </div>

            {/* Right Column: Settings Panel */}
            <div className="lg:col-span-5">
              <CompressControlPanel />
            </div>
          </div>
        )}
      </main>

      {/* Premium Footer */}
      <footer className="border-t border-border bg-surface py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="text-xs text-secondary">
            &copy; 2026 Image Toolkit. Built with React, TypeScript, and FastAPI.
          </p>
          <div className="flex items-center gap-1.5 text-xs text-secondary">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            <span>Images are processed on your local machine. No data is stored.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
