import { useState, useEffect } from 'react'
import { listDiaries, searchDiaries } from '../services/api'
import { decryptData } from '../utils/crypto'
import DiaryItem from './DiaryItem'
import './DiaryList.css'

function DiaryList({ account, refreshTrigger }) {
  const [diaries, setDiaries] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTags, setSearchTags] = useState('')
  const [decryptPasswords, setDecryptPasswords] = useState({})

  useEffect(() => {
    if (account) {
      loadDiaries()
    }
  }, [account, refreshTrigger])

  const loadDiaries = async () => {
    setLoading(true)
    try {
      const data = await listDiaries(account)
      setDiaries(data.diaries || [])
    } catch (err) {
      console.error('Failed to load diaries:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchTags.trim()) {
      loadDiaries()
      return
    }

    setLoading(true)
    try {
      const tags = searchTags.split(',').map(t => t.trim()).filter(t => t)
      const data = await searchDiaries(account, tags)
      setDiaries(data.diaries || [])
    } catch (err) {
      console.error('Search failed:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDecrypt = (txHash, password) => {
    setDecryptPasswords(prev => ({
      ...prev,
      [txHash]: password
    }))
  }

  return (
    <div className="diary-list">
      <h2>📚 我的日记</h2>
      
      <div className="search-bar">
        <input
          type="text"
          placeholder="按标签搜索 (用逗号分隔)"
          value={searchTags}
          onChange={(e) => setSearchTags(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button onClick={handleSearch}>搜索</button>
        <button onClick={loadDiaries}>全部</button>
      </div>

      {loading ? (
        <div className="loading">加载中...</div>
      ) : diaries.length === 0 ? (
        <div className="empty">还没有日记，开始写第一篇吧！</div>
      ) : (
        <div className="diary-items">
          {diaries.map((diary) => (
            <DiaryItem
              key={diary.tx_hash}
              diary={diary}
              password={decryptPasswords[diary.tx_hash]}
              onDecrypt={handleDecrypt}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default DiaryList
