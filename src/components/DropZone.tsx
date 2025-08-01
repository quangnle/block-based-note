import React from 'react'
import { DropZoneProps } from '@/types'

const DropZone: React.FC<DropZoneProps> = ({ index, onDrop, isVisible }) => {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    e.currentTarget.classList.add('drop-zone-active')
  }

  const handleDragLeave = (e: React.DragEvent) => {
    // Only remove the class if we're leaving the drop zone entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      e.currentTarget.classList.remove('drop-zone-active')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.currentTarget.classList.remove('drop-zone-active')
    
    const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'))
    if (!isNaN(draggedIndex) && draggedIndex !== index) {
      onDrop(draggedIndex, index)
    }
  }

  if (!isVisible) return null

  return (
    <div
      className="drop-zone h-2 bg-transparent transition-all duration-200 hover:h-4 hover:bg-blue-100"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        marginTop: '-4px',
        marginBottom: '-4px',
        zIndex: 10
      }}
    />
  )
}

export default DropZone 