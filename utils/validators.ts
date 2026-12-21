import { config } from '../constants/config.ts';
import type { AccessRequest, Upload } from '../types/index.ts';
export const digitsOnly = (value: string) => value.replace(/\D/g, '');
export function validateAccess(nationalId: string, phone: string) {
  if (!/^\d{8}$/.test(nationalId)) throw new Error('El DNI debe tener ocho dígitos.');
  if (!/^9\d{8}$/.test(phone)) throw new Error('Ingresa un celular peruano de nueve dígitos.');
}
export function accessState(value: AccessRequest) {
  const status = value.status?.toUpperCase();
  if (!value.requestId || !['PENDING', 'APPROVED', 'REJECTED', 'EXPIRED'].includes(status)) {
    throw new Error('El colegio no confirmó la solicitud.');
  }
  return { ...value, status };
}
export function requiredText(value: string, max: number, label: string) {
  const normalizedValue = value.trim();
  if (!normalizedValue || normalizedValue.length > max) throw new Error(`${label} es obligatorio y no puede superar ${max} caracteres.`);
  return normalizedValue;
}
export function validatePin(pin: string, confirmation?: string) {
  if (!/^\d{4}$/.test(pin)) throw new Error('El PIN debe tener cuatro dígitos.');
  if (confirmation !== undefined && pin !== confirmation) throw new Error('Los PIN no coinciden.');
}
export function validateEvidence(file: Upload) {
  if (!file.uri || !file.name || !config.evidenceTypes.some(type => type === file.type)) {
    throw new Error('Selecciona una evidencia PDF, JPEG o PNG.');
  }
  return file;
}
export function secureEvidenceUrl(value: string) {
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; }
  catch { return false; }
}
