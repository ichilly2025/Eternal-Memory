import { useState, useEffect } from 'react'
import WalletConnect from './components/WalletConnect'
import DiaryEditor from './components/DiaryEditor'
import DiaryList from './components/DiaryList'
import './App.css'

function App() {
  const [account, setAccount] = useState(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleDiaryCreated = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>📔 永存日记</h1>
        <p>基于 Arbitrum Sepolia 的去中心化日记应用</p>
      </header>

      <WalletConnect account={account} setAccount={setAccount} />

      {account && (
        <div className="main-content">
          <DiaryEditor account={account} onDiaryCreated={handleDiaryCreated} />
          <DiaryList account={account} refreshTrigger={refreshTrigger} />
        </div>
      )}
    </div>
  )
}

export default App
