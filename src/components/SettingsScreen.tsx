'use client'

import { useState } from 'react'
import { Screen } from '@/app/page'
import { useGame } from '@/contexts/GameContext'
import TTSButton from './TTSButton'

interface SettingsScreenProps {
  onNavigate: (screen: Screen) => void
}

export default function SettingsScreen({ onNavigate }: SettingsScreenProps) {
  const { settings, updateSettings, resetProgress, stats } = useGame()
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  const handleSettingChange = (key: keyof typeof settings, value: any) => {
    updateSettings({ [key]: value })
  }

  const handleReset = () => {
    resetProgress()
    setShowResetConfirm(false)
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
          Instellingen ⚙️
        </h1>
        <TTSButton 
          text="Hier kun je de app aanpassen zoals jij het leuk vindt! Je kunt geluid aan of uit zetten en kiezen wat je wilt oefenen."
          className="touch-button btn-purple"
        >
         💬 Lees uitleg
        </TTSButton>
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Audio Instellingen */}
        <div className="game-card">
          <h2 className="text-child-large mb-6 text-purple-700 flex items-center">
            🔊 Geluid Instellingen
          </h2>
          
          <div className="space-y-4">
            {/* TTS Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-child font-bold text-gray-800">
                  Voorlezen (TTS)
                </div>
                <div className="text-sm text-gray-600">
                  Laat de app tekst voorlezen
                </div>
              </div>
              <button
                onClick={() => handleSettingChange('ttsEnabled', !settings.ttsEnabled)}
                className={`touch-button ${
                  settings.ttsEnabled ? 'btn-green' : 'bg-gray-200 text-gray-700'
                }`}
              >
                {settings.ttsEnabled ? '✅ Aan' : '❌ Uit'}
              </button>
            </div>

            {/* Sound Effects Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-child font-bold text-gray-800">
                  Geluidseffecten
                </div>
                <div className="text-sm text-gray-600">
                  Vrolijke geluiden bij goede antwoorden
                </div>
              </div>
              <button
                onClick={() => handleSettingChange('soundEnabled', !settings.soundEnabled)}
                className={`touch-button ${
                  settings.soundEnabled ? 'btn-green' : 'bg-gray-200 text-gray-700'
                }`}
              >
                {settings.soundEnabled ? '✅ Aan' : '❌ Uit'}
              </button>
            </div>
          </div>
        </div>

        {/* Spel Instellingen */}
        <div className="game-card">
          <h2 className="text-child-large mb-6 text-purple-700 flex items-center">
            🎮 Spel Instellingen
          </h2>
          
          <div className="space-y-6">
            {/* Game Mode */}
            <div>
              <div className="text-child font-bold text-gray-800 mb-3">
                Wat wil je oefenen?
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button
                  onClick={() => handleSettingChange('gameMode', 'reading')}
                  className={`touch-button ${
                    settings.gameMode === 'reading' ? 'btn-green' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  📚 Alleen Lezen
                </button>
                <button
                  onClick={() => handleSettingChange('gameMode', 'math')}
                  className={`touch-button ${
                    settings.gameMode === 'math' ? 'btn-orange' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  🔢 Alleen Rekenen
                </button>
                <button
                  onClick={() => handleSettingChange('gameMode', 'mixed')}
                  className={`touch-button ${
                    settings.gameMode === 'mixed' ? 'btn-blue' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  🌈 Allebei
                </button>
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <div className="text-child font-bold text-gray-800 mb-3">
                Hoe moeilijk?
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button
                  onClick={() => handleSettingChange('difficulty', 'easy')}
                  className={`touch-button ${
                    settings.difficulty === 'easy' ? 'btn-green' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  😊 Makkelijk
                </button>
                <button
                  onClick={() => handleSettingChange('difficulty', 'normal')}
                  className={`touch-button ${
                    settings.difficulty === 'normal' ? 'btn-yellow' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  🙂 Normaal
                </button>
                <button
                  onClick={() => handleSettingChange('difficulty', 'hard')}
                  className={`touch-button ${
                    settings.difficulty === 'hard' ? 'btn-orange' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  😤 Uitdagend
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Voortgang */}
        <div className="game-card">
          <h2 className="text-child-large mb-6 text-purple-700 flex items-center">
            📊 Jouw Voortgang
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <div className="text-4xl mb-2">🎯</div>
              <div className="text-child font-bold text-blue-600">
                {stats.completedLevels}
              </div>
              <div className="text-sm text-gray-600">Levels</div>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">⭐</div>
              <div className="text-child font-bold text-yellow-600">
                {stats.totalStars}
              </div>
              <div className="text-sm text-gray-600">Sterren</div>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">🪙</div>
              <div className="text-child font-bold text-orange-600">
                {stats.totalCoins}
              </div>
              <div className="text-sm text-gray-600">Muntjes</div>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">🔥</div>
              <div className="text-child font-bold text-red-600">
                {stats.currentStreak}
              </div>
              <div className="text-sm text-gray-600">Reeks</div>
            </div>
          </div>

          {/* Reset Button */}
          <div className="text-center">
            <button
              onClick={() => setShowResetConfirm(true)}
              className="touch-button bg-red-100 text-red-700 border-2 border-red-200"
            >
              🔄 Alles Opnieuw Beginnen
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="game-card text-center">
          <h2 className="text-child-large mb-4 text-purple-700">
            Over deze App 💜
          </h2>
          <p className="text-child mb-4">
            Isa's Lees- & Rekenavontuur helpt je om beter te worden in lezen en rekenen!
          </p>
          <p className="text-sm text-gray-600 mb-4">
            Gemaakt speciaal voor Isa om van AVI M3 naar AVI E3 te gaan.
          </p>
          <div className="flex justify-center gap-4">
            <div className="text-2xl">📚</div>
            <div className="text-2xl">🔢</div>
            <div className="text-2xl">🌟</div>
            <div className="text-2xl">🎉</div>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
          <div className="game-card max-w-md w-full text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h3 className="text-child-large mb-4 text-red-700">
              Weet je het zeker?
            </h3>
            <p className="text-child mb-6">
              Als je opnieuw begint, verlies je al je sterren, muntjes en beloningen!
            </p>
            
            <TTSButton 
              text="Weet je zeker dat je opnieuw wilt beginnen? Dan verlies je al je sterren, muntjes en beloningen!"
              className="touch-button btn-blue mb-6"
            >
           💬 Lees waarschuwing
            </TTSButton>
            
            <div className="flex gap-4">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="touch-button btn-green flex-1"
              >
                ❌ Nee, Behouden
              </button>
              <button
                onClick={handleReset}
                className="touch-button bg-red-100 text-red-700 border-2 border-red-200 flex-1"
              >
                ✅ Ja, Opnieuw
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SettingsScreen