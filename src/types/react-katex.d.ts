declare module 'react-katex' {
  import React from 'react'

  interface KaTeXProps {
    math: string
    className?: string
    children?: React.ReactNode
  }

  export const InlineMath: React.FC<KaTeXProps>
  export const BlockMath: React.FC<KaTeXProps>
} 