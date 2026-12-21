import { Api, ApiError } from './api.service.ts';
import { InvalidData, type Decoder } from '../utils/validation/values.ts';
export function createRequest(api: Api, userId: string) {
  const epoch = api.epoch;
  return async function request<T>(path: string, validate: Decoder<T>, options?: Parameters<Api['request']>[1]): Promise<T> {
    if (userId && epoch !== api.epoch) throw new ApiError(409, 'La sesión cambió. Abre la pantalla nuevamente.');
    const value = await api.request(path, options);
    try { return validate(value); }
    catch (error) {
      if (error instanceof InvalidData) throw new ApiError(500, error.message);
      throw error;
    }
  }
}
export type Request = ReturnType<typeof createRequest>;
