export type UserRole = 'farmer' | 'cooperative' | 'exporter' | 'government' | 'consultant'

export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  role: UserRole
  province: string | null
  district: string | null
  created_at: string
  updated_at: string
}

export interface Country {
  id: string
  name: string
  name_vi: string
  iso_code: string
  flag: string
}

export interface Product {
  id: string
  name: string
  name_vi: string
  scientific_name: string | null
  category: string | null
  image_url: string | null
}

export type RegulationCategory =
  | 'SPS' | 'Pesticide' | 'HeavyMetal' | 'Traceability'
  | 'Certificate' | 'ImportPermit' | 'Packaging' | 'Labeling'

export type RegulationStatus = 'active' | 'suspended' | 'updated' | 'revoked'

export interface Regulation {
  id: string
  country_id: string
  product_id: string
  category: RegulationCategory
  title: string
  title_vi: string
  description: string | null
  description_vi: string | null
  mandatory: boolean
  effective_date: string | null
  last_verified: string | null
  official_source_url: string | null
  status: RegulationStatus
  country?: Country
  product?: Product
}

export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low'

export interface Alert {
  id: string
  country_id: string | null
  product_id: string | null
  severity: AlertSeverity
  title: string
  title_vi: string
  description: string | null
  description_vi: string | null
  source: string | null
  source_url: string | null
  is_active: boolean
  created_at: string
  country?: Country
  product?: Product
}

export type PesticideStatus = 'allowed' | 'restricted' | 'banned'

export interface PesticideLimit {
  id: string
  country_id: string
  product_id: string
  pesticide_name: string
  pesticide_name_vi: string | null
  maximum_residue_limit: number | null
  unit: string
  pre_harvest_interval_days: number | null
  status: PesticideStatus
  source: string | null
  country?: Country
  product?: Product
}

export interface HeavyMetal {
  id: string
  country_id: string
  product_id: string
  metal_name: string
  metal_name_vi: string | null
  limit_value: number | null
  unit: string
  mandatory_testing: boolean
  source: string | null
  country?: Country
  product?: Product
}

export interface FarmLog {
  id: string
  user_id: string
  log_date: string
  activity: string
  chemical: string | null
  quantity: string | null
  area_hectares: number | null
  product_id: string | null
  notes: string | null
  raw_voice_text: string | null
  created_at: string
  product?: Product
}

export interface QRCode {
  id: string
  user_id: string
  product_id: string | null
  country_id: string | null
  farmer_name: string | null
  farm_name: string | null
  farm_address: string | null
  harvest_date: string | null
  packing_house: string | null
  export_destination: string | null
  batch_code: string
  qr_data: Record<string, unknown>
  created_at: string
  product?: Product
  country?: Country
}

export type ReadinessGrade = 'green' | 'yellow' | 'red'

export interface ReadinessScore {
  id: string
  user_id: string
  country_id: string
  product_id: string
  traceability_score: number
  sps_score: number
  documentation_score: number
  compliance_score: number
  total_score: number
  grade: ReadinessGrade
  recommendations: string[]
  calculated_at: string
  country?: Country
  product?: Product
}

export interface ChatMessage {
  id: string
  user_id: string
  session_id: string
  role: 'user' | 'assistant'
  content: string
  sources: ChatSource[] | null
  created_at: string
}

export interface ChatSource {
  title: string
  url: string
  snippet: string
}

export interface ChatRequest {
  message: string
  session_id?: string
  country_id?: string
  product_id?: string
}

export interface ChatResponse {
  reply: string
  sources: ChatSource[]
  session_id: string
}

export interface VoiceLogRequest {
  text: string
  product_id?: string
}

export interface ReadinessRequest {
  country_id: string
  product_id: string
  answers: Record<string, boolean>
}

export interface RegulationFilters {
  country_id?: string
  product_id?: string
  category?: RegulationCategory
  status?: RegulationStatus
}