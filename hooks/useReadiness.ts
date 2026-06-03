import { useState } from 'react'
import type { ReadinessScore } from '@/types'

export function useReadiness() {
  const [score, setScore] = useState<ReadinessScore | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function calculate(
    country_id: string,
    product_id: string,
    answers: Record<string, boolean>
  ) {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/readiness', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country_id, product_id, answers }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setScore(data)
    } catch (e: any) {
      setError(e.message)
    }
    setLoading(false)
  }

  return { score, loading, error, calculate }
}