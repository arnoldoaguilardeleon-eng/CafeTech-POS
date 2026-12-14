// CLIENTE DE SUPABASE
//
// Aquí se crea la conexión a la base de datos en la nube.
// Las claves se leen del archivo .env (variables que empiezan con EXPO_PUBLIC_).
// Uso: import { supabase } from '../lib/supabase';

import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const llave = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

// No usamos Supabase Auth, así que no hace falta guardar sesión
export const supabase = createClient(url, llave, {
  auth: { persistSession: false, autoRefreshToken: false },
});