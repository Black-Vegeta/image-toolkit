import { create } from 'zustand'

export interface CompressSettings {
  targetSize: number | ''
  unit: 'KB' | 'MB'
  qualityMode: 'target' | 'constant'
  quality: number
  width: number | ''
  height: number | ''
  keepAspectRatio: boolean
  removeMetadata: boolean
  outputFormat: 'original' | 'jpg' | 'png' | 'webp'
}

interface CompressState {
  // Original Image
  originalFile: File | null
  originalPreview: string | null
  originalSize: number | null
  originalWidth: number | null
  originalHeight: number | null
  
  // Processed Image
  compressedBlob: Blob | null
  compressedPreview: string | null
  compressedSize: number | null
  compressionRatio: string | null

  // UI State
  isLoading: boolean
  error: string | null
  
  // Settings
  settings: CompressSettings
  
  // Actions
  setOriginalFile: (file: File) => void
  setCompressedResult: (blob: Blob, size: number, ratio: string) => void
  updateSettings: (settings: Partial<CompressSettings>) => void
  setIsLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const defaultSettings: CompressSettings = {
  targetSize: 100,
  unit: 'KB',
  qualityMode: 'target',
  quality: 75,
  width: '',
  height: '',
  keepAspectRatio: true,
  removeMetadata: true,
  outputFormat: 'original'
}

export const useCompressStore = create<CompressState>((set, get) => ({
  originalFile: null,
  originalPreview: null,
  originalSize: null,
  originalWidth: null,
  originalHeight: null,
  compressedBlob: null,
  compressedPreview: null,
  compressedSize: null,
  compressionRatio: null,
  isLoading: false,
  error: null,
  settings: defaultSettings,

  setOriginalFile: (file: File) => {
    // Revoke previous URL if any
    const prevPreview = get().originalPreview
    if (prevPreview) URL.revokeObjectURL(prevPreview)

    const previewUrl = URL.createObjectURL(file)
    
    // Load image to read original dimensions
    const img = new Image()
    img.onload = () => {
      set({
        originalWidth: img.naturalWidth,
        originalHeight: img.naturalHeight,
        // Pre-populate settings dimensions
        settings: {
          ...get().settings,
          width: img.naturalWidth,
          height: img.naturalHeight
        }
      })
    }
    img.src = previewUrl

    set({
      originalFile: file,
      originalPreview: previewUrl,
      originalSize: file.size,
      compressedBlob: null,
      compressedPreview: null,
      compressedSize: null,
      compressionRatio: null,
      error: null
    })
  },

  setCompressedResult: (blob: Blob, size: number, ratio: string) => {
    const prevCompressed = get().compressedPreview
    if (prevCompressed) URL.revokeObjectURL(prevCompressed)

    set({
      compressedBlob: blob,
      compressedPreview: URL.createObjectURL(blob),
      compressedSize: size,
      compressionRatio: ratio,
      isLoading: false
    })
  },

  updateSettings: (newSettings) => {
    set((state) => ({
      settings: { ...state.settings, ...newSettings }
    }))
  },

  setIsLoading: (loading: boolean) => set({ isLoading: loading }),
  setError: (err: string | null) => set({ error: err, isLoading: false }),

  reset: () => {
    const { originalPreview, compressedPreview } = get()
    if (originalPreview) URL.revokeObjectURL(originalPreview)
    if (compressedPreview) URL.revokeObjectURL(compressedPreview)

    set({
      originalFile: null,
      originalPreview: null,
      originalSize: null,
      originalWidth: null,
      originalHeight: null,
      compressedBlob: null,
      compressedPreview: null,
      compressedSize: null,
      compressionRatio: null,
      isLoading: false,
      error: null,
      settings: {
        ...defaultSettings,
        width: '',
        height: ''
      }
    })
  }
}))
