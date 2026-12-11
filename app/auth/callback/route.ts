import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const requestedNext = requestUrl.searchParams.get('next') || '/dashboard';
  const next = requestedNext.startsWith('/') && !requestedNext.startsWith('//')
    ? requestedNext
    : '/dashboard';
  const ref = requestUrl.searchParams.get('ref');

  if (!code) {
    return NextResponse.redirect(new URL('/login?error=oauth_callback_missing_code', requestUrl.origin));
  }

  const cookieStore = await cookies();
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!rawUrl || !anonKey) {
    return NextResponse.redirect(new URL('/login?error=supabase_configuration_missing', requestUrl.origin));
  }

  const cleanedUrl = rawUrl.replace(/^(['"])(.*)\1$/, '$2').trim()
    .replace(/^https?:\/\//i, (scheme) => scheme.toLowerCase())
    .replace(/\/+$/, '');

  let projectUrl: URL;
  try {
    projectUrl = new URL(cleanedUrl);
  } catch {
    return NextResponse.redirect(new URL('/login?error=invalid_supabase_url', requestUrl.origin));
  }

  if (projectUrl.protocol !== 'https:' && projectUrl.protocol !== 'http:') {
    return NextResponse.redirect(new URL('/login?error=invalid_supabase_url', requestUrl.origin));
  }

  const supabase = createServerClient(projectUrl.origin, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Parameters<typeof cookieStore.set>[2] }[]) {
        cookiesToSet.forEach(({ name, value, options }) => {
          if (options) cookieStore.set(name, value, options);
          else cookieStore.set(name, value);
        });
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL('/login?error=oauth_exchange_failed', requestUrl.origin));
  }

  const destination = new URL(next, requestUrl.origin);
  if (ref && next === '/onboarding') destination.searchParams.set('ref', ref);
  return NextResponse.redirect(destination);
}
