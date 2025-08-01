import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Block, BlockType, BlockProps, FormattedText, TextFormat, CodeBlockMetadata } from '@/types'
import { BLOCK_TYPE_STYLES } from '@/constants'
import { Trash2, Move, GripVertical } from 'lucide-react'
import InlineMathRenderer from './InlineMathRenderer'
import 'katex/dist/katex.min.css'
import { BlockMath } from 'react-katex'
import ImageResizer from './ImageResizer'
import TextFormattingToolbar from './TextFormattingToolbar'
import CodeBlock from './CodeBlock'
import LanguageSelector from './LanguageSelector'
import { 
  applyTextFormat, 
  removeTextFormat, 
  getFormatsAtPosition, 
  createFormattedText,
  validateLaTeX
} from '@/utils'

interface ExtendedBlockProps extends BlockProps {
  onKeyDown: (e: React.KeyboardEvent) => void
  onClick: () => void
  onNavigateBlock?: (direction: 'up' | 'down') => void
  slashMenuVisible?: boolean
  onDragStart?: (blockId: string, index: number) => void
  onDragEnd?: () => void
  blockIndex: number
  isDragging?: boolean
}

const BlockComponent: React.FC<ExtendedBlockProps> = ({
  block,
  isFocused,
  onUpdate,
  onDelete,
  onFocus,
  onBlur,
  onTypeChange,
  onKeyDown,
  onClick,
  onNavigateBlock,
  slashMenuVisible = false,
  onDragStart,
  onDragEnd,
  blockIndex,
  isDragging = false
}) => {
  const [showDeleteButton, setShowDeleteButton] = useState(false)
  const [showResizeButton, setShowResizeButton] = useState(false)
  const [imageResizerOpen, setImageResizerOpen] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [localContent, setLocalContent] = useState(block.content)
  
  // Text formatting state
  const [textSelection, setTextSelection] = useState<{ start: number; end: number } | null>(null)
  const [formattingToolbarVisible, setFormattingToolbarVisible] = useState(false)
  const [formattingToolbarPosition, setFormattingToolbarPosition] = useState({ x: 0, y: 0 })
  const [localFormattedContent, setLocalFormattedContent] = useState<FormattedText>(
    block.formattedContent || createFormattedText(block.content)
  )
  
  // Code block language selection state
  const [languageSelectorOpen, setLanguageSelectorOpen] = useState(false)
  const [currentLanguage, setCurrentLanguage] = useState<string>(
    (block.metadata as CodeBlockMetadata)?.language || 'javascript'
  )

  const autoResizeTextarea = useCallback((textarea: HTMLTextAreaElement) => {
    // Reset chiều cao về mặc định để tính toán chính xác
    textarea.style.height = 'auto'
    
    // Tính toán chiều cao cần thiết dựa trên nội dung
    const scrollHeight = textarea.scrollHeight
    const minHeight = 24 // 1.5em = 24px
    const newHeight = Math.max(scrollHeight, minHeight)
    
    textarea.style.height = `${newHeight}px`
    
    // Đảm bảo textarea có thể cuộn nếu cần
    if (scrollHeight > newHeight) {
      textarea.style.overflowY = 'auto'
    } else {
      textarea.style.overflowY = 'hidden'
    }
  }, [])

  // Sync local content with block content
  useEffect(() => {
    // Sync formatted content with block content
    // If content is empty, always use block.content regardless of formattedContent
    if (block.content === '' || !block.formattedContent) {
      setLocalFormattedContent(createFormattedText(block.content))
      setLocalContent(block.content)
    } else {
      setLocalFormattedContent(block.formattedContent)
      // Convert formatted content to markdown for display in textarea
      const markdownString = renderFormattedTextToMarkdownString(block.formattedContent)
      setLocalContent(markdownString)
    }
    
    // Tự động điều chỉnh chiều cao khi nội dung thay đổi
    if (isFocused && textareaRef.current) {
      autoResizeTextarea(textareaRef.current)
    }
  }, [block.content, block.formattedContent, isFocused, autoResizeTextarea])

  useEffect(() => {
    if (isFocused) {
      if (textareaRef.current) {
        textareaRef.current.focus()
        // Đặt cursor ở cuối text
        const length = localFormattedContent.text.length
        textareaRef.current.setSelectionRange(length, length)
        
        // Tự động điều chỉnh chiều cao khi focus
        autoResizeTextarea(textareaRef.current)
      } else if (block.type === 'image' || block.type === 'math') {
        // Focus vào div container cho image/math blocks
        const container = document.querySelector(`[data-block-id="${block.id}"]`)
        if (container) {
          (container as HTMLElement).focus()
        }
      }
    }
  }, [isFocused, autoResizeTextarea, block.id, block.type])

  // Function để parse markdown string thành formatted text
  const parseMarkdownToFormattedText = (markdownString: string): FormattedText => {
    const formats: TextFormat[] = []
    let plainText = ''
    let currentIndex = 0
    
    // Parse markdown patterns
    const patterns = [
      { regex: /\*\*(.*?)\*\*/g, type: 'bold' as const },
      { regex: /\*(.*?)\*/g, type: 'italic' as const },
      { regex: /__(.*?)__/g, type: 'underline' as const }
    ]
    
    // Start with the original markdown string
    let remainingText = markdownString
    
    // Process each pattern
    patterns.forEach(pattern => {
      const matches = [...remainingText.matchAll(pattern.regex)]
      
      matches.forEach(match => {
        const fullMatch = match[0]
        const innerText = match[1]
        const startIndex = match.index!
        
        // Add text before this match
        if (startIndex > 0) {
          plainText += remainingText.slice(0, startIndex)
          currentIndex += startIndex
        }
        
        // Add the formatted text
        const formatStart = currentIndex
        plainText += innerText
        const formatEnd = currentIndex + innerText.length
        
        // Add format
        formats.push({
          start: formatStart,
          end: formatEnd,
          type: pattern.type
        })
        
        currentIndex = formatEnd
        
        // Remove this match from remaining text
        remainingText = remainingText.slice(startIndex + fullMatch.length)
      })
    })
    
    // Add any remaining text
    plainText += remainingText
    
    return {
      text: plainText,
      formats
    }
  }

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const content = e.target.value
    
    // Update local content
    setLocalContent(content)
    
    // Parse markdown to formatted text
    const formattedText = parseMarkdownToFormattedText(content)
    setLocalFormattedContent(formattedText)
    
    // Update block with plain text and formatted content
    onUpdate(block.id, formattedText.text, formattedText)
    
    // Tự động điều chỉnh chiều cao của textarea
    autoResizeTextarea(e.target)
  }

  const handleTextSelection = useCallback(() => {
    if (!textareaRef.current) return
    
    const textarea = textareaRef.current
    const { selectionStart, selectionEnd } = textarea
    
    if (selectionStart !== selectionEnd) {
      // Text is selected
      setTextSelection({ start: selectionStart, end: selectionEnd })
      
      // Calculate toolbar position
      const rect = textarea.getBoundingClientRect()
      const selectionCoords = getSelectionCoordinates(textarea, selectionStart, selectionEnd)
      
      setFormattingToolbarPosition({
        x: rect.left + selectionCoords.x,
        y: rect.top + selectionCoords.y
      })
      setFormattingToolbarVisible(true)
    } else {
      setTextSelection(null)
      setFormattingToolbarVisible(false)
    }
  }, [])

  const getSelectionCoordinates = (textarea: HTMLTextAreaElement, start: number, end: number) => {
    // Create a temporary element to measure text dimensions
    const temp = document.createElement('div')
    temp.style.position = 'absolute'
    temp.style.visibility = 'hidden'
    temp.style.whiteSpace = 'pre-wrap'
    temp.style.wordWrap = 'break-word'
    temp.style.font = window.getComputedStyle(textarea).font
    temp.style.width = textarea.offsetWidth + 'px'
    temp.style.padding = window.getComputedStyle(textarea).padding
    temp.style.border = window.getComputedStyle(textarea).border
    
    // Get text before selection
    const textBefore = textarea.value.substring(0, start)
    temp.textContent = textBefore
    
    document.body.appendChild(temp)
    
    // Calculate position
    const lines = textBefore.split('\n')
    const lastLine = lines[lines.length - 1]
    const lineHeight = temp.offsetHeight / Math.max(1, lines.length)
    
    document.body.removeChild(temp)
    
    return {
      x: (lastLine.length * 8) % textarea.offsetWidth, // Approximate character width
      y: (lines.length - 1) * lineHeight
    }
  }

  // Function để render formatted text thành markdown string
  const renderFormattedTextToMarkdownString = (formattedText: FormattedText): string => {
    if (!formattedText.formats.length) {
      return formattedText.text
    }
    
    // Create a map of character positions to their formats
    const charFormats = new Map<number, Set<'bold' | 'italic' | 'underline'>>()
    
    // Initialize all characters with empty format sets
    for (let i = 0; i < formattedText.text.length; i++) {
      charFormats.set(i, new Set())
    }
    
    // Apply formats to character positions
    formattedText.formats.forEach(format => {
      for (let i = format.start; i < format.end; i++) {
        const existingFormats = charFormats.get(i) || new Set()
        existingFormats.add(format.type)
        charFormats.set(i, existingFormats)
      }
    })
    
    // Build segments by grouping consecutive characters with the same formats
    const segments: string[] = []
    let currentSegment = ''
    let currentFormats = new Set<'bold' | 'italic' | 'underline'>()
    
    for (let i = 0; i < formattedText.text.length; i++) {
      const char = formattedText.text[i]
      const formats = charFormats.get(i) || new Set()
      
      // Check if formats changed
      const formatsChanged = 
        formats.size !== currentFormats.size ||
        !Array.from(formats).every(f => currentFormats.has(f))
      
      if (formatsChanged && currentSegment !== '') {
        // Add current segment with its formats
        let formattedSegment = currentSegment
        
        // Apply formats in order: bold, italic, underline
        const formatOrder = ['bold', 'italic', 'underline'] as const
        formatOrder.forEach(formatType => {
          if (currentFormats.has(formatType)) {
            if (formatType === 'bold') {
              formattedSegment = `**${formattedSegment}**`
            } else if (formatType === 'italic') {
              formattedSegment = `*${formattedSegment}*`
            } else if (formatType === 'underline') {
              formattedSegment = `__${formattedSegment}__`
            }
          }
        })
        
        segments.push(formattedSegment)
        currentSegment = ''
      }
      
      // Start new segment or continue current
      if (currentSegment === '') {
        currentFormats = new Set(formats)
      }
      
      currentSegment += char
    }
    
    // Add the last segment
    if (currentSegment !== '') {
      let formattedSegment = currentSegment
      
      const formatOrder = ['bold', 'italic', 'underline'] as const
      formatOrder.forEach(formatType => {
        if (currentFormats.has(formatType)) {
          if (formatType === 'bold') {
            formattedSegment = `**${formattedSegment}**`
          } else if (formatType === 'italic') {
            formattedSegment = `*${formattedSegment}*`
          } else if (formatType === 'underline') {
            formattedSegment = `__${formattedSegment}__`
          }
        }
      })
      
      segments.push(formattedSegment)
    }
    
    return segments.join('')
  }

  const handleFormatText = useCallback((formatType: 'bold' | 'italic' | 'underline') => {
    if (!textSelection || !textareaRef.current) return
    
    const { start, end } = textSelection
    
    // Check if format already exists for this exact selection
    const existingFormat = localFormattedContent.formats.find(
      format => format.start === start && format.end === end && format.type === formatType
    )
    
    let newFormattedContent: FormattedText
    
    if (existingFormat) {
      // Remove existing format
      newFormattedContent = removeTextFormat(localFormattedContent, start, end, formatType)
    } else {
      // Apply new format
      newFormattedContent = applyTextFormat(localFormattedContent, start, end, formatType)
    }
    
    setLocalFormattedContent(newFormattedContent)
    
    // Convert formatted content to markdown string for display in textarea
    const markdownString = renderFormattedTextToMarkdownString(newFormattedContent)
    setLocalContent(markdownString)
    
    // Update block with formatted content
    onUpdate(block.id, newFormattedContent.text, newFormattedContent)
    
    // Clear selection
    setTextSelection(null)
    setFormattingToolbarVisible(false)
    
    // Refocus textarea
    if (textareaRef.current) {
      textareaRef.current.focus()
      textareaRef.current.setSelectionRange(start, end)
    }
  }, [textSelection, localFormattedContent, onUpdate, block.id])

  const handleFocus = () => {
    onFocus(block.id)
    setShowDeleteButton(true)
  }

  const handleBlur = () => {
    // Delay blur để tránh mất focus quá nhanh
    setTimeout(() => {
      onBlur()
      setShowDeleteButton(false)
    }, 100)
  }

  const handleMouseEnter = () => {
    setShowDeleteButton(true)
    if (block.type === 'image') {
      setShowResizeButton(true)
    }
  }

  const handleMouseLeave = () => {
    if (!isFocused) {
      setShowDeleteButton(false)
      setShowResizeButton(false)
    }
  }

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', blockIndex.toString())
    e.dataTransfer.effectAllowed = 'move'
    e.currentTarget.classList.add('dragging')
    onDragStart?.(block.id, blockIndex)
  }

  const handleDragEnd = (e: React.DragEvent) => {
    e.currentTarget.classList.remove('dragging')
    onDragEnd?.()
  }

  const handleDelete = () => {
    onDelete(block.id)
  }

  const handleResizeImage = (newUrl: string, width: number, height: number) => {
    onUpdate(block.id, newUrl)
    setImageResizerOpen(false)
  }

  const handleLanguageChange = (language: string) => {
    setCurrentLanguage(language)
    // Update block metadata with new language
    const updatedMetadata: CodeBlockMetadata = {
      language,
      fileName: (block.metadata as CodeBlockMetadata)?.fileName
    }
    onUpdate(block.id, block.content, block.formattedContent, updatedMetadata)
  }

  const handleCodeContentChange = (content: string) => {
    onUpdate(block.id, content, block.formattedContent, block.metadata)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Handle text formatting keyboard shortcuts
    if (e.ctrlKey || e.metaKey) {
      if (textSelection && textareaRef.current) {
        switch (e.key.toLowerCase()) {
          case 'b':
            e.preventDefault()
            handleFormatText('bold')
            return
          case 'i':
            e.preventDefault()
            handleFormatText('italic')
            return
          case 'u':
            e.preventDefault()
            handleFormatText('underline')
            return
        }
      }
    }
    
    // Xử lý điều hướng giữa các block chỉ khi không có slash menu
    if (isFocused && !slashMenuVisible) {
      // Nếu có textarea, kiểm tra vị trí cursor
      if (textareaRef.current) {
        const textarea = textareaRef.current
        const { selectionStart, selectionEnd, value } = textarea
        
        switch (e.key) {
          case 'ArrowUp':
            // Nếu cursor ở đầu dòng đầu tiên, chuyển lên block trước
            if (selectionStart === 0 && selectionEnd === 0) {
              e.preventDefault()
              onNavigateBlock?.('up')
              return
            }
            break
            
          case 'ArrowDown':
            // Nếu cursor ở cuối dòng cuối cùng, chuyển xuống block tiếp theo
            if (selectionStart === value.length && selectionEnd === value.length) {
              e.preventDefault()
              onNavigateBlock?.('down')
              return
            }
            break
        }
      } else {
        // Nếu không có textarea (như image, math block), luôn cho phép điều hướng
        switch (e.key) {
          case 'ArrowUp':
            e.preventDefault()
            onNavigateBlock?.('up')
            return
            
          case 'ArrowDown':
            e.preventDefault()
            onNavigateBlock?.('down')
            return
        }
      }
    }
    
    onKeyDown(e)
  }

  const handleViewModeClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Nếu là math block, mở modal thay vì chuyển sang edit mode
    if (block.type === 'math') {
      // Trigger modal open thông qua parent component
      onTypeChange(block.id, 'math') // Điều này sẽ trigger modal trong BlockEditor
    } else {
      onClick()
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    onClick()
  }

  const renderTextWithLineBreaks = (text: string) => {
    if (!text) return null
    
    // Tách text theo ký tự xuống dòng và render từng phần
    const lines = text.split('\n')
    return (
      <div style={{ lineHeight: '1.5em' }}>
        {lines.map((line, index) => {
          // Kiểm tra xem dòng có bắt đầu bằng - hoặc + không
          const trimmedLine = line.trim()
          const isBulletPoint = trimmedLine.startsWith('-') || trimmedLine.startsWith('+')
          
          return (
            <div key={index} style={{ 
              paddingLeft: isBulletPoint ? '20px' : '0',
              textIndent: isBulletPoint ? '-20px' : '0',
              marginBottom: index < lines.length - 1 ? '0.5em' : '0'
            }}>
              <InlineMathRenderer text={line} />
            </div>
          )
        })}
      </div>
    )
  }

  const renderFormattedTextAsReact = (formattedText: FormattedText) => {
    if (!formattedText.formats.length) {
      return renderTextWithLineBreaks(formattedText.text)
    }
    
    // Create a map of character positions to their formats
    const charFormats = new Map<number, Set<'bold' | 'italic' | 'underline'>>()
    
    // Initialize all characters with empty format sets
    for (let i = 0; i < formattedText.text.length; i++) {
      charFormats.set(i, new Set())
    }
    
    // Apply formats to character positions
    formattedText.formats.forEach(format => {
      for (let i = format.start; i < format.end; i++) {
        const existingFormats = charFormats.get(i) || new Set()
        existingFormats.add(format.type)
        charFormats.set(i, existingFormats)
      }
    })
    
    // Build segments by grouping consecutive characters with the same formats
    const segments: React.ReactNode[] = []
    let currentSegment = ''
    let currentFormats = new Set<'bold' | 'italic' | 'underline'>()
    
    for (let i = 0; i < formattedText.text.length; i++) {
      const char = formattedText.text[i]
      const formats = charFormats.get(i) || new Set()
      
      // Check if formats changed
      const formatsChanged = 
        formats.size !== currentFormats.size ||
        !Array.from(formats).every(f => currentFormats.has(f))
      
      if (formatsChanged && currentSegment !== '') {
        // Add current segment with its formats
        let formattedSegment: React.ReactNode = currentSegment
        
        // Apply formats in order: bold, italic, underline
        const formatOrder = ['bold', 'italic', 'underline'] as const
        formatOrder.forEach(formatType => {
          if (currentFormats.has(formatType)) {
            if (formatType === 'bold') {
              formattedSegment = <strong key={`segment-${segments.length}-${formatType}`}>{formattedSegment}</strong>
            } else if (formatType === 'italic') {
              formattedSegment = <em key={`segment-${segments.length}-${formatType}`}>{formattedSegment}</em>
            } else if (formatType === 'underline') {
              formattedSegment = <u key={`segment-${segments.length}-${formatType}`}>{formattedSegment}</u>
            }
          }
        })
        
        segments.push(formattedSegment)
        currentSegment = ''
      }
      
      // Start new segment or continue current
      if (currentSegment === '') {
        currentFormats = new Set(formats)
      }
      
      currentSegment += char
    }
    
    // Add the last segment
    if (currentSegment !== '') {
      let formattedSegment: React.ReactNode = currentSegment
      
      const formatOrder = ['bold', 'italic', 'underline'] as const
      formatOrder.forEach(formatType => {
        if (currentFormats.has(formatType)) {
          if (formatType === 'bold') {
            formattedSegment = <strong key={`segment-${segments.length}-${formatType}`}>{formattedSegment}</strong>
          } else if (formatType === 'italic') {
            formattedSegment = <em key={`segment-${segments.length}-${formatType}`}>{formattedSegment}</em>
          } else if (formatType === 'underline') {
            formattedSegment = <u key={`segment-${segments.length}-${formatType}`}>{formattedSegment}</u>
          }
        }
      })
      
      segments.push(formattedSegment)
    }
    
    return <>{segments}</>
  }

  const renderContent = () => {
    const styleClass = BLOCK_TYPE_STYLES[block.type]
    
    switch (block.type) {
      case 'header1':
      case 'header2':
      case 'header3':
      case 'normal':
        if (isFocused) {
          // Edit mode - show textarea
          return (
            <div data-block-id={block.id}>
              <textarea
                ref={textareaRef}
                className={`block-content resize-none border-none outline-none bg-transparent ${styleClass}`}
                value={localContent}
                onChange={handleContentChange}
                onKeyDown={handleKeyDown}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onSelect={handleTextSelection}
                onMouseUp={handleTextSelection}
                placeholder="Bắt đầu nhập..."
                style={{
                  minHeight: '24px',
                  lineHeight: '1.5em',
                  overflow: 'hidden',
                  whiteSpace: 'pre-wrap',
                  wordWrap: 'break-word'
                }}
              />
            </div>
          )
        } else {
          // View mode - show with inline math rendering and formatting
          return (
            <div
              className={`block-content ${styleClass}`}
              data-block-id={block.id}
              onClick={handleViewModeClick}
              onMouseDown={handleMouseDown}
            >
              {localFormattedContent.text ? (
                <div style={{ lineHeight: '1.5em' }}>
                  {localFormattedContent.formats.length > 0 ? (
                    renderFormattedTextAsReact(localFormattedContent)
                  ) : (
                    renderTextWithLineBreaks(localFormattedContent.text)
                  )}
                </div>
              ) : (
                <span className="text-gray-400">Bắt đầu nhập...</span>
              )}
            </div>
          )
        }
      
             case 'math':
         // Math block chỉ có view mode, edit thông qua modal
         return (
           <div className="math-block">
             <div 
               className="bg-gray-100 p-3 rounded flex justify-center cursor-pointer hover:bg-gray-200 transition-colors"
               data-block-id={block.id}
               onKeyDown={handleKeyDown}
               onFocus={handleFocus}
               onBlur={handleBlur}
               tabIndex={0}
               onClick={handleViewModeClick}
               onMouseDown={handleMouseDown}
             >
               {(() => {
                 // First validate the LaTeX
                 const validation = validateLaTeX(block.content)
                 if (!validation.isValid) {
                   return (
                     <div className="text-red-600 text-sm p-2 bg-red-50 rounded max-w-full">
                       <div className="font-semibold mb-1">LaTeX Error:</div>
                       <div className="text-xs break-words">{validation.error}</div>
                       <div className="mt-2 text-xs text-gray-600">
                         Click to edit and fix the equation
                       </div>
                     </div>
                   )
                 }

                 try {
                   return <BlockMath math={block.content} />
                 } catch (error) {
                   const errorMessage = error instanceof Error ? error.message : 'Invalid LaTeX syntax'
                   return (
                     <div className="text-red-600 text-sm p-2 bg-red-50 rounded max-w-full">
                       <div className="font-semibold mb-1">LaTeX Error:</div>
                       <div className="text-xs break-words">{errorMessage}</div>
                       <div className="mt-2 text-xs text-gray-600">
                         Click to edit and fix the equation
                       </div>
                     </div>
                   )
                 }
               })()}
             </div>
           </div>
         )
      
                   case 'image':
        return (
          <div 
            className="image-block relative flex justify-center"
            data-block-id={block.id}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            tabIndex={0}
            onClick={handleViewModeClick}
            onMouseDown={handleMouseDown}
          >
            <img 
              src={block.content} 
              alt="Uploaded image"
              className="max-w-full h-auto rounded mx-auto"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
            {showResizeButton && (
              <button
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setImageResizerOpen(true)
                }}
                className="absolute top-2 left-2 p-1 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded transition-colors"
                title="Resize image"
              >
                <Move size={16} />
              </button>
            )}
          </div>
        )
      
      case 'code':
        return (
          <div className="code-block-container">
            {isFocused && (
              <div className="flex items-center justify-between mb-2">
                <LanguageSelector
                  currentLanguage={currentLanguage}
                  onLanguageChange={handleLanguageChange}
                  isOpen={languageSelectorOpen}
                  onToggle={() => setLanguageSelectorOpen(!languageSelectorOpen)}
                />
              </div>
            )}
            <div
              data-block-id={block.id}
              onClick={handleViewModeClick}
              onMouseDown={handleMouseDown}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              tabIndex={0}
            >
              <CodeBlock
                content={block.content}
                language={currentLanguage}
                fileName={(block.metadata as CodeBlockMetadata)?.fileName}
                isEditing={isFocused}
                onEdit={handleCodeContentChange}
              />
            </div>
          </div>
        )
      
      default:
        return null
    }
  }

  return (
    <div
      className={`block ${isFocused ? 'block-focused' : ''} ${isDragging ? 'opacity-50' : ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      style={{
        transform: isDragging ? 'rotate(2deg)' : 'none',
        transition: 'transform 0.1s ease'
      }}
    >
      {/* Drag Handle */}
      <div
        className="absolute left-2 top-1/2 transform -translate-y-1/2 cursor-grab active:cursor-grabbing opacity-0 hover:opacity-100 transition-opacity"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <GripVertical size={16} className="text-gray-400 hover:text-gray-600" />
      </div>
      
      <div className="pl-8">
        {renderContent()}
      </div>
      
      {showDeleteButton && (
        <button
          onClick={handleDelete}
          className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
          title="Delete block"
        >
          <Trash2 size={16} />
        </button>
      )}
      
      {block.type === 'image' && (
        <ImageResizer
          isOpen={imageResizerOpen}
          onClose={() => setImageResizerOpen(false)}
          imageUrl={block.content}
          onResize={handleResizeImage}
        />
      )}
      
      <TextFormattingToolbar
        isVisible={formattingToolbarVisible}
        position={formattingToolbarPosition}
        onFormat={handleFormatText}
        onClose={() => setFormattingToolbarVisible(false)}
      />
    </div>
  )
}

export default BlockComponent 