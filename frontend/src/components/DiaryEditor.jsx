import { useState } from 'react'
import { createDiary } from '../services/contract'
import { syncDiary } from '../services/api'
import { encryptData } from '../utils/crypto'
import './DiaryEditor.css'

function DiaryEditor({ account, onDiaryCreated }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const validateInputs = () => {
    if (!title.trim()) return '标题不能为空'
    if (title.length > 100) return '标题不能超过100字符'
    if (!content.trim()) return '内容不能为空'
    if (content.length > 1000) return '内容不能超过1000字符'
    
    const tagArray = tags.split(',').map(t => t.trim()).filter(t => t)
    if (tagArray.length > 5) return '最多只能添加5个标签'
    if (tagArray.some(t => t.length > 100)) return '每个标签不能超过100字符'
    
    if (isPrivate && !password) return '私有日记需要设置密码'
    
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const validationError = validateInputs()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    setError('')

    try {
      let finalTitle = title
      let finalContent = content
      let finalTags = tags

      if (isPrivate && password) {
        finalTitle = encryptData(title, password)
        finalContent = encryptData(content, password)
        finalTags = encryptData(tags, password)
      }

      const result = await createDiary(finalTitle, finalContent, finalTags, isPrivate)
      
      const tagArray = tags.split(',').map(t => t.trim()).filter(t => t)
      await syncDiary({
        tx_hash: result.hash,
        author: account,
        diary_id: result.diaryId,
        title: isPrivate ? finalTitle : title,
        content: isPrivate ? finalContent : content,
        tags: tagArray,
        timestamp: result.timestamp,
        is_private: isPrivate
      })

      setTitle('')
      setContent('')
      setTags('')
      setPassword('')
      setIsPrivate(false)
      onDiaryCreated()
      
      alert('日记创建成功！')
    } catch (err) {
      setError(err.message || '创建失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="diary-editor">
      <h2>✍️ 写日记</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="标题 (最多100字符)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          disabled={loading}
        />
        
        <textarea
          placeholder="内容 (最多1000字符，支持Markdown)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={1000}
          rows={10}
          disabled={loading}
        />
        
        <input
          type="text"
          placeholder="标签 (用逗号分隔，最多5个)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          disabled={loading}
        />
        
        <div className="privacy-section">
          <label>
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              disabled={loading}
            />
            <span>设为私有</span>
          </label>
          
          {isPrivate && (
            <input
              type="password"
              placeholder="加密密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          )}
        </div>

        {error && <div className="error">{error}</div>}
        
        <button type="submit" disabled={loading}>
          {loading ? '创建中...' : '发布到链上'}
        </button>
        
        <div className="char-count">
          标题: {title.length}/100 | 内容: {content.length}/1000
        </div>
      </form>
    </div>
  )
}

export default DiaryEditor
