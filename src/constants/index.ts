import { SlashMenuItem } from '@/types'

export const SLASH_MENU_ITEMS: SlashMenuItem[] = [
  {
    type: 'header1',
    label: 'Header 1',
    icon: 'H1',
    description: 'Large heading'
  },
  {
    type: 'header2',
    label: 'Header 2',
    icon: 'H2',
    description: 'Medium heading'
  },
  {
    type: 'header3',
    label: 'Header 3',
    icon: 'H3',
    description: 'Small heading'
  },
  {
    type: 'normal',
    label: 'Normal text',
    icon: 'Text',
    description: 'Regular paragraph'
  },
  {
    type: 'math',
    label: 'Math equation',
    icon: '∑',
    description: 'Mathematical expression'
  },
  {
    type: 'image',
    label: 'Image',
    icon: '🖼️',
    description: 'Upload or paste image'
  },
  {
    type: 'code',
    label: 'Code block',
    icon: '</>',
    description: 'Code with syntax highlighting'
  }
]

export const BLOCK_TYPE_STYLES = {
  header1: 'text-3xl font-bold',
  header2: 'text-2xl font-semibold',
  header3: 'text-xl font-medium',
  normal: 'text-base',
  math: 'text-base font-mono',
  image: 'text-base',
  code: 'text-sm font-mono bg-gray-100 p-2 rounded'
} 