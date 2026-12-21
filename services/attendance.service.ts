import * as decode from '../utils/validation/responses.ts';
import type { Request } from './http.service.ts';
export function attendanceApi(request: Request) {
  const mobile = '/v1/mobile';
  return {
    attendance: (startDate: string, endDate: string) => request(`${mobile}/attendances/summary`, decode.arrayOf(decode.attendance), { query: { startDate, endDate } }),

  };
}
