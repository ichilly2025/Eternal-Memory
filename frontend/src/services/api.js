const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://tyijtivqt1.execute-api.us-west-2.amazonaws.com/prod'

export async function syncDiary(diaryData) {
  try {
    const response = await fetch(`${API_BASE_URL}/diary/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(diaryData)
    })

    const data = await response.json()
    
    if (!response.ok) {
      console.error('Sync failed:', data)
      throw new Error(data.error || '同步失败')
    }

    return data
  } catch (error) {
    console.error('Sync error:', error)
    throw error
  }
}

export async function listDiaries(author, limit = 50) {
  const response = await fetch(
    `${API_BASE_URL}/diary/list?author=${author}&limit=${limit}`
  )

  if (!response.ok) {
    throw new Error('获取列表失败')
  }

  return response.json()
}

export async function searchDiaries(author, tags) {
  const tagsParam = tags.join(',')
  const response = await fetch(
    `${API_BASE_URL}/diary/search?author=${author}&tags=${tagsParam}`
  )

  if (!response.ok) {
    throw new Error('搜索失败')
  }

  return response.json()
}
