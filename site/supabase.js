import {createClient} from '@supabase/supabase-js'
// Publishable key: safe to ship to browsers. Data is protected by row level security.
// Never put a secret or service_role key in this repository.
export const supabase=createClient('https://dijtpwfvbjymhlasfqnz.supabase.co','sb_publishable_7dnleIOnaZH4HW0FaMAyZA_21Q3fsVW')
