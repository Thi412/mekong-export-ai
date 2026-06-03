import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Alert } from '@/types'

export function useAlerts(severity?: string) {
  const [data, setData] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    let q = supabase
      .from('alerts')
      .select('*, countries(*), products(*)')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (severity) q = q.eq('severity', severity)

    q.limit(50).then(({ data }) => {
      setData((data ?? []) as Alert[])
      setLoading(false)
    })
  }, [severity])

  return { data, loading }
}