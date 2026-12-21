import type { NextRequest } from 'next/server';
import {
  handlePreviewAccessDelete,
  handlePreviewAccessPost,
} from '@/lib/preview/handler.server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  return handlePreviewAccessPost(req);
}

export async function DELETE() {
  return handlePreviewAccessDelete();
}
