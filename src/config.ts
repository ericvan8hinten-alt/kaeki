// Öffentliche Supabase-Werte (Project URL + anon/publishable Key).
// Beide dürfen im Code stehen: Die Daten schützt die Row Level Security in der Datenbank.
// Werte kommen aus .env (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) oder stehen hier direkt.
export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL ?? ''
export const SUPABASE_ANON_KEY: string = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''
