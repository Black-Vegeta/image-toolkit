import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, FileImage } from 'lucide-react'
import { useCompressStore } from '../../store/compressStore'

export default function Dropzone() {
  const setOriginalFile = useCompressStore((state) => state.setOriginalFile)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      setOriginalFile(acceptedFiles[0])
    }
  }, [setOriginalFile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png'],
      'image/webp': ['.webp']
    },
    multiple: false
  })

  return (
    <div
      {...getRootProps()}
      className={`relative w-full aspect-[16/9] md:aspect-[21/9] flex flex-col items-center justify-center border-2 border-dashed rounded-20 transition-premium cursor-pointer ${
        isDragActive
          ? 'border-primary bg-surface scale-[0.99] shadow-soft'
          : 'border-border bg-white hover:border-primary/40 hover:bg-surface'
      }`}
    >
      <input { ...getInputProps() } />
      
      <div className="flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className={`p-4 rounded-full bg-surface border border-border transition-premium ${isDragActive ? 'scale-110 border-primary' : ''}`}>
          {isDragActive ? (
            <FileImage className="w-8 h-8 text-primary animate-pulse" />
          ) : (
            <UploadCloud className="w-8 h-8 text-secondary" />
          )}
        </div>
        
        <div className="space-y-1">
          <p className="font-semibold text-primary text-base md:text-lg">
            Drag & drop your image here
          </p>
          <p className="text-sm text-secondary">
            Supports JPEG, PNG, and WebP (up to 20MB)
          </p>
        </div>
        
        <button
          type="button"
          className="px-4 py-2 text-xs font-semibold text-primary bg-surface border border-border rounded-full hover:bg-primary hover:text-white hover:border-primary transition-premium shadow-sm"
        >
          Select File
        </button>
      </div>
    </div>
  )
}
