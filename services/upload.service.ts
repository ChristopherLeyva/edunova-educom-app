import { File } from 'expo-file-system';
import type { Upload } from '../types/index.ts';
/** Expo's File implements Blob; no URI-shaped object is disguised as a Blob. */
export async function uploadBlob(file: Upload): Promise<Blob> {
  if (!/^(file|content):\/\//.test(file.uri) || !file.name.trim()
      || !['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
    throw new Error('Selecciona una foto o un PDF válido del dispositivo.');
  }
  const source = new File(file.uri);
  if (!source.exists || source.size <= 0 || source.size > 10 * 1024 * 1024) {
    throw new Error('El archivo debe existir y pesar como máximo 10 MB.');
  }
  return source.slice(0, source.size, file.type);
}
