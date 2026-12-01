import { NextResponse } from 'next/server';
import { isSanityConfigured } from '@/sanity/env';

export const dynamic = 'force-dynamic';

export interface HealthCheckResponse {
  readonly status: 'ok';
  readonly cmsConfigured: boolean;
}

export async function GET(): Promise<NextResponse<HealthCheckResponse>> {
  const payload: HealthCheckResponse = {
    status: 'ok',
    cmsConfigured: isSanityConfigured(),
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
