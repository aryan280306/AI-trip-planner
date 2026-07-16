import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get('code');
    const next = searchParams.get('next') ?? '/dashboard';

    if (code) {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(`${origin}${next}`);
      } else {
        console.error('Error exchanging code for session:', error);
      }
    }

    return NextResponse.redirect(`${origin}/login?error=Could not authenticate session`);
  } catch (error) {
    console.error('Fatal error in auth callback:', error);
    return NextResponse.redirect(new URL('/login?error=callback-error', request.url));
  }
}

export const dynamic = 'force-dynamic';
