/**
 * Cliente Supabase para interação com o banco de dados Befy.
 * 
 * Este arquivo configura a conexão com Supabase usando as variáveis
 * de ambiente configuradas nos Secrets do Replit. O cliente é usado
 * em hooks e rotas API para consultar e manipular dados.
 * 
 * Variáveis de ambiente necessárias:
 * - VITE_SUPABASE_URL: URL do projeto Supabase
 * - VITE_SUPABASE_ANON_KEY: Chave pública (anon) do Supabase
 * 
 * Configuração no Replit:
 * 1. Vá em "Secrets" no painel lateral
 * 2. Adicione as duas variáveis com os valores do seu projeto Supabase
 * 3. As variáveis com prefixo VITE_ ficam disponíveis no frontend
 */

import { createClient } from '@supabase/supabase-js';

// URL do projeto Supabase - obtida dos Secrets do Replit
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!;

// Chave pública (anon) do Supabase - obtida dos Secrets do Replit  
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!;

/**
 * Cliente Supabase configurado para o projeto Befy.
 * 
 * Este cliente permite:
 * - Consultar dados das tabelas (agendamentos, serviços, usuários)
 * - Inserir/atualizar/deletar registros
 * - Fazer autenticação de usuários
 * - Gerenciar storage de arquivos
 * - Escutar mudanças em tempo real
 * 
 * Uso em componentes:
 * ```typescript
 * import { supabase } from '@/lib/supabase';
 * 
 * // Buscar agendamentos
 * const { data, error } = await supabase
 *   .from('appointments')
 *   .select('*')
 *   .eq('date', '2025-01-05');
 * ```
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Verifica se as variáveis de ambiente estão configuradas corretamente.
 * Útil para debugging durante o desenvolvimento.
 */
export const checkSupabaseConfig = () => {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('⚠️ Configuração Supabase incompleta:');
    console.error('- VITE_SUPABASE_URL:', supabaseUrl ? '✓ Configurada' : '✗ Faltando');
    console.error('- VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '✓ Configurada' : '✗ Faltando');
    console.error('Verifique os Secrets no painel do Replit.');
    return false;
  }
  
  console.log('✅ Supabase configurado corretamente');
  return true;
};