import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Regulation, RegulationFilters } from '@/types'

export function useRegulations(filters: RegulationFilters = {}) {
  const [data, setData] = useState<Regulation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    const supabase = createClient()
    let q = supabase
      .from('regulations')
      .select('*, countries(*), products(*)')
      .eq('status', 'active')

    if (filters.country_id) q = q.eq('country_id', filters.country_id)
    if (filters.product_id) q = q.eq('product_id', filters.product_id)
    if (filters.category)   q = q.eq('category', filters.category)

    const { data, error } = await q.order('category')
    if (error) setError(error.message)
    else setData(data as Regulation[])
    setLoading(false)
  }, [filters.country_id, filters.product_id, filters.category])

  useEffect(() => { fetchData() }, [fetchData])

  return { data, loading, error, refetch: fetchData }
}

export function usePesticideLimits(country_id?: string, product_id?: string) {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!country_id || !product_id) { setLoading(false); return }
    const supabase = createClient()
    supabase
      .from('pesticide_limits')
      .select('*, countries(*), products(*)')
      .eq('country_id', country_id)
      .eq('product_id', product_id)
      .then(({ data }) => {
        setData(data ?? [])
        setLoading(false)
      })
  }, [country_id, product_id])

  return { data, loading }
}

export function useHeavyMetals(country_id?: string, product_id?: string) {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!country_id || !product_id) { setLoading(false); return }
    const supabase = createClient()
    supabase
      .from('heavy_metals')
      .select('*, countries(*), products(*)')
      .eq('country_id', country_id)
      .eq('product_id', product_id)
      .then(({ data }) => {
        setData(data ?? [])
        setLoading(false)
      })
  }, [country_id, product_id])

  return { data, loading }
}