import React from 'react'
import 'katex/dist/katex.min.css'
import { InlineMath } from 'react-katex'
import { validateLaTeX } from '@/utils'

interface InlineMathRendererProps {
  text: string
}

const InlineMathRenderer: React.FC<InlineMathRendererProps> = ({ text }) => {
  const renderText = (text: string) => {
    // Split text by math expressions (anything between $...$)
    const parts = text.split(/(\$[^$]+\$)/g)
    
    return parts.map((part, index) => {
      if (part.startsWith('$') && part.endsWith('$')) {
        // This is a math expression
        const mathContent = part.slice(1, -1)
        
        // First validate the LaTeX
        const validation = validateLaTeX(mathContent)
        if (!validation.isValid) {
          return (
            <span 
              key={index}
              className="inline-math bg-red-100 px-1 rounded font-mono text-sm text-red-600"
              title={`LaTeX Error: ${validation.error}`}
            >
              ${mathContent}$
            </span>
          )
        }
        
        try {
          return (
            <InlineMath
              key={index}
              math={mathContent}
              className="inline-math"
            />
          )
        } catch (error) {
          // Fallback to plain text if KaTeX fails to render
          const errorMessage = error instanceof Error ? error.message : 'Invalid LaTeX syntax'
          return (
            <span 
              key={index}
              className="inline-math bg-red-100 px-1 rounded font-mono text-sm text-red-600"
              title={`LaTeX Error: ${errorMessage}`}
            >
              ${mathContent}$
            </span>
          )
        }
      }
      return <span key={index}>{part}</span>
    })
  }

  return <>{renderText(text)}</>
}

export default InlineMathRenderer 