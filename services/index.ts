import type { Api } from './api.service.ts';
import { createRequest } from './http.service.ts';
import { authApi } from './auth.service.ts';
import { notificationApi } from './notification.service.ts';
import { conversationApi } from './conversation.service.ts';
import { messageApi } from './message.service.ts';
import { attendanceApi } from './attendance.service.ts';
import { justificationApi } from './justification.service.ts';
import { sessionApi } from './session.service.ts';
import { deviceApi } from './device.service.ts';
export { notificationService } from './inbox.service.ts';
export function client(api: Api, userId = '') {
  const request = createRequest(api, userId);
  return {
    ...authApi(request),
    ...notificationApi(request, userId),
    ...conversationApi(request, userId),
    ...messageApi(request, userId),
    ...attendanceApi(request),
    ...justificationApi(request),
    ...sessionApi(request),
    ...deviceApi(request),
  };
}
