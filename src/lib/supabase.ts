import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://iahcwkjzzbkyrhxuzccv.supabase.co';
const supabaseAnonKey = 'sb_publishable_KpCd34Yq2Q7m5zolDWcWiQ_OdwUltJe';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
