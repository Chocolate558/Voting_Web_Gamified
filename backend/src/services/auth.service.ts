import { loginProps } from "../types/auth.types";

async function authenticate({ admission_id, password }: loginProps) {
  // supabase query

  return { user_id: "1234", from_ceit: true }
}

export { authenticate };