import { fetch } from 'expo/fetch';
import type { Transport } from './api.service.ts';
/** Native Expo transport supports File/Blob multipart without URI-object assertions. */
export const nativeTransport: Transport = (url, options) => fetch(url, options);
