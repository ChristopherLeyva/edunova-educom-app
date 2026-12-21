export type RouteStage = 'loading' | 'intro' | 'access' | 'pin' | 'ready' | 'cleaning';
export function landingRoute(stage: RouteStage, firstAccess = false) {
  if (stage === 'ready') return '/(tabs)' as const;
  if (stage === 'pin') return '/pin' as const;
  if (stage === 'cleaning') return '/session-cleanup' as const;
  if (stage === 'access') return firstAccess ? '/register' as const : '/login' as const;
  return '/' as const;
}
export function resourceId(value: string | string[] | undefined): string | undefined {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
    && value !== '00000000-0000-0000-0000-000000000000' ? value : undefined;
}

export function attendanceId(value: string | string[] | undefined): number | undefined {
  if (typeof value !== 'string' || !/^[1-9][0-9]*$/.test(value)) return undefined;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : undefined;
}
