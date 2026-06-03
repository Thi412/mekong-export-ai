import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Country, Product } from '@/types'

export function useCountriesProducts() {
  const [countries, setCountries] = useState<Country[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    Promise.all([
      supabase.from('countries').select('*').order('name_vi'),
      supabase.from('products').select('*').order('name_vi'),
    ]).then(([c, p]) => {
      setCountries((c.data ?? []) as Country[])
      setProducts((p.data ?? []) as Product[])
      setLoading(false)
    })
  }, [])

  return { countries, products, loading }
}