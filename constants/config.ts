export const config = {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://api.edunova.example.com/api',
  accessPolling: { initialDelay: 2500, interval: 4000, offlineRetries: 3 },
  limits: { nationalId: 8, phone: 9, pin: 4, title: 150, message: 2000, note: 500, deviceName: 100, response: 20 },
  evidenceTypes: ['application/pdf', 'image/jpeg', 'image/png'],
} as const;
