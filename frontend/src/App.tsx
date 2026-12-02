import { MotionConfig } from 'framer-motion'
import { useEffect, useState } from 'react'
import { FingerprintPledge } from './components/FingerprintPledge'
import { MascotOnboarding } from './components/MascotOnboarding'
import { RoomWall } from './components/RoomWall'
import { SpiralLoader } from './components/SpiralLoader'
import { useChallengeStorage } from './hooks/useChallengeStorage'

const OPENING_MS = 2400

export default function App() {
  const store = useChallengeStorage()
  const { challenge } = store
  const [isOpening, setIsOpening] = useState(true)
  const [justSealed, setJustSealed] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsOpening(false), OPENING_MS)
    return () => clearTimeout(timer)
  }, [])

  const renderScreen = () => {
    if (isOpening) return <SpiralLoader />
    if (challenge.status === 'onboarding') return <MascotOnboarding store={store} />
    if (challenge.status === 'pledge') {
      return (
        <FingerprintPledge
          userName={challenge.userName}
          totalDays={challenge.totalDays}
          onBack={store.reopenOnboarding}
          onSealed={() => {
            setJustSealed(true)
            store.sealPledge()
          }}
        />
      )
    }
    return <RoomWall store={store} reveal={justSealed} />
  }

  return <MotionConfig reducedMotion="user">{renderScreen()}</MotionConfig>
}
