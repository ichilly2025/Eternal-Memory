import { BrowserProvider } from 'ethers'

const ARBITRUM_SEPOLIA_CHAIN_ID = '0x66eee' // 421614 in hex

export async function connectWallet() {
  if (!window.ethereum) {
    alert('请安装 MetaMask!')
    return null
  }

  try {
    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts'
    })

    await switchToArbitrumSepolia()
    
    return accounts[0]
  } catch (error) {
    console.error('连接钱包失败:', error)
    return null
  }
}

export async function getCurrentAccount() {
  if (!window.ethereum) return null

  try {
    const accounts = await window.ethereum.request({
      method: 'eth_accounts'
    })
    return accounts[0] || null
  } catch (error) {
    console.error('获取账户失败:', error)
    return null
  }
}

export async function switchToArbitrumSepolia() {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: ARBITRUM_SEPOLIA_CHAIN_ID }]
    })
  } catch (error) {
    if (error.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: ARBITRUM_SEPOLIA_CHAIN_ID,
            chainName: 'Arbitrum Sepolia',
            nativeCurrency: {
              name: 'ETH',
              symbol: 'ETH',
              decimals: 18
            },
            rpcUrls: ['https://sepolia-rollup.arbitrum.io/rpc'],
            blockExplorerUrls: ['https://sepolia.arbiscan.io/']
          }]
        })
      } catch (addError) {
        console.error('添加网络失败:', addError)
      }
    }
  }
}

export function getProvider() {
  if (!window.ethereum) return null
  return new BrowserProvider(window.ethereum)
}
