const AUTH_ROUTES = ['/login', '/signup'];

export const isAuthRoute = (pathname: string) =>
  AUTH_ROUTES.some((route) => pathname.startsWith(route));
