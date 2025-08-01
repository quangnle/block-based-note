import React, { useState, useEffect, useRef } from 'react'
import { MathModalProps } from '@/types'
import { X } from 'lucide-react'
import 'katex/dist/katex.min.css'
import { BlockMath } from 'react-katex'
import { validateLaTeX } from '@/utils'

const MathModal: React.FC<MathModalProps> = ({
  isOpen,
  onClose,
  onInsert,
  initialValue = ''
}) => {
  const [inputValue, setInputValue] = useState(initialValue)
  const [preview, setPreview] = useState('')
  const [previewError, setPreviewError] = useState<string | null>(null)
  const [validationResult, setValidationResult] = useState<{ isValid: boolean; error?: string } | null>(null)
  const [isRendered, setIsRendered] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isOpen) {
      setInputValue(initialValue)
      setPreview('')
      setPreviewError(null)
      setValidationResult(null)
      setIsRendered(false)
      setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    }
  }, [isOpen, initialValue])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleInsert()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  const handleInsert = () => {
    if (inputValue.trim()) {
      onInsert(inputValue.trim())
    }
  }

  const handleRender = () => {
    if (!inputValue.trim()) {
      setPreviewError('Please enter some LaTeX content')
      return
    }

    setPreview(inputValue.trim())
    setIsRendered(true)
    setPreviewError(null)
    setValidationResult(null)

    // Validate LaTeX
    const validation = validateLaTeX(inputValue.trim())
    setValidationResult(validation)
    
    if (!validation.isValid) {
      setPreviewError(validation.error || 'Invalid LaTeX syntax')
    }
  }

  const renderPreview = () => {
    if (!isRendered) {
      return (
        <div className="text-center text-gray-400">
          Click "Render" to preview your LaTeX equation
        </div>
      )
    }

    if (!preview) {
      return (
        <div className="text-center text-gray-400">
          No content to render
        </div>
      )
    }

    // If validation failed, show error
    if (validationResult && !validationResult.isValid) {
      return (
        <div className="text-red-600 text-sm p-2 bg-red-50 rounded">
          <div className="font-semibold mb-1">LaTeX Error:</div>
          <div className="text-xs">{validationResult.error}</div>
          <div className="mt-2 text-xs text-gray-600">
            Common issues:
            <ul className="list-disc list-inside mt-1">
              <li>Missing braces: Use \hat&#123;x&#125; not \hat x</li>
              <li>Invalid commands: Check command spelling</li>
              <li>Unmatched delimiters: Ensure all &#123; &#125; are balanced</li>
            </ul>
          </div>
        </div>
      )
    }

    // If validation passed, try to render
    try {
      return (
        <div className="text-center text-gray-600">
          <BlockMath math={preview} />
        </div>
      )
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Invalid LaTeX syntax'
      return (
        <div className="text-red-600 text-sm p-2 bg-red-50 rounded">
          <div className="font-semibold mb-1">LaTeX Error:</div>
          <div className="text-xs">{errorMessage}</div>
          <div className="mt-2 text-xs text-gray-600">
            Common issues:
            <ul className="list-disc list-inside mt-1">
              <li>Missing braces: Use \hat&#123;x&#125; not \hat x</li>
              <li>Invalid commands: Check command spelling</li>
              <li>Unmatched delimiters: Ensure all &#123; &#125; are balanced</li>
            </ul>
          </div>
        </div>
      )
    }
  }

  if (!isOpen) return null

  return (
    <div className="math-modal" onClick={onClose}>
      <div 
        className="math-modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Math Equation</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-4 h-64">
          <div>
            <label className="block text-sm font-medium mb-2">
              Enter LaTeX:
            </label>
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full h-full p-3 border border-gray-300 rounded-lg resize-none font-mono text-sm"
              placeholder="Enter LaTeX equation (e.g., x^2 + y^2 = r^2)"
            />
            <div className="mt-2">
              <button
                onClick={handleRender}
                className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
              >
                Render Preview
              </button>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">
              Preview:
            </label>
            <div className="w-full h-full p-3 border border-gray-300 rounded-lg bg-gray-50 overflow-auto">
              {renderPreview()}
            </div>
          </div>
        </div>
        
        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            disabled={!inputValue.trim() || !!previewError}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Insert
          </button>
        </div>
      </div>
    </div>
  )
}

export default MathModal 