export type BlockType = 
  | 'header1' 
  | 'header2' 
  | 'header3' 
  | 'normal' 
  | 'math' 
  | 'image' 
  | 'code'

export interface TextFormat {
  start: number
  end: number
  type: 'bold' | 'italic' | 'underline'
}

export interface FormattedText {
  text: string
  formats: TextFormat[]
}

export interface CodeBlockMetadata {
  language: string
  fileName?: string
}

export interface Block {
  id: string
  type: BlockType
  content: string
  formattedContent?: FormattedText
  metadata?: Record<string, any> | CodeBlockMetadata
}

export interface SlashMenuItem {
  type: BlockType
  label: string
  icon: string
  description: string
}

export interface MathModalProps {
  isOpen: boolean
  onClose: () => void
  onInsert: (content: string) => void
  initialValue?: string
}

export interface ImageUploadProps {
  isOpen: boolean
  onUpload: (file: File | string) => void
  onClose: () => void
}

export interface BlockProps {
  block: Block
  isFocused: boolean
  onUpdate: (id: string, content: string, formattedContent?: FormattedText, metadata?: Record<string, any> | CodeBlockMetadata) => void
  onDelete: (id: string) => void
  onFocus: (id: string) => void
  onBlur: () => void
  onTypeChange: (id: string, type: BlockType) => void
}

export interface SlashMenuProps {
  isVisible: boolean
  position: { x: number; y: number }
  onSelect: (type: BlockType) => void
  onClose: () => void
} 

export interface TextFormattingToolbarProps {
  isVisible: boolean
  position: { x: number; y: number }
  onFormat: (format: 'bold' | 'italic' | 'underline') => void
  onClose: () => void
}

// Drag and Drop types
export interface DragState {
  isDragging: boolean
  draggedBlockId: string | null
  draggedBlockIndex: number | null
}

export interface DropZoneProps {
  index: number
  onDrop: (draggedIndex: number, dropIndex: number) => void
  isVisible: boolean
} 