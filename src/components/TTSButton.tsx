'use client'

import React from 'react'
import { useState, useRef } from 'react'
import { useGame } from '@/contexts/GameContext'

interface TTSButtonProps {
  text: string
  children: React.ReactNode
  className?: string
  voice?: string
  speed?: number
  autoPlay?: boolean
}

export default function TTSButton({ 
  text, 
  children, 
  className = '', 
  voice = 'Aoede',
  speed = 0.9,
  autoPlay = false
}: TTSButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [error, setError] = useState('')
  const { settings } = useGame()
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const playTTS = async () => {
    if (!settings.ttsEnabled) {
      setError('Voorlezen is uitgeschakeld in de instellingen')
      return
    }

    if (isPlaying) {
      // Stop current audio
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
      setIsPlaying(false)
      return
    }

    setIsPlaying(true)
    setError('')

    try {
      // Maak de tekst kindvriendelijker voor TTS
      const friendlyText = text
        .replace(/[📚🔢🌟⭐🎁🚀✨🎨🗺️⚙️👋🌈]/g, '') // Verwijder emoji's
        .replace(/Isa/g, 'Iesa') // Betere uitspraak
        .trim()

      const response = await fetch('/api/generate-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: friendlyText,
          voiceName: voice, // Lieve vrouwenstem
          style: 'Vriendelijk',
          speed: speed
        }),
      })

      if (!response.ok) {
        throw new Error('TTS service niet beschikbaar')
      }

      const audioBlob = await response.blob()
      const audioUrl = URL.createObjectURL(audioBlob)
      
      const audio = new Audio(audioUrl)
      audioRef.current = audio

      audio.onplay = () => setIsPlaying(true)
      audio.onended = () => {
        setIsPlaying(false)
        audioRef.current = null
        URL.revokeObjectURL(audioUrl)
      }
      audio.onerror = () => {
        setError('Kon geluid niet afspelen')
        setIsPlaying(false)
        audioRef.current = null
        URL.revokeObjectURL(audioUrl)
      }

      await audio.play()

    } catch (error) {
      console.error('TTS Error:', error)
      setError('Voorlezen werkt nu niet. Lees de tekst zelf! 📖')
      setIsPlaying(false)
    }
  }

  // Auto-play functionaliteit
  React.useEffect(() => {
    if (autoPlay && settings.ttsEnabled) {
      setTimeout(() => playTTS(), 500) // Kleine vertraging voor betere UX
    }
  }, [autoPlay, settings.ttsEnabled])

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={playTTS}
        className={`${className} ${isPlaying ? 'animate-pulse' : ''}`}
        disabled={isPlaying}
      >
        {isPlaying ? (
          <>
            <div className="tts-loading"></div>
            Aan het voorlezen...
          </>
        ) : (
          children
        )}
      </button>
      
      {error && (
        <div className="bg-yellow-100 border-2 border-yellow-400 rounded-lg p-3 text-center max-w-xs">
          <div className="text-2xl mb-2">😊</div>
          <p className="text-child text-yellow-800">{error}</p>
        </div>
      )}
      
      {/* Tekstballon als fallback */}
      {error && (
        <div className="game-card max-w-md text-center">
          <div className="text-4xl mb-3">💬</div>
          <p className="text-child">{text}</p>
        </div>
      )}
    </div>
  )
}