import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./config";

let cached: SupabaseClient | null = null;

/**
 * 서버 컴포넌트/액션에서 사용하는 Supabase 클라이언트.
 * 이 데모는 단순화된 역할 인증을 쓰므로 anon 키로 접근한다.
 */
export function getSupabaseServer(): SupabaseClient {
  if (!cached) {
    cached = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });
  }
  return cached;
}
