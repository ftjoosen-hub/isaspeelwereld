'use client'

import { useState } from 'react'
import { Screen } from '@/app/page'
import { useGame } from '@/contexts/GameContext'
import TTSButton from './TTSButton'

interface MainMenuProps {
  onNavigate: (screen: Screen) => void
}

export default function MainMenu({ onNavigate }: MainMenuProps) {
  const { stats } = useGame()
  const [showWelcome, setShowWelcome] = useState(true)

  const welcomeText = `Hallo Isa! Welkom bij jouw lees- en rekenavontuur! Je hebt al ${stats.totalStars} sterren verzameld. Waar wil je vandaag naartoe?`

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      {/* Welkomstbericht */}
      {showWelcome && (
        <div className="game-card mb-8 text-center max-w-2xl animate-bounce-gentle">
          <div className="text-6xl mb-4">🌟</div>
          <h1 className="text-child-large mb-4 text-purple-700">
            Hallo Isa! 👋
          </h1>
          <p className="text-child mb-6">
            Welkom bij jouw lees- en rekenavontuur!
          </p>
          <div className="flex items-center justify-center gap-4 mb-6">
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
          <TTSButton 
            text={welcomeText}
            className="touch-button btn-pink mb-4"
          >
            🔊 Luister naar welkomst
          </TTSButton>
          <button
            onClick={() => setShowWelcome(false)}
            className="touch-button btn-purple"
          >
            Laten we beginnen! 🚀
          </button>
        </div>
      )}

      {/* Hoofdmenu */}
      {!showWelcome && (
        <div className="w-full max-w-4xl">
          <div className="text-center mb-8">
            <h1 className="text-child-large mb-4 text-purple-700">
              Isa's Avontuur 🌈
            </h1>
            <div className="flex items-center justify-center gap-6">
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
              <div className="flex items-center gap-2">
                <span className="text-2xl">🏆</span>
                <span className="text-child font-bold text-green-600">
                  {stats.completedLevels}
                </span>
              </div>
            </div>
          </div>

          <div className="tablet-grid">
            {/* Avonturenkaart */}
            <div className="game-card text-center hover:scale-105 transition-transform">
              <div className="text-6xl mb-4 animate-bounce-gentle">🗺️</div>
              <h2 className="text-child-large mb-4 text-blue-700">
                Avonturenkaart
              </h2>
              <p className="text-child mb-6 text-gray-600">
                Ontdek magische werelden vol lees- en rekenoefeningen!
              </p>
              <TTSButton 
                text="Ga naar de avonturenkaart om magische werelden te ontdekken!"
                className="touch-button btn-blue mb-4 w-full"
              >
                🔊 Luister
              </TTSButton>
              <button
                onClick={() => onNavigate('map')}
                className="touch-button btn-blue w-full"
              >
                Start Avontuur! 🚀
              </button>
            </div>

            {/* Beloningen */}
            <div className="game-card text-center hover:scale-105 transition-transform">
              <div className="text-6xl mb-4 animate-sparkle">🎁</div>
              <h2 className="text-child-large mb-4 text-pink-700">
                Mijn Beloningen
              </h2>
              <p className="text-child mb-6 text-gray-600">
                Bekijk je stickers, kleurplaten en puzzels!
              </p>
              <TTSButton 
                text="Bekijk al je verdiende stickers, kleurplaten en puzzels!"
                className="touch-button btn-pink mb-4 w-full"
              >
                🔊 Luister
              </TTSButton>
              <button
                onClick={() => onNavigate('rewards')}
                className="touch-button btn-pink w-full"
              >
                Mijn Schatten! ✨
              </button>
            </div>

            {/* Instellingen */}
            <div className="game-card text-center hover:scale-105 transition-transform">
              <div className="text-6xl mb-4">⚙️</div>
              <h2 className="text-child-large mb-4 text-purple-700">
                Instellingen
              </h2>
              <p className="text-child mb-6 text-gray-600">
                Pas de app aan zoals jij het leuk vindt!
              </p>
              <TTSButton 
                text="Pas de app aan zoals jij het leuk vindt!"
                className="touch-button btn-purple mb-4 w-full"
              >
                🔊 Luister
              </TTSButton>
              <button
                onClick={() => onNavigate('settings')}
                className="touch-button btn-purple w-full"
              >
                Aanpassen 🎨
              </button>
            </div>
          </div>

          {/* Snelle start knoppen */}
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => onNavigate('reading')}
              className="touch-button btn-green"
            >
              📚 Snel Lezen
            </button>
            <button
              onClick={() => onNavigate('math')}
              className="touch-button btn-orange"
            >
              🔢 Snel Rekenen
            </button>
          </div>
        </div>
      )}
    </div>
  )
}