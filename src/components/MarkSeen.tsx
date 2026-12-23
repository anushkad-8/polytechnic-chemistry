'use client';

import { useEffect } from 'react';
import { markNotificationsSeen } from '@/app/(app)/actions';

export default function MarkSeen({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (enabled) void markNotificationsSeen();
  }, [enabled]);
  return null;
}
