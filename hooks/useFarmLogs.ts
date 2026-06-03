import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { FarmLog } from '@/types'

export function useFarmLogs() {
  const [data, setData] = useState<FarmLog[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }

    const { data } = await supabase
      .from('farm_logs')
      .select('*, products(*)')
      .eq('user_id', user.id)
      .order('log_date', { ascending: false })
      .limit(50)

    setData((data ?? []) as FarmLog[])
    setLoading(false)
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  async function addLog(log: Partial<FarmLog>) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('farm_logs').insert({ ...log, user_id: user.id })
    fetchData()
  }

  async function deleteLog(id: string) {
    const supabase = createClient()
    await supabase.from('farm_logs').delete().eq('id', id)
    fetchData()
  }

  return { data, loading, addLog, deleteLog, refetch: fetchData }
}