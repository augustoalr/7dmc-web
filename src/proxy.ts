import { NextResponse, type NextRequest } from 'next/server';
import { isDoctorAnonymizationEnabled } from '@/lib/cms/privacy';
import {
  PREVIEW_ACCESS_COOKIE_NAME,
  getPreviewAccessPassword,
  isAllowedPublicBrandImageRequest,
  isDoctorPortraitImageRequest,
  sanitizePreviewRedirectPath,
  verifyPreviewAccessToken,
} from '@/lib/preview/access.server';

export const config = {
  matcher: ['/((?!_next/static/|favicon\\.ico$).*)'],
};

const NO_INDEX_HEADER_VALUE = 'noindex, nofollow';
const NO_STORE_HEADER_VALUE = 'no-store, max-age=0';
const PRIVATE_NO_STORE_HEADER_VALUE = 'private, no-store, max-age=0';

const PUBLIC_MINIMAL_ROUTES = new Set<string>([
  '/preview-access',
  '/api/preview-access',
  '/api/health',
  '/api/revalidate',
  '/robots.txt',
]);

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const urlParams = request.nextUrl.searchParams.getAll('url');

  // Rule 1: Defense in depth for real doctor portrait files (even with active demo session)
  if (
    isDoctorAnonymizationEnabled() &&
    isDoctorPortraitImageRequest(pathname, urlParams)
  ) {
    return new NextResponse(null, {
      status: 404,
      headers: {
        'Cache-Control': NO_STORE_HEADER_VALUE,
        'X-Robots-Tag': NO_INDEX_HEADER_VALUE,
      },
    });
  }

  // Rule 2: Site-wide password gate when DEMO_ACCESS_PASSWORD is set
  const expectedPassword = getPreviewAccessPassword();
  if (!expectedPassword) {
    return NextResponse.next();
  }

  const token = request.cookies.get(PREVIEW_ACCESS_COOKIE_NAME)?.value;
  const hasValidSession = await verifyPreviewAccessToken(
    token,
    expectedPassword,
  );

  if (pathname === '/preview-access' && hasValidSession) {
    const safeTarget = sanitizePreviewRedirectPath(
      request.nextUrl.searchParams.get('next'),
    );
    const redirectResponse = NextResponse.redirect(
      new URL(safeTarget, request.url),
      307,
    );
    redirectResponse.headers.set('Cache-Control', NO_STORE_HEADER_VALUE);
    redirectResponse.headers.set('X-Robots-Tag', NO_INDEX_HEADER_VALUE);
    return redirectResponse;
  }

  const isPublicMinimalPath =
    PUBLIC_MINIMAL_ROUTES.has(pathname) ||
    isAllowedPublicBrandImageRequest(pathname, urlParams);

  if (isPublicMinimalPath) {
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', NO_INDEX_HEADER_VALUE);
    return response;
  }

  if (hasValidSession) {
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', NO_INDEX_HEADER_VALUE);
    response.headers.set('Cache-Control', PRIVATE_NO_STORE_HEADER_VALUE);
    return response;
  }

  if (pathname === '/api' || pathname.startsWith('/api/')) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Preview access required.',
      },
      {
        status: 401,
        headers: {
          'Cache-Control': NO_STORE_HEADER_VALUE,
          'X-Robots-Tag': NO_INDEX_HEADER_VALUE,
        },
      },
    );
  }

  const safeTarget = sanitizePreviewRedirectPath(`${pathname}${search}`);
  const loginUrl = new URL('/preview-access', request.url);
  loginUrl.searchParams.set('next', safeTarget);

  const redirectResponse = NextResponse.redirect(loginUrl, 307);
  redirectResponse.headers.set('Cache-Control', NO_STORE_HEADER_VALUE);
  redirectResponse.headers.set('X-Robots-Tag', NO_INDEX_HEADER_VALUE);
  return redirectResponse;
}
