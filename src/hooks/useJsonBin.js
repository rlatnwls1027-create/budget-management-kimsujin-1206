import { useContext } from 'react'
import { DataContext } from '../context/DataContext'

export function useJsonBin() {
  const context = useContext(DataContext)
  
  if (!context) {
    throw new Error('useJsonBin은 DataProvider 내에서 사용해야 합니다')
  }
  
  return context
}

