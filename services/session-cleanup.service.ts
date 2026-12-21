/** Never report cleanup complete if either credentials or scoped offline data remain. */
export async function finishSessionCleanup(credentialsCleared: Promise<void>, clearCache: () => Promise<void>) {
  const results = await Promise.allSettled([credentialsCleared, Promise.resolve().then(clearCache)]);
  if (results.some(result => result.status === 'rejected')) {
    throw new Error('No se pudo limpiar el acceso guardado. Reintenta para continuar.');
  }
}
