import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

// Create a mock client for demo mode
const createMockClient = () => {
  return {
    from: () => ({
      select: () => ({
        order: async () => ({ data: [], error: null })
      }),
      insert: () => ({
        select: async () => ({ data: null, error: null })
      })
    }),
    auth: {
      user: () => null
    }
  } as any
}

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createMockClient()