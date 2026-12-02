import type { NextRequest } from 'next/server';
import { handleAppointmentPost } from '@/lib/booking/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  return handleAppointmentPost(req);
}
