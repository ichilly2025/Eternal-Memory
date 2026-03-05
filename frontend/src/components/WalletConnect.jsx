import { useEffect, useState } from 'react'
import { connectWallet, getCurrentAccount, switchToArbitrumSepolia } from '../services/wallet'
import './WalletConnect.css'

const ARBITRUM_SEPOLIA_CHAIN_ID = '0x66eee'

function WalletConnect({ account, setAccount }) {
  const [wrongNetwork, setWrongNetwork] = useState(false)

  useEffect(() => {
    checkConnection()
    
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged)
      window.ethereum.on('chainChanged', handleChainChanged)
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
        window.ethereum.removeListener('chainChanged', handleChainChanged)
      }
    }
  }, [])

  const checkConnection = async () => {
    const currentAccount = await getCurrentAccount()
    if (currentAccount) {
      setAccount(currentAccount)
      await checkNetwork()
    }
  }

  const checkNetwork = async () => {
    if (!window.ethereum) return
    
    try {
      const chainId = await window.ethereum.request({ method: 'eth_chainId' })
      setWrongNetwork(chainId !== ARBITRUM_SEPOLIA_CHAIN_ID)
    } catch (error) {
      console.error('检查网络失败:', error)
    }
  }

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      setAccount(null)
    } else {
      setAccount(accounts[0])
    }
  }

  const handleChainChanged = (chainId) => {
    setWrongNetwork(chainId !== ARBITRUM_SEPOLIA_CHAIN_ID)
    window.location.reload()
  }

  const handleConnect = async () => {
    const connectedAccount = await connectWallet()
    if (connectedAccount) {
      setAccount(connectedAccount)
      setWrongNetwork(false)
    }
  }

  const handleSwitchNetwork = async () => {
    await switchToArbitrumSepolia()
    setWrongNetwork(false)
  }

  return (
    <div className="wallet-connect">
      {!account ? (
        <button onClick={handleConnect} className="connect-btn">
          连接钱包
        </button>
      ) : (
        <>
          <div className="account-info">
            <span className="account-label">已连接:</span>
            <span className="account-address">
              {account.slice(0, 6)}...{account.slice(-4)}
            </span>
          </div>
          {wrongNetwork && (
            <button onClick={handleSwitchNetwork} className="switch-network-btn">
              ⚠️ 切换到 Arbitrum Sepolia
            </button>
          )}
        </>
      )}
    </div>
  )
}

export default WalletConnect
