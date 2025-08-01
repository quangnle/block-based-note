import { Block, BlockType, FormattedText, TextFormat } from '@/types'

export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9)
}

export const createBlock = (type: BlockType, content: string = ''): Block => {
  return {
    id: generateId(),
    type,
    content
  }
}

export const parseInlineMath = (text: string): string => {
  // Parse $expression$ patterns for inline math
  return text.replace(/\$([^$]+)\$/g, (match, expression) => {
    return `<span class="inline-math">${expression}</span>`
  })
}

export const isMathExpression = (text: string): boolean => {
  return /\$([^$]+)\$/.test(text)
}

export const extractMathExpressions = (text: string): string[] => {
  const matches = text.match(/\$([^$]+)\$/g)
  return matches ? matches.map(match => match.slice(1, -1)) : []
}

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export const getCaretPosition = (element: HTMLElement): number => {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) return 0
  
  const range = selection.getRangeAt(0)
  const preCaretRange = range.cloneRange()
  preCaretRange.selectNodeContents(element)
  preCaretRange.setEnd(range.endContainer, range.endOffset)
  return preCaretRange.toString().length
}

export const setCaretPosition = (element: HTMLElement, position: number): void => {
  const range = document.createRange()
  const selection = window.getSelection()
  
  let currentPos = 0
  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT,
    null
  )
  
  let node: Node | null
  while ((node = walker.nextNode())) {
    const length = node.textContent?.length || 0
    if (currentPos + length >= position) {
      range.setStart(node, position - currentPos)
      range.setEnd(node, position - currentPos)
      selection?.removeAllRanges()
      selection?.addRange(range)
      return
    }
    currentPos += length
  }
} 

// Text formatting utilities
export const applyTextFormat = (
  formattedText: FormattedText,
  start: number,
  end: number,
  formatType: 'bold' | 'italic' | 'underline'
): FormattedText => {
  const newFormats = [...formattedText.formats]
  
  // Check if this exact format already exists for this range
  const existingFormat = newFormats.find(
    format => format.start === start && format.end === end && format.type === formatType
  )
  
  if (existingFormat) {
    // Format already exists, don't add duplicate
    return formattedText
  }
  
  // Add new format
  newFormats.push({
    start,
    end,
    type: formatType
  })
  
  return {
    text: formattedText.text,
    formats: newFormats
  }
}

export const removeTextFormat = (
  formattedText: FormattedText,
  start: number,
  end: number,
  formatType: 'bold' | 'italic' | 'underline'
): FormattedText => {
  const newFormats = formattedText.formats.filter(format => {
    // Remove only the exact format that matches the selection
    if (format.type !== formatType) return true
    
    // Only remove if it's the exact same range
    return !(format.start === start && format.end === end)
  })
  
  return {
    text: formattedText.text,
    formats: newFormats
  }
}

export const getFormatsAtPosition = (
  formattedText: FormattedText,
  position: number
): ('bold' | 'italic' | 'underline')[] => {
  return formattedText.formats
    .filter(format => position >= format.start && position < format.end)
    .map(format => format.type)
}

export const renderFormattedText = (formattedText: FormattedText): string => {
  if (!formattedText.formats.length) {
    return formattedText.text
  }
  
  // Sort formats by start position
  const sortedFormats = [...formattedText.formats].sort((a, b) => a.start - b.start)
  
  let result = ''
  let lastIndex = 0
  
  sortedFormats.forEach((format) => {
    // Add text before this format
    if (format.start > lastIndex) {
      result += formattedText.text.slice(lastIndex, format.start)
    }
    
    // Add formatted text with markdown-style formatting
    const textSegment = formattedText.text.slice(format.start, format.end)
    
    if (format.type === 'bold') {
      result += `**${textSegment}**`
    } else if (format.type === 'italic') {
      result += `*${textSegment}*`
    } else if (format.type === 'underline') {
      result += `__${textSegment}__`
    } else {
      result += textSegment
    }
    
    lastIndex = format.end
  })
  
  // Add remaining text
  if (lastIndex < formattedText.text.length) {
    result += formattedText.text.slice(lastIndex)
  }
  
  return result
}

export const createFormattedText = (text: string): FormattedText => ({
  text,
  formats: []
}) 

/**
 * Validates LaTeX input for common issues that cause KaTeX errors
 * @param latex The LaTeX string to validate
 * @returns An object with isValid boolean and error message if invalid
 */
export const validateLaTeX = (latex: string): { isValid: boolean; error?: string } => {
  if (!latex.trim()) {
    return { isValid: false, error: 'Empty LaTeX input' }
  }

  // Check for unmatched braces
  const braceStack: string[] = []
  for (let i = 0; i < latex.length; i++) {
    const char = latex[i]
    if (char === '{') {
      braceStack.push('{')
    } else if (char === '}') {
      if (braceStack.length === 0) {
        return { isValid: false, error: 'Unmatched closing brace }' }
      }
      braceStack.pop()
    }
  }
  
  if (braceStack.length > 0) {
    return { isValid: false, error: 'Unmatched opening brace {' }
  }

  // Check for common accent command issues
  const accentCommands = ['\\hat', '\\vec', '\\tilde', '\\bar', '\\dot', '\\ddot', '\\acute', '\\grave']
  for (const command of accentCommands) {
    const regex = new RegExp(`${command.replace('\\', '\\\\')}\\s*([^{\\s])`, 'g')
    if (regex.test(latex)) {
      return { 
        isValid: false, 
        error: `Accent command ${command} should be followed by braces, e.g., ${command}{x}` 
      }
    }
  }

  // Check for invalid command sequences
  const invalidPatterns = [
    /\\[a-zA-Z]+\s*\\/, // Command followed by another command without argument
    /\\[a-zA-Z]+\s*$/,  // Command at end without argument
  ]

  for (const pattern of invalidPatterns) {
    if (pattern.test(latex)) {
      return { isValid: false, error: 'Invalid command sequence' }
    }
  }

  return { isValid: true }
}

/**
 * Safely validates LaTeX input
 * @param latex The LaTeX string to validate
 * @returns An object with validation result and error information
 */
export const safeValidateLaTeX = (latex: string): { 
  isValid: boolean; 
  error?: string 
} => {
  const validation = validateLaTeX(latex)
  if (!validation.isValid) {
    return { isValid: false, error: validation.error }
  }

  return { isValid: true }
} 