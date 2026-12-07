import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

//CLIENTE DE SUPABASE PARA INTERACTUAR CON LA BASE DE DATOS DE LA TIENDA
export const supabase = createClient(supabaseUrl, supabaseAnonKey)