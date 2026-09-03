import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Generates a short synthetic click sound using raw PCM data.
 * pitch='high' → accent tick (beat 1), pitch='low' → normal tick
 */
function createTickBuffer(ctx: AudioContext, pitch: 'high' | 'low'): AudioBuffer {
  const sampleRate = ctx.sampleRate
  const durationSec = 0.06
  const buffer = ctx.createBuffer(1, Math.floor(sampleRate * durationSec), sampleRate)
  const data = buffer.getChannelData(0)
  const freq = pitch === 'high' ? 1100 : 750
  for (let i = 0; i < data.length; i++) {
    const t = i / sampleRate
    const envelope = Math.exp(-t * 100) // punchy decay
    data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.6
  }
  return buffer
}

/**
 * Schedules a single tick at the given AudioContext time.
 */
function scheduleTick(
  ctx: AudioContext,
  buffer: AudioBuffer,
  atTime: number,
  gainNode: GainNode
) {
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(gainNode)
  source.start(atTime)
}

interface UseMetronomeOptions {
  bpm: number
  enabled: boolean
  beatsPerRep: number
  playerRef?: React.RefObject<import('@remotion/player').PlayerRef | null>
  fps?: number
}

/**
 * Web Audio API metronome hook.
 * Uses a lookahead scheduler (runs every 25ms, schedules 100ms ahead)
 * to keep clicks precisely in time regardless of JS event loop jitter.
 */
export function useMetronome({ bpm, enabled, beatsPerRep, playerRef, fps = 60 }: UseMetronomeOptions) {
  const ctxRef = useRef<AudioContext | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const highBufferRef = useRef<AudioBuffer | null>(null)
  const lowBufferRef = useRef<AudioBuffer | null>(null)
  const nextTickTimeRef = useRef<number>(0)
  const beatCountRef = useRef<number>(0)
  const schedulerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const LOOKAHEAD_SEC = 0.1   // schedule ticks this far ahead
  const SCHEDULE_INTERVAL = 25 // ms between scheduler runs

  const [hasInteracted, setHasInteracted] = useState(false)

  // Lazily create AudioContext (requires user gesture)
  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      const ctx = new window.AudioContext()
      ctxRef.current = ctx
      highBufferRef.current = createTickBuffer(ctx, 'high')
      lowBufferRef.current = createTickBuffer(ctx, 'low')
    }
    if (!gainRef.current && ctxRef.current) {
      const gain = ctxRef.current.createGain()
      gain.gain.value = 1.0
      gain.connect(ctxRef.current.destination)
      gainRef.current = gain
    }
    return ctxRef.current
  }, [])

  const stopScheduler = useCallback(() => {
    if (schedulerRef.current !== null) {
      clearInterval(schedulerRef.current)
      schedulerRef.current = null
    }
    if (gainRef.current) {
      try {
        gainRef.current.disconnect()
      } catch (e) {
        console.warn("Failed to disconnect gain node:", e)
      }
      gainRef.current = null
    }
  }, [])

  const startScheduler = useCallback((bpmValue: number, beatsCount: number) => {
    stopScheduler()
    const ctx = getCtx()
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }

    let initialDelay = 0.05
    let initialBeat = 0

    if (playerRef?.current && fps) {
      // Sync to the current frame of the Remotion Player
      const frame = playerRef.current.getCurrentFrame()
      const framesPerBeat = fps * (60 / bpmValue)
      
      // Calculate how many beats have elapsed exactly
      const currentBeatExact = frame / framesPerBeat
      
      // We want to schedule the *strictly next* beat that hasn't happened yet
      const nextBeat = Math.floor(currentBeatExact) + 1
      
      // How many frames until that next beat?
      const framesUntilNext = (nextBeat * framesPerBeat) - frame
      
      // Convert those frames back to seconds for AudioContext scheduling
      initialDelay = framesUntilNext / fps
      initialBeat = nextBeat
    }

    nextTickTimeRef.current = ctx.currentTime + initialDelay
    beatCountRef.current = initialBeat

    schedulerRef.current = setInterval(() => {
      const ctx = ctxRef.current
      const gain = gainRef.current
      const high = highBufferRef.current
      const low = lowBufferRef.current
      if (!ctx || !gain || !high || !low) return

      const beat60 = 60 / bpmValue

      while (nextTickTimeRef.current < ctx.currentTime + LOOKAHEAD_SEC) {
        const isAccent = beatCountRef.current % beatsCount === 0
        scheduleTick(ctx, isAccent ? high : low, nextTickTimeRef.current, gain)
        nextTickTimeRef.current += beat60
        beatCountRef.current += 1
      }
    }, SCHEDULE_INTERVAL)
  }, [getCtx, stopScheduler, playerRef, fps])

  // Mark user interaction globally
  useEffect(() => {
    const onInteract = () => {
      if (!hasInteracted) {
        setHasInteracted(true)
        // Immediately resume if context exists
        if (ctxRef.current && ctxRef.current.state === 'suspended') {
          ctxRef.current.resume().catch(() => {})
        }
      }
    }
    window.addEventListener('click', onInteract)
    window.addEventListener('touchstart', onInteract)
    window.addEventListener('keydown', onInteract)
    return () => {
      window.removeEventListener('click', onInteract)
      window.removeEventListener('touchstart', onInteract)
      window.removeEventListener('keydown', onInteract)
    }
  }, [hasInteracted])

  // React to enabled/bpm/interaction changes
  useEffect(() => {
    if (enabled && hasInteracted) {
      startScheduler(bpm, beatsPerRep)
    } else {
      stopScheduler()
    }
    return () => stopScheduler()
  }, [enabled, bpm, beatsPerRep, hasInteracted, startScheduler, stopScheduler])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopScheduler()
      ctxRef.current?.close()
    }
  }, [stopScheduler])
}

