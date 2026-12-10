import { useEffect } from '@lynx-js/react'

import './App.css'
import '../../styles/tokens.css'

export function App(props: { onMounted?: () => void }) {
  useEffect(() => {
    props.onMounted?.()
  }, [props])

  return (
    <view className="app">
      <text className="app__title">Fit Flow</text>
      <text className="app__subtitle">Fondasi MVVM — Sprint 0</text>
    </view>
  )
}
