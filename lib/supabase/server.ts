import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

function getSupabaseConfig() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!rawUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL. Set it in your environment variables.');
  }

  if (!anonKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_ANON_KEY. Set it in your environment variables.');
  }

  // Remove accidental wrapping quotes and trailing slashes, then normalize the scheme.
  const unquotedUrl = rawUrl.replace(/^(['"])(.*)\1$/, '$2').trim();
  const normalizedUrl = unquotedUrl.replace(/^https?:\/\//i, (scheme) => scheme.toLowerCase()).replace(/\/+$/, '');

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(normalizedUrl);
  } catch {
    throw new Error('Invalid NEXT_PUBLIC_SUPABASE_URL. Use the Supabase Project URL, for example https://your-project.supabase.co.');
  }

  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    throw new Error('Invalid NEXT_PUBLIC_SUPABASE_URL. The URL must start with https:// or http://.');
  }

  if (parsedUrl.username || parsedUrl.password || parsedUrl.search || parsedUrl.hash) {
    throw new Error('Invalid NEXT_PUBLIC_SUPABASE_URL. Do not include credentials, query parameters, or a hash.');
  }

  if (parsedUrl.pathname !== '/') {
    throw new Error('Invalid NEXT_PUBLIC_SUPABASE_URL. Use the project base URL without a path.');
  }

  return { url: parsedUrl.origin, anonKey };
}

export async function createClient() {
  const { url, anonKey } = getSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Cookie writes can be unavailable in Server Components. Middleware/actions
          // are responsible for persisting refreshed auth cookies in those contexts.
        }
      },
    },
  });
}
