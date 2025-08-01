import React from 'react'
import { Bold, Italic, Underline } from 'lucide-react'

export interface TextFormattingToolbarProps {
  isVisible: boolean
  position: { x: number; y: number }
  onFormat: (format: 'bold' | 'italic' | 'underline') => void
  onClose: () => void
}

const TextFormattingToolbar: React.FC<TextFormattingToolbarProps> = ({
  isVisible,
  position,
  onFormat,
  onClose
}) => {
  if (!isVisible) return null

  return (
    <div
      className="fixed z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-1 flex gap-1"
      style={{
        left: position.x,
        top: position.y - 40,
        transform: 'translateX(-50%)'
      }}
    >
      <button
        onClick={() => onFormat('bold')}
        className="p-2 hover:bg-gray-100 rounded transition-colors"
        title="Bold (Ctrl+B)"
      >
        <Bold size={16} />
      </button>
      <button
        onClick={() => onFormat('italic')}
        className="p-2 hover:bg-gray-100 rounded transition-colors"
        title="Italic (Ctrl+I)"
      >
        <Italic size={16} />
      </button>
      <button
        onClick={() => onFormat('underline')}
        className="p-2 hover:bg-gray-100 rounded transition-colors"
        title="Underline (Ctrl+U)"
      >
        <Underline size={16} />
      </button>
    </div>
  )
}

export default TextFormattingToolbar 