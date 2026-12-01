'use client';

import { useMemo } from 'react';
import { NextStudio } from 'next-sanity/studio';
import { createSanityConfig } from '@/sanity/config';

export function StudioClient() {
  const config = useMemo(() => createSanityConfig(), []);

  if (!config) {
    return null;
  }

  return <NextStudio config={config} />;
}
