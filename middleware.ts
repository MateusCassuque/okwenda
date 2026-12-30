import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { LOCAL_SESSION_COOKIE, verifyLocalSession } from "@/lib/local/session";

/**
 * Protege /admin (excepto /admin/login).
 * - Com Supabase configurado: renova a sessão e valida o utilizador autenticado.
 * - Em modo local: valida o cookie de sessão assinado (JWT HS256).
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  let response = NextResponse.next({ request });
  let isAuthenticated = false;

  if (supabaseUrl && supabaseKey) {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isAuthenticated = Boolean(user);
    } catch {
      isAuthenticated = false;
    }
  } else {
    const session = await verifyLocalSession(request.cookies.get(LOCAL_SESSION_COOKIE)?.value);
    isAuthenticated = Boolean(session);
  }

  if (!isAuthenticated) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    const redirect = NextResponse.redirect(loginUrl);
    // Limpa cookie local inválido/expirado.
    if (!supabaseUrl || !supabaseKey) {
      redirect.cookies.delete(LOCAL_SESSION_COOKIE);
    }
    return redirect;
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
