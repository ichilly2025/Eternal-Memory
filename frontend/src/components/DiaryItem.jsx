import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { decryptData } from '../utils/crypto'
import './DiaryItem.css'

function DiaryItem({ diary, password, onDecrypt }) {
  const [showPassword, setShowPassword] = useState(false)
  const [inputPassword, setInputPassword] = useState('')
  const [decryptError, setDecryptError] = useState(false)

  const handleDecrypt = () => {
    if (inputPassword) {
      onDecrypt(diary.tx_hash, inputPassword)
      setShowPassword(false)
      setDecryptError(false)
    }
  }

  const getDisplayData = () => {
    if (!diary.is_private) {
      return {
        title: diary.title,
        content: diary.content,
        tags: diary.tags
      }
    }

    if (!password) {
      return null
    }

    try {
      return {
        title: decryptData(diary.title, password),
        content: decryptData(diary.content, password),
        tags: decryptData(diary.tags, password).split(',').map(t => t.trim()).filter(t => t)
      }
    } catch (err) {
      setDecryptError(true)
      return null
    }
  }

  const displayData = getDisplayData()
  const date = new Date(diary.timestamp * 1000).toLocaleString('zh-CN')

  return (
    <div className="diary-item">
      {diary.is_private && !displayData && (
        <div className="private-overlay">
          <div className="lock-icon">🔒</div>
          <p>这是一篇私有日记</p>
          {!showPassword ? (
            <button onClick={() => setShowPassword(true)}>解密查看</button>
          ) : (
            <div className="password-input">
              <input
                type="password"
                placeholder="输入密码"
                value={inputPassword}
                onChange={(e) => setInputPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleDecrypt()}
              />
              <button onClick={handleDecrypt}>确认</button>
            </div>
          )}
          {decryptError && <p className="error">密码错误</p>}
        </div>
      )}

      {displayData && (
        <>
          <div className="diary-header">
            <h3>{displayData.title}</h3>
            {diary.is_private && <span className="private-badge">🔒 私有</span>}
          </div>
          
          <div className="diary-content">
            <ReactMarkdown>{displayData.content}</ReactMarkdown>
          </div>
          
          {displayData.tags && displayData.tags.length > 0 && (
            <div className="diary-tags">
              {displayData.tags.map((tag, idx) => (
                <span key={idx} className="tag">{tag}</span>
              ))}
            </div>
          )}
          
          <div className="diary-footer">
            <span className="date">{date}</span>
            <a 
              href={`https://sepolia.arbiscan.io/tx/${diary.tx_hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="tx-link"
            >
              查看交易
            </a>
          </div>
        </>
      )}
    </div>
  )
}

export default DiaryItem
