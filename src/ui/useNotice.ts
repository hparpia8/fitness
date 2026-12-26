import { useCallback, useEffect, useState } from 'react'
import type { NoticeContent } from './Notice'

const VISIBLE_MS = 10_000

export function useNotice() {
  const [notice, setNotice] = useState<NoticeContent | null>(null)
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [notice])
  const show = useCallback((content: Omit<NoticeContent, 'key'>) => {
    setNotice({ ...content, key: crypto.randomUUID() })
  }, [])
  const clear = useCallback(() => setNotice(null), [])
  return { notice, show, clear }
}
