import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'

// Initialize Gemini AI client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

// Kindvriendelijke stemmen - selectie van zachte, vriendelijke vrouwenstemmen
const CHILD_FRIENDLY_VOICES = [
  { name: 'Aoede', style: 'Breezy', description: 'Luchtig en vriendelijk' },
  { name: 'Callirrhoe', style: 'Easy-going', description: 'Rustig en ontspannen' },
  { name: 'Leda', style: 'Youthful', description: 'Jeugdig en vrolijk' },
  { name: 'Vindemiatrix', style: 'Gentle', description: 'Zacht en lief' },
  { name: 'Achernar', style: 'Soft', description: 'Zacht en kalm' },
  { name: 'Sulafat', style: 'Warm', description: 'Warm en hartelijk' }
]

// Emotie stijlen aangepast voor kinderen
const CHILD_EMOTION_STYLES = [
  { name: 'Vriendelijk', prompt: 'Spreek dit uit op een lieve, vriendelijke manier zoals een juf: ' },
  { name: 'Enthousiast', prompt: 'Spreek dit uit met vrolijke energie zoals bij een spelletje: ' },
  { name: 'Kalm', prompt: 'Spreek dit uit op een rustige, geruststellende manier: ' },
  { name: 'Bemoedigend', prompt: 'Spreek dit uit op een bemoedigende, ondersteunende manier: ' },
  { name: 'Blij', prompt: 'Spreek dit uit op een blije, vrolijke manier: ' }
]

// Helper function to validate voice name
function isValidChildVoice(voiceName: string): boolean {
  return CHILD_FRIENDLY_VOICES.some(voice => voice.name === voiceName)
}

// Helper function to apply child-friendly style prompting
function applyChildStylePrompt(text: string, style?: string): string {
  if (!style) return text
  
  const stylePrompts = {
    'Vriendelijk': 'Spreek dit uit op een lieve, vriendelijke manier zoals een juf: ',
    'Enthousiast': 'Spreek dit uit met vrolijke energie zoals bij een spelletje: ',
    'Kalm': 'Spreek dit uit op een rustige, geruststellende manier: ',
    'Bemoedigend': 'Spreek dit uit op een bemoedigende, ondersteunende manier: ',
    'Blij': 'Spreek dit uit op een blije, vrolijke manier: '
  }
  
  const prompt = stylePrompts[style as keyof typeof stylePrompts]
  return prompt ? `${prompt} ${text}` : text
}

// Function to convert PCM audio to WAV format with proper headers
function createWAVBuffer(pcmBuffer: Buffer, sampleRate: number = 24000, channels: number = 1, bitsPerSample: number = 16): Buffer {
  const byteRate = sampleRate * channels * bitsPerSample / 8
  const blockAlign = channels * bitsPerSample / 8
  const dataSize = pcmBuffer.length
  const fileSize = 36 + dataSize
  
  const wavBuffer = Buffer.alloc(44 + dataSize)
  let offset = 0
  
  // RIFF header
  wavBuffer.write('RIFF', offset); offset += 4
  wavBuffer.writeUInt32LE(fileSize, offset); offset += 4
  wavBuffer.write('WAVE', offset); offset += 4
  
  // fmt chunk
  wavBuffer.write('fmt ', offset); offset += 4
  wavBuffer.writeUInt32LE(16, offset); offset += 4 // fmt chunk size
  wavBuffer.writeUInt16LE(1, offset); offset += 2  // audio format (PCM)
  wavBuffer.writeUInt16LE(channels, offset); offset += 2
  wavBuffer.writeUInt32LE(sampleRate, offset); offset += 4
  wavBuffer.writeUInt32LE(byteRate, offset); offset += 4
  wavBuffer.writeUInt16LE(blockAlign, offset); offset += 2
  wavBuffer.writeUInt16LE(bitsPerSample, offset); offset += 2
  
  // data chunk
  wavBuffer.write('data', offset); offset += 4
  wavBuffer.writeUInt32LE(dataSize, offset); offset += 4
  
  // Copy PCM data
  pcmBuffer.copy(wavBuffer, offset)
  
  return wavBuffer
}

export async function POST(request: NextRequest) {
  try {
    // Check API key
    if (!process.env.GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY not found in environment variables')
      return NextResponse.json(
        { 
          error: 'TTS service niet beschikbaar. Vraag een volwassene om hulp.',
          hint: 'API key ontbreekt'
        }, 
        { status: 500 }
      )
    }

    // Parse request data
    const body = await request.json()
    console.log('Child TTS request received:', { 
      textLength: body.text?.length, 
      voiceName: body.voiceName,
      style: body.style,
      speed: body.speed
    })
    
    const { 
      text, 
      voiceName = 'Aoede', // Standaard kindvriendelijke stem
      style = 'Vriendelijk',
      speed = 0.9 // Iets langzamer voor kinderen
    } = body

    // Input validation
    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Er is geen tekst om voor te lezen' },
        { status: 400 }
      )
    }

    if (text.length > 1000) { // Kortere limiet voor kinderen
      return NextResponse.json(
        { error: 'De tekst is te lang. Probeer een kortere tekst.' },
        { status: 400 }
      )
    }

    // Gebruik standaard kindvriendelijke stem als ongeldige stem wordt opgegeven
    const finalVoiceName = isValidChildVoice(voiceName) ? voiceName : 'Aoede'

    // Use direct REST API call for TTS
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${process.env.GEMINI_API_KEY}`
    
    // Apply child-friendly style to text
    const styledText = applyChildStylePrompt(text, style)

    // Maak tekst nog kindvriendelijker
    const childFriendlyText = styledText
      .replace(/\b(Isa)\b/g, 'Iesa') // Betere uitspraak
      .replace(/\b(API|TTS|AI)\b/g, '') // Technische termen weghalen
      .replace(/[!]{2,}/g, '!') // Meerdere uitroeptekens naar één
      .trim()

    const requestBody = {
      contents: [{ 
        role: 'user',
        parts: [{ text: childFriendlyText }] 
      }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: finalVoiceName
            }
          }
        }
      }
    }

    console.log('Generating child-friendly TTS with voice:', finalVoiceName)

    // Make REST API call
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('Gemini TTS API error:', error)
      throw new Error(`TTS service tijdelijk niet beschikbaar`)
    }

    const result = await response.json()

    // Extract audio data
    const audioData = result.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data
    
    if (!audioData) {
      console.error('No audio data received from Gemini TTS')
      return NextResponse.json(
        { error: 'Kon geen geluid maken. Probeer het nog eens.' },
        { status: 500 }
      )
    }

    console.log('Child TTS generation successful, audio data length:', audioData.length)

    // Convert base64 to buffer (this is likely PCM data)
    const pcmBuffer = Buffer.from(audioData, 'base64')
    
    // Convert PCM to proper WAV format with slower sample rate for children
    const wavBuffer = createWAVBuffer(pcmBuffer, 22050, 1, 16) // Slightly lower sample rate
    
    console.log('Child-friendly WAV conversion completed:', {
      originalSize: pcmBuffer.length,
      wavSize: wavBuffer.length,
      sampleRate: '22050Hz (child-friendly)'
    })

    // Return proper WAV file
    return new Response(wavBuffer, {
      headers: {
        'Content-Type': 'audio/wav',
        'Content-Length': wavBuffer.length.toString(),
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })

  } catch (error: any) {
    console.error('Child TTS API error:', error)
    
    // Handle specific errors with child-friendly messages
    if (error.message?.includes('quota')) {
      return NextResponse.json(
        { 
          error: 'Het voorlezen werkt nu even niet. Probeer het later nog eens.',
          details: 'API quota bereikt'
        },
        { status: 429 }
      )
    }

    if (error.message?.includes('not supported')) {
      return NextResponse.json(
        { 
          error: 'Het voorlezen werkt nu even niet. Lees de tekst zelf!',
          details: 'TTS niet ondersteund'
        },
        { status: 503 }
      )
    }

    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    
    return NextResponse.json(
      { 
        error: 'Het voorlezen werkt nu even niet. Probeer het nog eens.',
        details: errorMessage,
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}

// Export available child-friendly voices for frontend use
export async function GET() {
  return NextResponse.json({
    voices: CHILD_FRIENDLY_VOICES,
    emotions: CHILD_EMOTION_STYLES,
    maxTextLength: 1000, // Kortere limiet voor kinderen
    defaultVoice: 'Aoede',
    defaultEmotion: 'Vriendelijk',
    supportedLanguages: ['nl-NL'],
    childFriendly: true
  })
}