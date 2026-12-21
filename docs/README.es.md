# Educom · vg-mobile-notifications

Aplicación Android/iOS para apoderados de EduNova, desarrollada con React Native,
TypeScript y Expo SDK 58. La rama `develop` contiene la app nueva. La versión
anterior está disponible en `archive/flutter`.

## Ejecutar

Requisitos: Node.js 24.12 o posterior, JDK 17 o 21, Android SDK y, para iOS,
Xcode 26.2 o posterior y CocoaPods en macOS.

```bash
npm ci
npm run check
npm test
npm run android
```

En macOS, `npm run ios` genera y ejecuta la app para iOS. Los proyectos nativos
se generan con Expo Prebuild. Para regenerar después de cambiar plugins o
configuración, usa `npx expo prebuild --clean`. GitLab CI genera una APK de
depuración. Para usarla durante desarrollo, inicia Metro con `npm start`.
El splash, SecureStore y los adjuntos requieren una compilación nativa de Educom.

La app apunta al gateway de EduNova. Para apuntar a QA, copia `.env.example`
como `.env.local` y cambia `EXPO_PUBLIC_API_BASE_URL` por la URL HTTPS del gateway
con su prefijo `/api`. Las variables `EXPO_PUBLIC_*` son públicas.

## Funciones

- Alta por DNI y celular, aprobación del colegio, PIN local y renovación de sesión.
- Bandeja, contador, historial, confirmaciones y sincronización de lecturas sin conexión.
- Conversaciones con contexto de la institución y los estudiantes, mensajes, fijado,
  edición, borrado lógico, restauración y opción de deshacer.
- Resumen de asistencia y justificaciones con foto, cámara o PDF.
- Perfil, sesiones y dispositivos.

Esta migración conserva el contrato móvil publicado por Notifications. La
autenticación con Keycloak requiere el contrato móvil del equipo y una prueba
integrada en QA. Los tokens y el PIN se guardan en SecureStore. Los datos guardados
sin conexión se aíslan por usuario y tenant o por sesión cuando el token no
incluye tenant.

## Avisos

La bandeja se actualiza al abrir Educom, volver a la aplicación o actualizar la lista.

## Actualizar una instalación

El identificador sigue siendo `com.edunova.educom`, con versión 1.2.1 y código 9.
Para distribuir la actualización, utiliza la firma de publicación original y
verifica que el código supere al instalado. Los usuarios vuelven a solicitar
acceso y configuran su PIN con el almacenamiento de React Native.

## Estructura y navegación

- `app/`: rutas de Expo Router; `_layout.tsx` monta los proveedores y protege el acceso.
- `app/(tabs)/`: Bandeja, Chat, Historial, Faltas y Cuenta, con su propio layout.
- `app/login.tsx`, `app/register.tsx` y `app/pin.tsx`: acceso institucional y desbloqueo local.
- `app/conversation/`, `app/notice/`, `app/history/` y `app/justification/`: rutas de detalle.
- `components/common/`: controles compartidos, uno por archivo, con `index.ts`.
- `components/ui/`: componentes visuales del perfil y su barrel.
- `screens/`: formularios y vistas de cada funcionalidad, consumidos por las rutas.
- `services/`: transporte, sesión, caché y operaciones por recurso en archivos `*.service.ts`.
- `store/auth.store.tsx`: Context global de identidad, PIN, renovación, expiración y cierre.
- `store/resources.store.tsx`: Context de recursos y selección temporal, aislado por sesión.
- `types/`: contratos `*.types.ts` y barrel de tipos.
- `hooks/use-*.ts`: flujos de cada funcionalidad; acceso y sondeo, PIN, cuenta,
  conversaciones, mensajes, asistencia, evidencias y justificaciones.
- `hooks/use-load.ts`: carga, error, desconexión, reintento y descarte de respuestas antiguas.
- `constants/colors.ts`: paleta compartida.
- `constants/config.ts`: URL pública del gateway, tiempos de sondeo y límites de formularios.
- `constants/theme.ts`: tipografía, espaciado y bordes usados por `constants/styles.ts`.
- `utils/storage.ts`: SecureStore, PIN y almacenamiento aislado por sesión.
- `utils/validators.ts`: validaciones de DNI, celular, PIN, texto y evidencias.
- `utils/format.ts`: formato de fechas y errores legibles.
- `utils/validation/`: decodificadores de respuestas HTTP y datos guardados.
- `utils/cache.ts`: almacenamiento validado e invalidación de operaciones antiguas.
- `assets/images/`: ícono, logotipo del splash y fondo de introducción.
- `expo-env.d.ts`: declaraciones de Expo; las rutas tipadas se generan bajo `.expo/`.

La entrada es `expo-router/entry`. Las rutas y pantallas componen controles y consumen hooks: no ejecutan peticiones,
sondeo, selección de archivos ni mutaciones directamente. Los hooks coordinan los
servicios y sus reglas, y el servidor sigue siendo la autoridad de permisos y propiedad.

Una sesión restaurada requiere PIN antes de
abrir las rutas privadas. Las pantallas de detalle no incluyen datos personales
serializados en la URL. Los avisos, registros de historial y faltas se abren desde
su lista; si se abre su enlace sin una selección vigente, se solicita volver a
seleccionarlos. Los identificadores de conversaciones se validan antes de consultarlos.

Una renovación rechazada con 401 invalida la identidad y bloquea las rutas privadas.
Antes de volver a acceso se borran las credenciales y la caché del usuario e institución.
Los manejadores antiguos de caché quedan invalidados para que una respuesta tardía
no vuelva a guardar esos datos. Si falla la limpieza, se mantiene la pantalla de
limpieza con una opción para reintentar. El cierre explícito aplica la misma protección.

La configuración de splash declara imagen, color y ajuste, y el plugin
`expo-splash-screen` genera la integración nativa para Android e iOS.
Los estados vacíos y sin conexión se muestran también en cuenta, asistencia y chats.
Una indisponibilidad del servidor se informa como error del servicio, sin afirmar
que el teléfono perdió internet. La bandeja y el historial conservan su caché.

`npm test` ejecuta pruebas de contratos, recuperación de conexión, aislamiento de
caché, respuestas tardías y navegación protegida con Expo Router. Estas últimas
verifican PIN, bloqueo, cierre y expiración durante la limpieza; `npm run check` mantiene TypeScript estricto.
La comprobación de teclado y splash en un dispositivo requiere instalar una
compilación nueva: una exportación JavaScript no sustituye esa prueba nativa.

Las colecciones de bandeja, historial, conversaciones, mensajes, sesiones, dispositivos,
asistencia, faltas, justificaciones y participantes utilizan `FlatList` mediante
`ListScreen`. Cada participante y cada hijo tiene su propia fila con clave estable;
las listas no se anidan dentro del `ScrollView` de los formularios. Los borradores
y estados de edición permanecen en hooks al desmontarse filas fuera de la ventana.
Se conservan paginación, actualización manual, reintentos y estados sin conexión.
Las pruebas comprueban una colección de 1 000 filas sin montarla completa; la
fluidez y el teclado deben verificarse además en un dispositivo Android/iOS.

## Naming and build profiles

Utilities use simple kebab-case filenames (`cache.ts`, `format.ts`, `list.ts`,
`routes.ts`, `validation/responses.ts`, `validation/values.ts`). The required
entry files are `utils/storage.ts` and `utils/validators.ts`; they contain the
actual implementations. Component filenames keep `.component.tsx`. This avoids
introducing an unsupported `.utils.ts` suffix or duplicate alias-only files.

Application models use English properties. Response decoders map the backend's
Spanish JSON keys explicitly at the API boundary through English-named wire maps;
request bodies retain quoted wire keys. The naming test treats quoted examples
as data and rejects matching TypeScript identifier nodes, including in tests. Cached inbox/history readers accept both previous wire-shaped records
and current English application records so offline data is not lost on upgrade.

`eas.json` conserva el perfil de producción para generar un Android App Bundle.
Usa la API HTTPS del servidor de despliegue y las variables públicas `EXPO_PUBLIC_API_BASE_URL`
y `EXPO_PUBLIC_APP_ENV`. La firma y el acceso a EAS se configuran fuera del repositorio.

```bash
eas build --platform android --profile production
```

El pipeline de Android usa `expo prebuild` y Gradle, sin depender de perfiles EAS
internos. Los paquetes APK, AAB e IPA y las carpetas nativas generadas están
excluidos de Git. Para obtener un APK con el SDK y JDK configurados:

```bash
npx expo prebuild --platform android --no-install
cd android
./gradlew :app:assembleRelease
```

The Expo splash configuration and the React Native theme share
`colors.introBackground` from `constants/colors.ts`, including the splash plugin
and its dark variant. App configuration contains no separate hexadecimal palette.

### Solicitudes de acceso protegidas

La solicitud inicial devuelve una `requestProof` que se conserva en el estado de
la pantalla, junto con su `requestId`. Las consultas de estado y el ingreso la
envían en `X-Mobile-Access-Proof`. La prueba no se escribe en URLs, logs, AsyncStorage
ni SecureStore. Reiniciar o abandonar la solicitud descarta ese estado; se debe
crear otra solicitud. La aprobación del responsable continúa siendo obligatoria.
El servidor valida propietario, instalación, expiración y canje de un solo uso.
Esta versión debe acompañar al backend que exige la prueba; un APK anterior no
puede consultar ni redimir las nuevas solicitudes sin ella.
