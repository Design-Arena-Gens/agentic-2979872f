import { useState, useEffect, useRef } from 'react'
import styles from '../styles/Home.module.css'

export default function Home() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentLine, setCurrentLine] = useState(0)
  const audioContextRef = useRef<AudioContext | null>(null)
  const animationRef = useRef<number | null>(null)

  const lyrics = [
    { time: 0, text: "🎵 Wash, wash, wash your hands! 🎵", emoji: "👏" },
    { time: 3, text: "Scrub them nice and clean!", emoji: "🧼" },
    { time: 6, text: "With some bubbly soap and water,", emoji: "💧" },
    { time: 10, text: "Wash away those germs unseen!", emoji: "🦠" },
    { time: 14, text: "Rub your palms and back of hands,", emoji: "✋" },
    { time: 18, text: "Between your fingers too!", emoji: "🤚" },
    { time: 22, text: "Count to twenty, sing this song,", emoji: "🎶" },
    { time: 26, text: "Now you're germ-free, YAY FOR YOU!", emoji: "🎉" }
  ]

  const playSound = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }

    const ctx = audioContextRef.current
    const notes = [
      { freq: 523.25, duration: 0.3, time: 0 },    // C5
      { freq: 587.33, duration: 0.3, time: 0.35 }, // D5
      { freq: 659.25, duration: 0.3, time: 0.7 },  // E5
      { freq: 698.46, duration: 0.4, time: 1.05 }, // F5
      { freq: 783.99, duration: 0.3, time: 1.5 },  // G5
      { freq: 698.46, duration: 0.3, time: 1.85 }, // F5
      { freq: 659.25, duration: 0.3, time: 2.2 },  // E5
      { freq: 587.33, duration: 0.4, time: 2.55 }, // D5
      { freq: 523.25, duration: 0.5, time: 3 },    // C5
    ]

    notes.forEach(note => {
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.frequency.value = note.freq
      oscillator.type = 'sine'

      gainNode.gain.setValueAtTime(0.3, ctx.currentTime + note.time)
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + note.time + note.duration)

      oscillator.start(ctx.currentTime + note.time)
      oscillator.stop(ctx.currentTime + note.time + note.duration)
    })
  }

  const handlePlay = () => {
    setIsPlaying(true)
    setProgress(0)
    setCurrentLine(0)
    playSound()
  }

  useEffect(() => {
    if (isPlaying) {
      const startTime = Date.now()
      const duration = 30000

      const animate = () => {
        const elapsed = Date.now() - startTime
        const newProgress = Math.min((elapsed / duration) * 100, 100)
        setProgress(newProgress)

        for (let i = lyrics.length - 1; i >= 0; i--) {
          if (elapsed >= lyrics[i].time * 1000) {
            setCurrentLine(i)
            break
          }
        }

        if (elapsed < duration) {
          animationRef.current = requestAnimationFrame(animate)
        } else {
          setIsPlaying(false)
          setProgress(100)
          setCurrentLine(lyrics.length - 1)
        }
      }

      animationRef.current = requestAnimationFrame(animate)

      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current)
        }
      }
    }
  }, [isPlaying])

  const getBubbles = () => {
    return Array.from({ length: 20 }, (_, i) => (
      <div
        key={i}
        className={styles.bubble}
        style={{
          left: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 3}s`,
          animationDuration: `${3 + Math.random() * 4}s`
        }}
      />
    ))
  }

  const getGerms = () => {
    return Array.from({ length: 8 }, (_, i) => (
      <div
        key={i}
        className={`${styles.germ} ${isPlaying ? styles.germFade : ''}`}
        style={{
          left: `${10 + (i * 10)}%`,
          animationDelay: `${i * 0.5}s`,
          top: `${20 + Math.random() * 60}%`
        }}
      >
        🦠
      </div>
    ))
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          <span className={styles.wave}>🧼</span>
          Wash The Germs Away!
          <span className={styles.wave}>💧</span>
        </h1>
        <p className={styles.subtitle}>A Fun Handwashing Song for Kids!</p>
      </div>

      <div className={styles.stage}>
        {isPlaying && getBubbles()}
        {getGerms()}

        <div className={styles.character}>
          <div className={`${styles.hands} ${isPlaying ? styles.washing : ''}`}>
            <div className={styles.leftHand}>🤚</div>
            <div className={styles.rightHand}>✋</div>
          </div>
          <div className={styles.soap}>🧼</div>
          <div className={styles.water}>
            <div className={styles.waterDrop}>💧</div>
            <div className={styles.waterDrop}>💧</div>
            <div className={styles.waterDrop}>💧</div>
          </div>
        </div>

        <div className={styles.lyricsBox}>
          <div className={styles.emojiDisplay}>
            {lyrics[currentLine]?.emoji}
          </div>
          <p className={styles.lyrics}>
            {lyrics[currentLine]?.text}
          </p>
        </div>

        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className={styles.controls}>
        <button
          className={styles.playButton}
          onClick={handlePlay}
          disabled={isPlaying}
        >
          {isPlaying ? '🎵 Singing...' : '▶️ Start Singing!'}
        </button>
      </div>

      <div className={styles.info}>
        <h2>🌟 Why Wash Your Hands? 🌟</h2>
        <div className={styles.tips}>
          <div className={styles.tip}>
            <span className={styles.tipEmoji}>🦠</span>
            <p>Germs are everywhere - but washing gets rid of them!</p>
          </div>
          <div className={styles.tip}>
            <span className={styles.tipEmoji}>🧼</span>
            <p>Use soap to make bubbles that trap the germs</p>
          </div>
          <div className={styles.tip}>
            <span className={styles.tipEmoji}>⏰</span>
            <p>Wash for 20-30 seconds - as long as this song!</p>
          </div>
          <div className={styles.tip}>
            <span className={styles.tipEmoji}>✨</span>
            <p>Clean hands keep you healthy and strong</p>
          </div>
        </div>

        <div className={styles.whenToWash}>
          <h3>⏰ When to Wash:</h3>
          <ul>
            <li>🍽️ Before eating meals or snacks</li>
            <li>🎮 After playing outside</li>
            <li>🚽 After using the bathroom</li>
            <li>🤧 After coughing or sneezing</li>
            <li>🐕 After touching pets</li>
          </ul>
        </div>
      </div>

      <footer className={styles.footer}>
        <p>💙 Share this with friends to spread healthy habits! 💙</p>
        <p className={styles.hashtags}>#Handwashing #KidsRhyme #GermSafety #NurseryRhyme #SingAlong</p>
      </footer>
    </div>
  )
}
