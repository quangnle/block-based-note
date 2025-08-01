import React, { useState, useEffect } from 'react'
import { SlashMenuProps, BlockType } from '@/types'
import { SLASH_MENU_ITEMS } from '@/constants'

const SlashMenu: React.FC<SlashMenuProps> = ({
  isVisible,
  position,
  onSelect,
  onClose
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    if (isVisible) {
      setSelectedIndex(0)
    }
  }, [isVisible])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isVisible) return

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          setSelectedIndex(prev => 
            prev < SLASH_MENU_ITEMS.length - 1 ? prev + 1 : 0
          )
          break
        case 'ArrowUp':
          e.preventDefault()
          setSelectedIndex(prev => 
            prev > 0 ? prev - 1 : SLASH_MENU_ITEMS.length - 1
          )
          break
        case 'Tab':
          e.preventDefault()
          onSelect(SLASH_MENU_ITEMS[selectedIndex].type)
          break
        case 'Escape':
          e.preventDefault()
          onClose()
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isVisible, selectedIndex, onSelect, onClose])

  if (!isVisible) return null

  return (
    <div
      className="slash-menu"
      style={{
        left: position.x,
        top: position.y
      }}
    >
      {SLASH_MENU_ITEMS.map((item, index) => (
        <div
          key={item.type}
          className={`slash-menu-item ${
            index === selectedIndex ? 'slash-menu-item-selected' : ''
          }`}
          onClick={() => onSelect(item.type)}
          onMouseEnter={() => setSelectedIndex(index)}
        >
          <span className="text-lg">{item.icon}</span>
          <div>
            <div className="font-medium">{item.label}</div>
            <div className="text-sm text-gray-500">{item.description}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default SlashMenu 