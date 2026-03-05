import { Contract } from 'ethers'
import { getProvider, switchToArbitrumSepolia } from './wallet'

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '0x92f44D5c1A76f5b4b103443bFce8Cb565A742b47'
const ARBITRUM_SEPOLIA_CHAIN_ID = 421614

const CONTRACT_ABI = [
  "function createDiary(string title, string content, string tags, bool isPrivate) returns (uint256)",
  "function getDiary(uint256 id) view returns (tuple(uint256 id, address author, string title, string content, string tags, uint256 timestamp, bool isPrivate))",
  "function getMyDiaries() view returns (uint256[])",
  "function getDiaryCount() view returns (uint256)",
  "event DiaryCreated(uint256 indexed id, address indexed author, uint256 timestamp, bool isPrivate, string tags)"
]

export async function createDiary(title, content, tags, isPrivate) {
  const provider = getProvider()
  if (!provider) throw new Error('未连接钱包')

  // 确保在正确的网络上
  const network = await provider.getNetwork()
  if (Number(network.chainId) !== ARBITRUM_SEPOLIA_CHAIN_ID) {
    await switchToArbitrumSepolia()
    // 等待网络切换完成
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  const signer = await provider.getSigner()
  const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)

  try {
    // 获取当前 gas 价格并设置更高的费用
    const feeData = await provider.getFeeData()
    const gasPrice = feeData.gasPrice ? feeData.gasPrice * 120n / 100n : null // 增加 20%
    
    const txOptions = {}
    if (gasPrice) {
      txOptions.gasPrice = gasPrice
    } else if (feeData.maxFeePerGas) {
      // EIP-1559
      txOptions.maxFeePerGas = feeData.maxFeePerGas * 150n / 100n // 增加 50%
      txOptions.maxPriorityFeePerGas = feeData.maxPriorityFeePerGas * 150n / 100n
    }

    // 手动获取最新的 nonce 避免冲突
    const nonce = await provider.getTransactionCount(await signer.getAddress(), 'pending')
    txOptions.nonce = nonce

    const tx = await contract.createDiary(title, content, tags, isPrivate, txOptions)
    const receipt = await tx.wait()
    
    const event = receipt.logs.find(log => {
      try {
        return contract.interface.parseLog(log).name === 'DiaryCreated'
      } catch {
        return false
      }
    })

    const parsedEvent = contract.interface.parseLog(event)
    
    return {
      hash: receipt.hash,
      diaryId: parsedEvent.args[0].toString(),
      timestamp: Number(parsedEvent.args[2])
    }
  } catch (error) {
    console.error('创建日记失败:', error)
    throw new Error(error.reason || error.message || '交易失败')
  }
}

export async function getDiary(id) {
  const provider = getProvider()
  if (!provider) throw new Error('未连接钱包')

  // 确保在正确的网络上
  const network = await provider.getNetwork()
  if (Number(network.chainId) !== ARBITRUM_SEPOLIA_CHAIN_ID) {
    await switchToArbitrumSepolia()
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  const signer = await provider.getSigner()
  const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)

  try {
    const diary = await contract.getDiary(id)
    return {
      id: diary.id.toString(),
      author: diary.author,
      title: diary.title,
      content: diary.content,
      tags: diary.tags,
      timestamp: Number(diary.timestamp),
      isPrivate: diary.isPrivate
    }
  } catch (error) {
    console.error('获取日记失败:', error)
    throw error
  }
}

export async function getMyDiaries() {
  const provider = getProvider()
  if (!provider) throw new Error('未连接钱包')

  // 确保在正确的网络上
  const network = await provider.getNetwork()
  if (Number(network.chainId) !== ARBITRUM_SEPOLIA_CHAIN_ID) {
    await switchToArbitrumSepolia()
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  const signer = await provider.getSigner()
  const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)

  try {
    const ids = await contract.getMyDiaries()
    return ids.map(id => id.toString())
  } catch (error) {
    console.error('获取日记列表失败:', error)
    throw error
  }
}
