import React, { useState } from 'react'
import { X, Move, ZoomIn, ZoomOut } from 'lucide-react'

interface ImageResizerProps {
  isOpen: boolean
  onClose: () => void
  imageUrl: string
  onResize: (newUrl: string, width: number, height: number) => void
}

const ImageResizer: React.FC<ImageResizerProps> = ({
  isOpen,
  onClose,
  imageUrl,
  onResize
}) => {
  const [selectedSize, setSelectedSize] = useState<'small' | 'medium' | 'large' | 'original'>('medium')
  const [customWidth, setCustomWidth] = useState(400)
  const [customHeight, setCustomHeight] = useState(300)
  const [isCustom, setIsCustom] = useState(false)
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true)
  const [originalDimensions, setOriginalDimensions] = useState({ width: 0, height: 0 })

  const sizeOptions = [
    { key: 'small', label: 'Small', width: 200, height: 150 },
    { key: 'medium', label: 'Medium', width: 400, height: 300 },
    { key: 'large', label: 'Large', width: 600, height: 450 },
    { key: 'original', label: 'Original', width: 0, height: 0 }
  ]

  const handleResize = () => {
    if (selectedSize === 'original') {
      onResize(imageUrl, 0, 0)
      onClose()
      return
    }

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    img.onload = () => {
      let targetWidth, targetHeight
      
      if (isCustom) {
        targetWidth = customWidth
        targetHeight = customHeight
      } else {
        const option = sizeOptions.find(opt => opt.key === selectedSize)
        targetWidth = option!.width
        targetHeight = option!.height
      }

      // Maintain aspect ratio if custom dimensions and option is enabled
      if (isCustom && maintainAspectRatio) {
        const aspectRatio = img.width / img.height
        if (targetWidth / targetHeight > aspectRatio) {
          targetWidth = Math.round(targetHeight * aspectRatio)
        } else {
          targetHeight = Math.round(targetWidth / aspectRatio)
        }
      }

      canvas.width = targetWidth
      canvas.height = targetHeight
      
      ctx?.drawImage(img, 0, 0, targetWidth, targetHeight)
      
      const resizedUrl = canvas.toDataURL('image/jpeg', 0.8)
      onResize(resizedUrl, targetWidth, targetHeight)
      onClose()
    }
    
    img.src = imageUrl
  }

  // Load original image dimensions when modal opens
  React.useEffect(() => {
    if (isOpen && imageUrl) {
      const img = new Image()
      img.onload = () => {
        setOriginalDimensions({ width: img.width, height: img.height })
      }
      img.src = imageUrl
    }
  }, [isOpen, imageUrl])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Resize Image</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-4">
          <img 
            src={imageUrl} 
            alt="Preview" 
            className="w-full h-32 object-cover rounded border"
          />
          {originalDimensions.width > 0 && (
            <div className="mt-2 text-xs text-gray-500 text-center">
              Original: {originalDimensions.width} × {originalDimensions.height} px
            </div>
          )}
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Size Presets:</label>
          <div className="grid grid-cols-2 gap-2">
            {sizeOptions.map((option) => (
              <button
                key={option.key}
                onClick={() => {
                  setSelectedSize(option.key as any)
                  setIsCustom(false)
                }}
                className={`p-2 text-sm rounded border ${
                  selectedSize === option.key && !isCustom
                    ? 'bg-blue-500 text-white border-blue-500'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Custom Size:</label>
          <button
            onClick={() => setIsCustom(true)}
            className={`w-full p-2 text-sm rounded border ${
              isCustom
                ? 'bg-blue-500 text-white border-blue-500'
                : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
            }`}
          >
            Custom Dimensions
          </button>
          
          {isCustom && (
            <div className="mt-2 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Width (px)</label>
                  <input
                    type="number"
                    value={customWidth}
                    onChange={(e) => setCustomWidth(Number(e.target.value))}
                    className="w-full p-2 border border-gray-300 rounded text-sm"
                    min="50"
                    max="1200"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Height (px)</label>
                  <input
                    type="number"
                    value={customHeight}
                    onChange={(e) => setCustomHeight(Number(e.target.value))}
                    className="w-full p-2 border border-gray-300 rounded text-sm"
                    min="50"
                    max="1200"
                  />
                </div>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="maintainAspectRatio"
                  checked={maintainAspectRatio}
                  onChange={(e) => setMaintainAspectRatio(e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="maintainAspectRatio" className="text-sm text-gray-600">
                  Maintain aspect ratio
                </label>
              </div>
              
              {maintainAspectRatio && (
                <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                  Width and height will be adjusted to maintain the original image proportions
                </div>
              )}
              
              {isCustom && (
                <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded">
                  New size: {customWidth} × {customHeight} px
                  {maintainAspectRatio && originalDimensions.width > 0 && (
                    <span className="block mt-1 text-gray-500">
                      (Will be adjusted to maintain aspect ratio)
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleResize}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Resize
          </button>
        </div>
      </div>
    </div>
  )
}

export default ImageResizer 