import { useEffect, useRef, useState } from 'react'
import type { Look } from '../look'

function thunder(ctx: AudioContext) {
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    volume = ctx.createGain()
  source.buffer = noise
  filter.type = 'lowpass'
  const start = ctx.currentTime + 0.32
  filter.frequency.setValueAtTime(155, start)
  filter.frequency.exponentialRampToValueAtTime(50, start + 2.7)
  volume.gain.setValueAtTime(0, start)
  volume.gain.linearRampToValueAtTime(0.41, start + 0.19)
  volume.gain.exponentialRampToValueAtTime(0.001, start + 2.95)
  source.connect(filter).connect(volume).connect(ctx.destination)
  source.start(start)
}
export function Storm({ look, active }: { look: Look; active: boolean }) {
  const audio = useRef<AudioContext | null>(null)
  const [sound, setSound] = useState(false)
  const bolt = useRef<SVGSVGElement>(null)
  const previous = useRef<Look>('pegasus')
  function stop() {
    void audio.current?.close()
    audio.current = null
    setSound(false)
  }
  useEffect(() => {
    const changed = look !== previous.current
    previous.current = look
    const art = bolt.current!
    let timer = 0
    function clear() {
      clearTimeout(timer)
      art.style.opacity = '0'
    }
    function strike() {
      if (
        document.hidden ||
        !active ||
        look === 'pegasus' ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return
      if (!document.querySelector('.crossing:not([hidden]),dialog[open]')) {
        const top = document.querySelector('header')!.offsetHeight + 10
        const width = Math.min(
          82,
          document.querySelector('.intro h1')!.getBoundingClientRect().left *
            0.81,
        )
        art.style.width = width + 'px'
        art.style.height = Math.min(235, width * 4.3) + 'px'
        art.style.top =
          top + Math.random() * Math.max(0, innerHeight - top - 240) + 'px'
        art.style.transform = Math.random() < 0.5 ? 'scaleX(-1)' : 'none'
        art.style.opacity = '.82'
        if (audio.current) thunder(audio.current)
      }
      timer = window.setTimeout(() => {
        art.style.opacity = '0'
        schedule()
      }, 340)
    }
    function schedule() {
      timer = window.setTimeout(strike, 15000 + Math.random() * 16000)
    }
    function visibility() {
      clear()
      if (document.hidden) stop()
      else if (active && look !== 'pegasus') schedule()
    }
    if (!active || (changed && look === 'pegasus')) stop()
    else if (look !== 'pegasus') {
      if (changed) strike()
      else schedule()
    }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('resize', clearBolt)
    function clearBolt() {
      art.style.opacity = '0'
    }
    return () => {
      clear()
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('resize', clearBolt)
    }
  }, [active, look])
  useEffect(
    () => () => {
      void audio.current?.close()
    },
    [],
  )
  return (
    <>
      <button
        className="sound"
        aria-label="Thunder sound"
        aria-pressed={sound}
        title={sound ? 'Mute thunder' : 'Enable thunder in Dragon mode'}
        disabled={!active}
        onClick={() => {
          if (sound) return stop()
          if (!window.AudioContext) return
          const ctx = (audio.current = new AudioContext())
          setSound(true)
          void ctx
            .resume()
            .then(() => {
              if (audio.current === ctx && look !== 'pegasus') thunder(ctx)
            })
            .catch(stop)
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <path d="M3 9h4l5-5v16l-5-5H3Z" />
          <path
            d={sound ? 'M15 8q4 4 0 8M18 5q7 7 0 14' : 'M16 9l6 6m0-6-6 6'}
          />
        </svg>
      </button>
      <svg
        className="bolt"
        ref={bolt}
        viewBox="0 0 80 220"
        preserveAspectRatio="none"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          d="M68 2 29 73 53 67 14 137 36 128 5 218"
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M33 104 58 116 53 129 76 155M44 46 23 47 10 68"
          strokeWidth="1"
        />
      </svg>
    </>
  )
}
