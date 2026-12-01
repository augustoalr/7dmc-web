import { revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { parseBody } from 'next-sanity/webhook';
import {
  resolveRevalidationTargets,
  type RevalidateWebhookPayload,
} from '@/lib/cms/revalidation';
import { getSanityRevalidateSecret } from '@/sanity/env.server';

export async function POST(req: NextRequest) {
  const secret = getSanityRevalidateSecret();
  if (!secret) {
    return NextResponse.json(
      {
        revalidated: false,
        error: 'Revalidation service is not configured.',
      },
      { status: 500 },
    );
  }

  let isValidSignature: boolean | null;
  let body: RevalidateWebhookPayload | null;

  try {
    const parsed = await parseBody<RevalidateWebhookPayload>(
      req,
      secret,
      false,
    );
    isValidSignature = parsed.isValidSignature;
    body = parsed.body;
  } catch {
    return NextResponse.json(
      {
        revalidated: false,
        error: 'Invalid webhook payload.',
      },
      { status: 400 },
    );
  }

  if (isValidSignature !== true) {
    return NextResponse.json(
      {
        revalidated: false,
        error: 'Invalid webhook signature.',
      },
      { status: 401 },
    );
  }

  const target = resolveRevalidationTargets(body);
  if (!target.ok) {
    return NextResponse.json(
      {
        revalidated: false,
        error: 'Unsupported document type or invalid slug.',
      },
      { status: 400 },
    );
  }

  try {
    for (const tag of target.tags) {
      revalidateTag(tag, 'max');
    }
  } catch {
    return NextResponse.json(
      {
        revalidated: false,
        error: 'Unable to complete revalidation.',
      },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      revalidated: true,
      type: target.type,
      tags: target.tags,
    },
    { status: 200 },
  );
}
