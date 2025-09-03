'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

interface GameProgress {
  world: string
  level: number
  completed: boolean
  stars: number
}

interface UserStats {
  totalStars: number
  totalCoins: number
  completedLevels: number
  currentStreak: number
  unlockedStickers: string[]
  unlockedPuzzles: string[]
}

interface GameSettings {
  ttsEnabled: boolean
  gameMode: 'reading' | 'math' | 'mixed'
  difficulty: 'easy' | 'normal' | 'hard'
  soundEnabled: boolean
}

interface GameContextType {
  progress: GameProgress[]
  stats: UserStats
  settings: GameSettings
  updateProgress: (world: string, level: number, stars: number) => void
  addReward: (type: 'stars' | 'coins', amount: number) => void
  unlockReward: (type: 'sticker' | 'puzzle', id: string) => void
  updateSettings: (newSettings: Partial<GameSettings>) => void
  resetProgress: () => void
}

const GameContext = createContext<GameContextType | undefined>(undefined)

const STORAGE_KEY = 'isas-adventure-data'

const defaultStats: UserStats = {
  totalStars: 0,
  totalCoins: 0,
  completedLevels: 0,
  currentStreak: 0,
  unlockedStickers: [],
  unlockedPuzzles: []
}

const defaultSettings: GameSettings = {
  ttsEnabled: true,
  gameMode: 'mixed',
  difficulty: 'normal',
  soundEnabled: true
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<GameProgress[]>([])
  const [stats, setStats] = useState<UserStats>(defaultStats)
  const [settings, setSettings] = useState<GameSettings>(defaultSettings)

  // Load data from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedData = localStorage.getItem(STORAGE_KEY)
      if (savedData) {
        try {
          const data = JSON.parse(savedData)
          setProgress(data.progress || [])
          setStats({ ...defaultStats, ...data.stats })
          setSettings({ ...defaultSettings, ...data.settings })
        } catch (error) {
          console.error('Error loading game data:', error)
        }
      }
    }
  }, [])

  // Save data to localStorage whenever state changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const dataToSave = {
        progress,
        stats,
        settings,
        lastSaved: new Date().toISOString()
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave))
    }
  }, [progress, stats, settings])

  const updateProgress = (world: string, level: number, stars: number) => {
    setProgress(prev => {
      const existingIndex = prev.findIndex(p => p.world === world && p.level === level)
      const newProgress = {
        world,
        level,
        completed: true,
        stars: Math.max(stars, 1) // Minimum 1 star
      }

      if (existingIndex >= 0) {
        // Update existing progress only if new stars are higher
        const updated = [...prev]
        if (stars > updated[existingIndex].stars) {
          updated[existingIndex] = newProgress
        }
        return updated
      } else {
        // Add new progress
        return [...prev, newProgress]
      }
    })

    // Update stats
    setStats(prev => ({
      ...prev,
      totalStars: prev.totalStars + stars,
      totalCoins: prev.totalCoins + (stars * 10), // 10 coins per star
      completedLevels: prev.completedLevels + 1,
      currentStreak: prev.currentStreak + 1
    }))
  }

  const addReward = (type: 'stars' | 'coins', amount: number) => {
    setStats(prev => ({
      ...prev,
      [type === 'stars' ? 'totalStars' : 'totalCoins']: 
        prev[type === 'stars' ? 'totalStars' : 'totalCoins'] + amount
    }))
  }

  const unlockReward = (type: 'sticker' | 'puzzle', id: string) => {
    setStats(prev => ({
      ...prev,
      [type === 'sticker' ? 'unlockedStickers' : 'unlockedPuzzles']: [
        ...prev[type === 'sticker' ? 'unlockedStickers' : 'unlockedPuzzles'],
        id
      ]
    }))
  }

  const updateSettings = (newSettings: Partial<GameSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }

  const resetProgress = () => {
    setProgress([])
    setStats(defaultStats)
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  return (
    <GameContext.Provider value={{
      progress,
      stats,
      settings,
      updateProgress,
      addReward,
      unlockReward,
      updateSettings,
      resetProgress
    }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const context = useContext(GameContext)
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider')
  }
  return context
}