import React, { useState, useRef } from 'react'
import { ImageUploadProps } from '@/types'
import { Upload, X, Link } from 'lucide-react'

const ImageUpload: React.FC<ImageUploadProps> = ({
  isOpen,
  onUpload,
  onClose
}) => {
  const [url, setUrl] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleFile = (file: File) => {
    if (file.type.startsWith('image/')) {
      onUpload(file)
    } else {
      alert('Please select an image file')
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleUrlSubmit = () => {
    if (url.trim()) {
      onUpload(url.trim())
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items
    for (let item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile()
        if (file) {
          handleFile(file)
        }
      }
    }
  }

  if (!isOpen) return null

  return (
    <div className="math-modal" onClick={onClose}>
      <div 
        className="math-modal-content"
        onClick={(e) => e.stopPropagation()}
        onPaste={handlePaste}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Upload Image</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="space-y-4">
          {/* Drag & Drop Area */}
          <div
            className={`image-upload-area ${
              dragActive ? 'border-blue-400 bg-blue-50' : ''
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={48} className="mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium mb-2">Upload Image</p>
            <p className="text-gray-500 mb-4">
              Drag and drop an image here, or click to browse
            </p>
            <p className="text-sm text-gray-400">
              You can also paste an image from clipboard (Ctrl+V)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInput}
              className="hidden"
            />
          </div>
          
          {/* URL Input */}
          <div className="border-t pt-4">
            <label className="block text-sm font-medium mb-2">
              Or enter image URL:
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleUrlSubmit()
                  }
                }}
              />
              <button
                onClick={handleUrlSubmit}
                disabled={!url.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Link size={16} />
                Load
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ImageUpload 