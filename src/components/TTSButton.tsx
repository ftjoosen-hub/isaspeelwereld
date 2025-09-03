'use client'

import React from 'react'

interface TTSButtonProps {
  text: string
  children: React.ReactNode
  className?: string
  autoPlay?: boolean
}

export default function TTSButton({ 
  text, 
  children, 
  className = '',
  autoPlay = false
}: TTSButtonProps) {
  // TTS functionaliteit uitgeschakeld - toon alleen de knop zonder functionaliteit
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`${className} opacity-50 cursor-not-allowed`}>
        {children}
      </div>
      
      {/* Tekstballon als alternatief */}
      <div className="game-card max-w-md text-center">
        <div className="text-4xl mb-3">💬</div>
        <p className="text-child">{text}</p>
      </div>
    </div>
  )
}