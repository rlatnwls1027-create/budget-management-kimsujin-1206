import { JSONBIN_CONFIG, INITIAL_USERS, INITIAL_DEPARTMENTS, INITIAL_BUSINESSES, INITIAL_ACCOUNTS, generateSampleData } from './constants'

const { BASE_URL, MASTER_KEY, BIN_ID_KEY } = JSONBIN_CONFIG

// API 요청 헤더
const getHeaders = () => ({
  'Content-Type': 'application/json',
  'X-Master-Key': MASTER_KEY
})

// Bin ID 가져오기 또는 새로 생성
export async function getOrCreateBin() {
  let binId = localStorage.getItem(BIN_ID_KEY)
  
  if (binId) {
    try {
      // 기존 bin 확인
      const response = await fetch(`${BASE_URL}/b/${binId}/latest`, {
        headers: getHeaders()
      })
      if (response.ok) {
        const data = await response.json()
        return { binId, data: data.record }
      }
    } catch (error) {
      console.error('기존 bin 로드 실패:', error)
    }
  }
  
  // 새 bin 생성
  const { budgets, expenses } = generateSampleData()
  const initialData = {
    users: INITIAL_USERS,
    departments: INITIAL_DEPARTMENTS,
    businesses: INITIAL_BUSINESSES,
    accounts: INITIAL_ACCOUNTS,
    budgets,
    expenses
  }
  
  try {
    const response = await fetch(`${BASE_URL}/b`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'X-Bin-Name': 'visang-budget-management'
      },
      body: JSON.stringify(initialData)
    })
    
    if (response.ok) {
      const result = await response.json()
      binId = result.metadata.id
      localStorage.setItem(BIN_ID_KEY, binId)
      return { binId, data: initialData }
    }
  } catch (error) {
    console.error('Bin 생성 실패:', error)
  }
  
  // 오프라인 모드 - 로컬 데이터 사용
  return { binId: null, data: initialData }
}

// 전체 데이터 가져오기
export async function fetchData() {
  const binId = localStorage.getItem(BIN_ID_KEY)
  
  if (!binId) {
    return await getOrCreateBin()
  }
  
  try {
    const response = await fetch(`${BASE_URL}/b/${binId}/latest`, {
      headers: getHeaders()
    })
    
    if (response.ok) {
      const result = await response.json()
      return { binId, data: result.record }
    }
  } catch (error) {
    console.error('데이터 로드 실패:', error)
  }
  
  return null
}

// 전체 데이터 저장하기
export async function saveData(data) {
  const binId = localStorage.getItem(BIN_ID_KEY)
  
  if (!binId) {
    console.error('Bin ID가 없습니다')
    return false
  }
  
  try {
    const response = await fetch(`${BASE_URL}/b/${binId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    
    return response.ok
  } catch (error) {
    console.error('데이터 저장 실패:', error)
    return false
  }
}

// 사용자 인증
export async function authenticateUser(username, password) {
  const result = await fetchData()
  
  if (!result || !result.data) {
    return null
  }
  
  const user = result.data.users.find(
    u => u.username === username && u.password === password
  )
  
  return user || null
}

