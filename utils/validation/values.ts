export type Decoder<T> = (value: unknown) => T;
export class InvalidData extends Error {
  constructor() { super('El servidor devolvió datos con un formato inesperado.'); }
}
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function record(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) throw new InvalidData();
  return value;
}
export function text(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new InvalidData();
  return value;
}
export function string(value: unknown): string {
  if (typeof value !== 'string') throw new InvalidData();
  return value;
}
export function optionalText(value: unknown): string | undefined {
  return value == null ? undefined : string(value);
}
export function boolean(value: unknown): boolean {
  if (typeof value !== 'boolean') throw new InvalidData();
  return value;
}
export function optionalBoolean(value: unknown): boolean | undefined {
  return value == null ? undefined : boolean(value);
}
export function count(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) throw new InvalidData();
  return value;
}
export function arrayOf<T>(decode: Decoder<T>): Decoder<T[]> {
  return value => {
    if (!Array.isArray(value)) throw new InvalidData();
    return value.map(item => decode(item));
  };
}
/** Successful commands have no consumed response fields, including JSON acknowledgments. */
export function completed(_value: unknown): void {}
