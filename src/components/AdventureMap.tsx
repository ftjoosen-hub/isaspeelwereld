'use client'

import { useState } from 'react'
import { Screen } from '@/app/page'
import { useGame } from '@/contexts/GameContext'
import TTSButton from './TTSButton'

interface AdventureMapProps {
  onNavigate: (screen: Screen) => void
  onStartGame: (gameType: 'reading' | 'math', world: string, level: number) => void
}

const WORLDS = [
  {
    id: 'unicorns',
    name: 'Eenhoorn Weiland',
    emoji: '🦄',
    color: 'bg-pink-200',
    description: 'Magische eenhoorns helpen je met lezen!',
    levels: 5
  },
  {
    id: 'mermaids',
    name: 'Zeemeermin Lagune',
    emoji: '🧜‍♀️',
    color: 'bg-blue-200',
    description: 'Zwem mee met zeemeerminnen en leer rekenen!',
    levels: 5
  },
  {
    id: 'pets',
    name: 'Huisdieren Park',
    emoji: '🐕',
    color: 'bg-green-200',
    description: 'Schattige huisdieren maken leren leuk!',
    levels: 5
  },
  {
    id: 'farm',
    name: 'Boerderij Avontuur',
    emoji: '🐄',
    color: 'bg-yellow-200',
    description: 'Help de boer met lezen en rekenen!',
    levels: 5
  },
  {
    id: 'sports',
    name: 'Sport Stadion',
    emoji: '⚽',
    color: 'bg-orange-200',
    description: 'Sporten en leren gaan hand in hand!',
    levels: 5
  }
]

export default function AdventureMap({ onNavigate, onStartGame }: AdventureMapProps) {
  const [selectedWorld, setSelectedWorld] = useState<string>('')
  const { progress, stats } = useGame()

  const getWorldProgress = (worldId: string) => {
    const worldProgress = progress.filter(p => p.world === worldId)
    const completedLevels = worldProgress.length
    const totalStars = worldProgress.reduce((sum, p) => sum + p.stars, 0)
    return { completedLevels, totalStars }
  }

  const isWorldUnlocked = (worldIndex: number) => {
    if (worldIndex === 0) return true // Eerste wereld altijd ontgrendeld
    const previousWorld = WORLDS[worldIndex - 1]
    const { completedLevels } = getWorldProgress(previousWorld.id)
    return completedLevels >= 3 // Ontgrendel na 3 levels van vorige wereld
  }

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => onNavigate('menu')}
          className="touch-button btn-purple"
        >
          ← Terug naar Menu
        </button>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="star">⭐</span>
            <span className="text-child font-bold text-yellow-600">
              {stats.totalStars}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🪙</span>
            <span className="text-child font-bold text-orange-600">
              {stats.totalCoins}
            </span>
          </div>
        </div>
      </div>

      {/* Titel */}
      <div className="text-center mb-8">
        <h1 className="text-child-large mb-4 text-purple-700">
          Avonturenkaart 🗺️
        </h1>
        <TTSButton 
          text="Kies een magische wereld om je avontuur te beginnen! Elke wereld heeft 5 spannende levels."
          className="touch-button btn-blue"
        >
         💬 Lees uitleg
        </TTSButton>
      </div>

      {/* Werelden Grid */}
      <div className="tablet-grid max-w-6xl mx-auto">
        {WORLDS.map((world, index) => {
          const { completedLevels, totalStars } = getWorldProgress(world.id)
          const isUnlocked = isWorldUnlocked(index)
          
          return (
            <div
              key={world.id}
              className={`game-card text-center transition-all duration-300 ${
                isUnlocked 
                  ? 'hover:scale-105 cursor-pointer' 
                  : 'opacity-50 cursor-not-allowed'
              } ${selectedWorld === world.id ? 'ring-4 ring-pink-400' : ''}`}
              onClick={() => isUnlocked && setSelectedWorld(world.id)}
            >
              {/* Wereld Emoji */}
              <div className={`text-8xl mb-4 ${isUnlocked ? 'animate-bounce-gentle' : ''}`}>
                {isUnlocked ? world.emoji : '🔒'}
              </div>

              {/* Wereld Naam */}
              <h2 className="text-child-large mb-3 text-purple-700">
                {world.name}
              </h2>

              {/* Beschrijving */}
              <p className="text-child mb-4 text-gray-600">
                {isUnlocked ? world.description : 'Ontgrendel de vorige wereld eerst!'}
              </p>

              {/* Voortgang */}
              {isUnlocked && (
                <div className="mb-4">
                  <div className="flex justify-center items-center gap-4 mb-2">
                    <div className="flex items-center gap-1">
                      <span className="text-lg">📊</span>
                      <span className="text-child font-bold">
                        {completedLevels}/{world.levels}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="star">⭐</span>
                      <span className="text-child font-bold text-yellow-600">
                        {totalStars}
                      </span>
                    </div>
                  </div>
                  
                  {/* Voortgangsbalk */}
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-pink-400 to-purple-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${(completedLevels / world.levels) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Acties */}
              {isUnlocked && selectedWorld === world.id && (
                <div className="space-y-3 animate-bounce-gentle">
                  <TTSButton 
                    text={`Welkom in ${world.name}! ${world.description} Kies lezen of rekenen om te beginnen.`}
                    className="touch-button btn-blue w-full"
                  >
                   💬 Lees meer
                  </TTSButton>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => onStartGame('reading', world.id, 1)}
                      className="touch-button btn-green flex-1"
                    >
                      📚 Lezen
                    </button>
                    <button
                      onClick={() => onStartGame('math', world.id, 1)}
                      className="touch-button btn-orange flex-1"
                    >
                      🔢 Rekenen
                    </button>
                  </div>
                </div>
              )}

              {/* Ontgrendel bericht */}
              {!isUnlocked && index > 0 && (
                <div className="text-child text-gray-500">
                  Voltooi 3 levels in {WORLDS[index - 1].name}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Totale voortgang */}
      <div className="game-card max-w-2xl mx-auto mt-8 text-center">
        <h3 className="text-child-large mb-4 text-purple-700">
          Jouw Totale Voortgang 🏆
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-4xl mb-2">🎯</div>
            <div className="text-child font-bold text-blue-600">
              {stats.completedLevels}
            </div>
            <div className="text-sm text-gray-600">Levels Voltooid</div>
          </div>
          <div>
            <div className="text-4xl mb-2">⭐</div>
            <div className="text-child font-bold text-yellow-600">
              {stats.totalStars}
            </div>
            <div className="text-sm text-gray-600">Sterren Verzameld</div>
          </div>
          <div>
            <div className="text-4xl mb-2">🔥</div>
            <div className="text-child font-bold text-red-600">
              {stats.currentStreak}
            </div>
            <div className="text-sm text-gray-600">Huidige Reeks</div>
          </div>
        </div>
      </div>
    </div>
  )
}