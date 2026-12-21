import * as decode from '../utils/validation/responses.ts';
import type { Request } from './http.service.ts';
import type { Upload } from '../types/index.ts';
export function justificationApi(request: Request) {
  const mobile = '/v1/mobile';
  const justificationPath = (id: string) => `${mobile}/justifications/${encodeURIComponent(id)}`;
  return {
    absences: () => request(`${mobile}/justifications/absences`, decode.arrayOf(decode.absence)),
    justifications: () => request(`${mobile}/justifications/my`, decode.arrayOf(decode.justification)),
    pending: () => request(`${mobile}/justifications/pending`, decode.arrayOf(decode.justification)),
    decideRequest: (id: string, approve: boolean, reason: string) =>
      request(`${justificationPath(id)}/${approve ? 'approve' : 'reject'}`, decode.completed, { method: 'POST', body: approve ? undefined : { 'motivo': reason } }),
    upload: async (file: Upload) => {
      const form = new FormData();
      const { uploadBlob } = await import('./upload.service.ts');
      form.append('file', await uploadBlob(file), file.name);
      return request(`${mobile}/justifications/evidence`, decode.upload, { method: 'POST', body: form, timeout: 60000 });
    },
    justify: (attendanceId: number, note: string, evidenceUrl: string) => request(`${mobile}/justifications`, decode.justification, {
      method: 'POST', body: { attendanceId, 'nota': note, 'fotoUrl': evidenceUrl },
    }),

  };
}
