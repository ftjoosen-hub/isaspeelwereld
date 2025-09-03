'use client'

import { useState } from 'react'
import MainMenu from '@/components/MainMenu'
import AdventureMap from '@/components/AdventureMap'
import ReadingGame from '@/components/ReadingGame'
import MathGame from '@/components/MathGame'
import RewardsScreen from '@/components/RewardsScreen'
import SettingsScreen from '@/components/SettingsScreen'
import { GameProvider } from '@/contexts/GameContext'

export type Screen = 'menu' | 'map' | 'reading' | 'math' | 'rewards' | 'settings'

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('menu')
  const [selectedWorld, setSelectedWorld] = useState<string>('')
  const [selectedLevel, setSelectedLevel] = useState<number>(1)

  const navigateToGame = (gameType: 'reading' | 'math', world: string, level: number) => {
    setSelectedWorld(world)
    setSelectedLevel(level)
    setCurrentScreen(gameType)
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'menu':
        return <MainMenu onNavigate={setCurrentScreen} />
      case 'map':
        return (
          <AdventureMap 
            onNavigate={setCurrentScreen}
            onStartGame={navigateToGame}
          />
        )
      case 'reading':
        return (
          <ReadingGame 
            world={selectedWorld}
            level={selectedLevel}
            onNavigate={setCurrentScreen}
          />
        )
      case 'math':
        return (
          <MathGame 
            world={selectedWorld}
            level={selectedLevel}
            onNavigate={setCurrentScreen}
          />
        )
      case 'rewards':
        return <RewardsScreen onNavigate={setCurrentScreen} />
      case 'settings':
        return <SettingsScreen onNavigate={setCurrentScreen} />
      default:
        return <MainMenu onNavigate={setCurrentScreen} />
    }
  }

  return (
    <GameProvider>
      <div className="min-h-screen">
        {renderScreen()}
      </div>
    </GameProvider>
  )
}