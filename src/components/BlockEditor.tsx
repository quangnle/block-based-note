import React, { useState, useCallback, useRef, useEffect } from 'react'
import { Block, BlockType, FormattedText, CodeBlockMetadata, DragState } from '@/types'
import { createBlock } from '@/utils'
import BlockComponent from './BlockComponent'
import SlashMenu from './SlashMenu'
import MathModal from './MathModal'
import ImageUpload from './ImageUpload'
import DropZone from './DropZone'
import JSZip from 'jszip'

const BlockEditor: React.FC = () => {
  const [blocks, setBlocks] = useState<Block[]>([
    createBlock('normal', '') // Block đầu tiên trống
  ])
  const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null)
  const [slashMenuVisible, setSlashMenuVisible] = useState(false)
  const [slashMenuPosition, setSlashMenuPosition] = useState({ x: 0, y: 0 })
  const [slashCursorPosition, setSlashCursorPosition] = useState<number>(-1)
  const [mathModalOpen, setMathModalOpen] = useState(false)
  const [imageUploadOpen, setImageUploadOpen] = useState(false)
  const [currentBlockForModal, setCurrentBlockForModal] = useState<string | null>(null)
  
  // Drag and drop state
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedBlockId: null,
    draggedBlockIndex: null
  })

  // Auto focus vào block đầu tiên khi component mount
  useEffect(() => {
    if (blocks.length > 0 && !focusedBlockId) {
      setFocusedBlockId(blocks[0].id)
    }
  }, [blocks, focusedBlockId])

  // Function để render formatted text thành markdown
  const renderFormattedTextToMarkdown = (formattedText: FormattedText): string => {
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

  // Function để export blocks thành markdown
  const exportToMarkdown = useCallback(() => {
    let markdownContent = ''
    
    blocks.forEach((block) => {
      switch (block.type) {
        case 'header1':
          // Xử lý formatted content cho headers
          if (block.formattedContent && block.formattedContent.formats.length > 0) {
            const formattedContent = renderFormattedTextToMarkdown(block.formattedContent)
            markdownContent += `# ${formattedContent}\n\n`
          } else {
            markdownContent += `# ${block.content}\n\n`
          }
          break
        case 'header2':
          if (block.formattedContent && block.formattedContent.formats.length > 0) {
            const formattedContent = renderFormattedTextToMarkdown(block.formattedContent)
            markdownContent += `## ${formattedContent}\n\n`
          } else {
            markdownContent += `## ${block.content}\n\n`
          }
          break
        case 'header3':
          if (block.formattedContent && block.formattedContent.formats.length > 0) {
            const formattedContent = renderFormattedTextToMarkdown(block.formattedContent)
            markdownContent += `### ${formattedContent}\n\n`
          } else {
            markdownContent += `### ${block.content}\n\n`
          }
          break
        case 'normal':
          // Xử lý formatted content cho normal text
          if (block.formattedContent && block.formattedContent.formats.length > 0) {
            const formattedContent = renderFormattedTextToMarkdown(block.formattedContent)
            // Xử lý inline math trong formatted text
            const processedContent = formattedContent.replace(/\$([^$]+)\$/g, '$$$$1$')
            markdownContent += `${processedContent}\n\n`
          } else {
            // Xử lý inline math trong normal text
            const processedContent = block.content.replace(/\$([^$]+)\$/g, '$$$$1$')
            markdownContent += `${processedContent}\n\n`
          }
          break
        case 'math':
          markdownContent += `$$\n${block.content}\n$$\n\n`
          break
        case 'image':
          // Tạo tên file duy nhất cho hình ảnh
          const imageName = `image_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.png`
          markdownContent += `![${imageName}](${block.content})\n\n`
          break
        case 'code':
          // Xử lý code blocks với language
          const codeMetadata = block.metadata as CodeBlockMetadata
          const language = codeMetadata?.language || ''
          
          // Xử lý formatted content cho code blocks
          if (block.formattedContent && block.formattedContent.formats.length > 0) {
            const formattedContent = renderFormattedTextToMarkdown(block.formattedContent)
            markdownContent += `\`\`\`${language}\n${formattedContent}\n\`\`\`\n\n`
          } else {
            markdownContent += `\`\`\`${language}\n${block.content}\n\`\`\`\n\n`
          }
          break
      }
    })

    // Tạo file markdown và download
    const blob = new Blob([markdownContent], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `block-notes-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [blocks])

  // Function để export với hình ảnh được nhúng
  const exportToMarkdownWithImages = useCallback(async () => {
    let markdownContent = ''
    const imagePromises: Promise<{ name: string; dataUrl: string }>[] = []
    let imageIndex = 0

    for (const block of blocks) {
      switch (block.type) {
        case 'header1':
          // Xử lý formatted content cho headers
          if (block.formattedContent && block.formattedContent.formats.length > 0) {
            const formattedContent = renderFormattedTextToMarkdown(block.formattedContent)
            markdownContent += `# ${formattedContent}\n\n`
          } else {
            markdownContent += `# ${block.content}\n\n`
          }
          break
        case 'header2':
          if (block.formattedContent && block.formattedContent.formats.length > 0) {
            const formattedContent = renderFormattedTextToMarkdown(block.formattedContent)
            markdownContent += `## ${formattedContent}\n\n`
          } else {
            markdownContent += `## ${block.content}\n\n`
          }
          break
        case 'header3':
          if (block.formattedContent && block.formattedContent.formats.length > 0) {
            const formattedContent = renderFormattedTextToMarkdown(block.formattedContent)
            markdownContent += `### ${formattedContent}\n\n`
          } else {
            markdownContent += `### ${block.content}\n\n`
          }
          break
        case 'normal':
          // Xử lý formatted content cho normal text
          if (block.formattedContent && block.formattedContent.formats.length > 0) {
            const formattedContent = renderFormattedTextToMarkdown(block.formattedContent)
            // Xử lý inline math trong formatted text
            const processedContent = formattedContent.replace(/\$([^$]+)\$/g, '$$$$1$')
            markdownContent += `${processedContent}\n\n`
          } else {
            // Xử lý inline math trong normal text
            const processedContent = block.content.replace(/\$([^$]+)\$/g, '$$$$1$')
            markdownContent += `${processedContent}\n\n`
          }
          break
        case 'math':
          markdownContent += `$$\n${block.content}\n$$\n\n`
          break
        case 'image':
          imageIndex++
          const imageName = `image_${imageIndex}.png`
          
          // Tạo promise để convert image URL thành data URL
          const imagePromise = new Promise<{ name: string; dataUrl: string }>((resolve, reject) => {
            const img = new Image()
            img.crossOrigin = 'anonymous'
            img.onload = () => {
              const canvas = document.createElement('canvas')
              canvas.width = img.width
              canvas.height = img.height
              const ctx = canvas.getContext('2d')
              if (ctx) {
                ctx.drawImage(img, 0, 0)
                const dataUrl = canvas.toDataURL('image/png')
                resolve({ name: imageName, dataUrl })
              } else {
                reject(new Error('Failed to get canvas context'))
              }
            }
            img.onerror = () => reject(new Error('Failed to load image'))
            img.src = block.content
          })
          
          imagePromises.push(imagePromise)
          markdownContent += `![${imageName}](./images/${imageName})\n\n`
          break
        case 'code':
          // Xử lý code blocks với language
          const codeMetadata2 = block.metadata as CodeBlockMetadata
          const language2 = codeMetadata2?.language || ''
          
          // Xử lý formatted content cho code blocks
          if (block.formattedContent && block.formattedContent.formats.length > 0) {
            const formattedContent = renderFormattedTextToMarkdown(block.formattedContent)
            markdownContent += `\`\`\`${language2}\n${formattedContent}\n\`\`\`\n\n`
          } else {
            markdownContent += `\`\`\`${language2}\n${block.content}\n\`\`\`\n\n`
          }
          break
      }
    }

    try {
      // Đợi tất cả hình ảnh được convert
      const imageResults = await Promise.all(imagePromises)
      
      // Tạo folder structure cho markdown với images
      const zip = new JSZip()
      
      // Thêm file markdown
      zip.file('README.md', markdownContent)
      
      // Tạo folder images và thêm tất cả hình ảnh
      const imagesFolder = zip.folder('images')
      imageResults.forEach(({ name, dataUrl }) => {
        // Convert data URL thành binary data
        const base64Data = dataUrl.split(',')[1]
        const binaryData = atob(base64Data)
        const bytes = new Uint8Array(binaryData.length)
        for (let i = 0; i < binaryData.length; i++) {
          bytes[i] = binaryData.charCodeAt(i)
        }
        imagesFolder?.file(name, bytes)
      })
      
      // Download zip file
      const zipBlob = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(zipBlob)
      const a = document.createElement('a')
      a.href = url
      a.download = `block-notes-with-images-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.zip`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
    } catch (error) {
      console.error('Error exporting with images:', error)
      alert('Có lỗi khi export hình ảnh. Vui lòng thử lại.')
    }
  }, [blocks])

  const handleBlockUpdate = useCallback((id: string, content: string, formattedContent?: FormattedText, metadata?: Record<string, any>) => {
    setBlocks(prev => prev.map(block => 
      block.id === id ? { 
        ...block, 
        content,
        formattedContent: formattedContent !== undefined ? formattedContent : block.formattedContent,
        metadata: metadata || block.metadata
      } : block
    ))
  }, [])

  const handleBlockDelete = useCallback((id: string) => {
    // Không cho phép xóa block cuối cùng
    if (blocks.length === 1) return
    
    setBlocks(prev => prev.filter(block => block.id !== id))
    if (focusedBlockId === id) {
      setFocusedBlockId(null)
    }
  }, [blocks.length, focusedBlockId])

  const handleBlockClick = useCallback((id: string) => {
    setFocusedBlockId(id)
  }, [focusedBlockId])

  const handleBlockFocus = useCallback((id: string) => {
    setFocusedBlockId(id)
    setSlashMenuVisible(false)
  }, [])

  const handleBlockBlur = useCallback(() => {
    // Không reset focusedBlockId ngay lập tức để tránh mất focus
    // setFocusedBlockId(null)
  }, [])

  const handleBlockTypeChange = useCallback((id: string, type: BlockType) => {
    // Nếu đang thay đổi thành math type và block hiện tại đã là math, mở modal
    const currentBlock = blocks.find(b => b.id === id)
    if (type === 'math' && currentBlock?.type === 'math') {
      setCurrentBlockForModal(id)
      setMathModalOpen(true)
      return
    }
    
    setBlocks(prev => prev.map(block => 
      block.id === id ? { ...block, type } : block
    ))
    // Giữ focus đúng block sau khi đổi type
    setFocusedBlockId(id)
  }, [blocks])

  const handleKeyDown = useCallback((e: React.KeyboardEvent, blockId: string) => {
    const block = blocks.find(b => b.id === blockId)
    if (!block) return

    if (e.key === '/') {
      // Lưu vị trí con trỏ hiện tại
      const textarea = e.currentTarget as HTMLTextAreaElement
      const cursorPosition = textarea.selectionStart
      setSlashCursorPosition(cursorPosition)
      
      // Thêm "/" vào vị trí con trỏ hiện tại
      const newContent = block.content.substring(0, cursorPosition) + '/' + block.content.substring(cursorPosition)
      handleBlockUpdate(blockId, newContent)
      
      const rect = e.currentTarget.getBoundingClientRect()
      setSlashMenuPosition({
        x: rect.left,
        y: rect.bottom + window.scrollY
      })
      setSlashMenuVisible(true)
      return
    }

    // Ẩn slash menu khi người dùng gõ ký tự khác hoặc xóa dấu "/"
    if (slashMenuVisible) {
      if (e.key === 'Backspace') {
        // Kiểm tra xem có phải đang xóa dấu "/" không
        const content = block.content
        if (content.endsWith('/')) {
          setSlashMenuVisible(false)
          setSlashCursorPosition(-1)
        }
      } else if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown' && e.key !== 'Tab' && e.key !== 'Escape') {
        // Xóa dấu "/" khi gõ ký tự khác
        if (slashCursorPosition !== -1) {
          const content = block.content
          const newContent = content.substring(0, slashCursorPosition) + content.substring(slashCursorPosition + 1)
          // Clear formattedContent when content is cleared to avoid stale data
          handleBlockUpdate(blockId, newContent, undefined)
        }
        setSlashMenuVisible(false)
        setSlashCursorPosition(-1)
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      const currentIndex = blocks.findIndex(b => b.id === blockId)
      const newBlock = createBlock('normal')
      
      setBlocks(prev => [
        ...prev.slice(0, currentIndex + 1),
        newBlock,
        ...prev.slice(currentIndex + 1)
      ])
      
      setFocusedBlockId(newBlock.id)
      return
    }

    if (e.key === 'Enter' && e.shiftKey) {
      // Allow new line within the same block
      return
    }
  }, [blocks, slashMenuVisible, handleBlockUpdate])

  const handleSlashMenuSelect = useCallback((type: BlockType) => {
    if (!focusedBlockId) return

    // Xóa ký hiệu "/" tại vị trí đã lưu
    const currentBlock = blocks.find(b => b.id === focusedBlockId)
    if (currentBlock && slashCursorPosition !== -1) {
      const content = currentBlock.content
      const newContent = content.substring(0, slashCursorPosition) + content.substring(slashCursorPosition + 1)
      
      // Sử dụng handleBlockUpdate để đảm bảo BlockComponent được cập nhật đúng cách
      // Clear formattedContent when content is cleared to avoid stale data
      handleBlockUpdate(focusedBlockId, newContent, undefined)
      
      // Đặt con trỏ về vị trí đúng sau khi xóa
      requestAnimationFrame(() => {
        const container = document.querySelector(`[data-block-id="${focusedBlockId}"]`)
        const textarea = container?.querySelector('textarea') as HTMLTextAreaElement
        if (textarea) {
          textarea.setSelectionRange(slashCursorPosition, slashCursorPosition)
          textarea.focus()
        }
      })
    }

    if (type === 'math') {
      setCurrentBlockForModal(focusedBlockId)
      setMathModalOpen(true)
    } else if (type === 'image') {
      setCurrentBlockForModal(focusedBlockId)
      setImageUploadOpen(true)
    } else {
      handleBlockTypeChange(focusedBlockId, type)
    }
    
    setSlashMenuVisible(false)
    setSlashCursorPosition(-1)
  }, [focusedBlockId, handleBlockTypeChange, blocks, handleBlockUpdate, slashCursorPosition])

  const handleSlashMenuClose = useCallback(() => {
    if (!focusedBlockId) return

    // Xóa ký hiệu "/" tại vị trí đã lưu khi đóng menu
    const currentBlock = blocks.find(b => b.id === focusedBlockId)
    if (currentBlock && slashCursorPosition !== -1) {
      const content = currentBlock.content
      const newContent = content.substring(0, slashCursorPosition) + content.substring(slashCursorPosition + 1)
      // Clear formattedContent when content is cleared to avoid stale data
      handleBlockUpdate(focusedBlockId, newContent, undefined)
    }
    
    setSlashMenuVisible(false)
    setSlashCursorPosition(-1)
  }, [focusedBlockId, blocks, handleBlockUpdate, slashCursorPosition])

  const handleMathInsert = useCallback((content: string) => {
    if (!currentBlockForModal) return
    
    setBlocks(prev => prev.map(block => 
      block.id === currentBlockForModal 
        ? { ...block, content, type: 'math' }
        : block
    ))
    
    setMathModalOpen(false)
    setCurrentBlockForModal(null)
    // Focus vào block vừa được cập nhật
    setFocusedBlockId(currentBlockForModal)
  }, [currentBlockForModal])

  const handleImageUpload = useCallback((file: File | string) => {
    if (!currentBlockForModal) return
    
    const imageUrl = typeof file === 'string' ? file : URL.createObjectURL(file)
    
    setBlocks(prev => prev.map(block => 
      block.id === currentBlockForModal 
        ? { ...block, content: imageUrl, type: 'image' }
        : block
    ))
    
    setImageUploadOpen(false)
    setCurrentBlockForModal(null)
    // Focus vào block vừa được cập nhật
    setFocusedBlockId(currentBlockForModal)
  }, [currentBlockForModal])

  const handleNavigateBlock = useCallback((direction: 'up' | 'down') => {
    if (!focusedBlockId) return
    
    const currentIndex = blocks.findIndex(b => b.id === focusedBlockId)
    if (currentIndex === -1) return
    
    let newIndex: number
    
    if (direction === 'up') {
      newIndex = Math.max(0, currentIndex - 1)
    } else {
      newIndex = Math.min(blocks.length - 1, currentIndex + 1)
    }
    
    if (newIndex !== currentIndex) {
      setFocusedBlockId(blocks[newIndex].id)
    }
  }, [focusedBlockId, blocks])

  // Drag and drop handlers
  const handleDragStart = useCallback((blockId: string, index: number) => {
    setDragState({
      isDragging: true,
      draggedBlockId: blockId,
      draggedBlockIndex: index
    })
  }, [])

  const handleDragEnd = useCallback(() => {
    setDragState({
      isDragging: false,
      draggedBlockId: null,
      draggedBlockIndex: null
    })
  }, [])

  const handleDrop = useCallback((draggedIndex: number, dropIndex: number) => {
    if (draggedIndex === dropIndex) return
    
    setBlocks(prev => {
      const newBlocks = [...prev]
      const [draggedBlock] = newBlocks.splice(draggedIndex, 1)
      newBlocks.splice(dropIndex, 0, draggedBlock)
      return newBlocks
    })
    
    // Update focused block if it was the dragged block
    if (focusedBlockId === blocks[draggedIndex].id) {
      setFocusedBlockId(blocks[draggedIndex].id)
    }
  }, [blocks, focusedBlockId])

  return (
    <div className="max-w-4xl mx-auto">
      {/* Export buttons */}
      <div className="flex gap-2 mb-6 justify-end">
        <button
          onClick={exportToMarkdown}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          📄 Export Markdown
        </button>
        <button
          onClick={exportToMarkdownWithImages}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
        >
          📦 Export với Hình ảnh
        </button>
      </div>
      
      {blocks.map((block, index) => (
        <React.Fragment key={block.id}>
          <DropZone
            index={index}
            onDrop={handleDrop}
            isVisible={dragState.isDragging}
          />
          <BlockComponent
            block={block}
            isFocused={focusedBlockId === block.id}
            onUpdate={handleBlockUpdate}
            onDelete={handleBlockDelete}
            onFocus={handleBlockFocus}
            onBlur={handleBlockBlur}
            onTypeChange={handleBlockTypeChange}
            onKeyDown={(e) => handleKeyDown(e, block.id)}
            onClick={() => handleBlockClick(block.id)}
            onNavigateBlock={handleNavigateBlock}
            slashMenuVisible={slashMenuVisible}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            blockIndex={index}
            isDragging={dragState.isDragging && dragState.draggedBlockId === block.id}
          />
        </React.Fragment>
      ))}
      {/* Final drop zone */}
      <DropZone
        index={blocks.length}
        onDrop={handleDrop}
        isVisible={dragState.isDragging}
      />
      
      <SlashMenu
        isVisible={slashMenuVisible}
        position={slashMenuPosition}
        onSelect={handleSlashMenuSelect}
        onClose={handleSlashMenuClose}
      />
      
             <MathModal
         isOpen={mathModalOpen}
         onClose={() => setMathModalOpen(false)}
         onInsert={handleMathInsert}
         initialValue={currentBlockForModal ? blocks.find(b => b.id === currentBlockForModal)?.content || '' : ''}
       />
      
      <ImageUpload
        isOpen={imageUploadOpen}
        onUpload={handleImageUpload}
        onClose={() => setImageUploadOpen(false)}
      />
    </div>
  )
}

export default BlockEditor 