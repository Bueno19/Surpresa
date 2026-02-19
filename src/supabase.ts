// ==========================================
// 🔌 CONEXÃO COM O BANCO DE DADOS (SUPABASE)
// ==========================================
import { createClient } from '@supabase/supabase-js';

// 🚨 IMPORTANTE: Pegue a sua URL do projeto no painel do Supabase (Project Settings > API)
// Substitua o texto abaixo pela sua URL real!
const supabaseUrl = 'https://xvdvhbwvhagtjerwdxkz.supabase.co';

// Aqui está a sua chave pública que você me mandou!
const supabaseAnonKey = 'sb_publishable_lL9vDhRKln5HW4ZQVqoMnA_6i7Pisch';

// Criando a conexão que vamos usar no App.tsx
export const supabase = createClient(supabaseUrl, supabaseAnonKey);