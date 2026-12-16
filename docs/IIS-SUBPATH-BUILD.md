# Build producción bajo subpath (IIS)

Guía para publicar el portal reclutador en una carpeta virtual (ej. `https://sistema-facil.com/via/`), no en la raíz del dominio.

El runtime ya respeta `<base href>` (`/`, `/via/`, `/abcxyz/`, …). El **build** debe generar ese mismo base en el `index.html`. Ese base **no** está en el environment: lo fija el comando (`--base-href=/via/`).

## Configuración que entra en el build

Ubicación: `smart_hire_recruiter_portal/src/environments/environment.production.ts`.

`npm run build` y `npm run build:subpath` usan la configuración `production`. Angular sustituye `environment.ts` por este archivo y **compila estos valores dentro del JavaScript**. Cambiar el archivo después de generar `dist` no tiene efecto: hay que editarlo y volver a construir.

Al mover el API fuera de Railway solo se cambia `apiBaseUrl` (y `azure.redirectUri` si el SSO está activo). El resto se deja como está.

```ts
// smart_hire_recruiter_portal/src/environments/environment.production.ts
export const environment = {
  production: true,

  // Única URL del backend. La consumen ApiClientService.apiUrl() y el WebSocket
  // (`${apiBaseUrl}/ws/notifications`). Hoy apunta a Railway.
  // Otro servidor: esquema + host + context path, sin barra final
  // (las rutas se concatenan como /api/v1/...).
  // Ejemplo: 'https://api.otro-servidor.com/smart_hire_api'
  apiBaseUrl: 'https://smarthire-backend-production-15bd.up.railway.app/smart_hire_api',

  // Header HTTP `applicationId` en las llamadas de ApiClientService.
  // El API lo exige en HeadersDto; no lo contrasta con una lista ni identifica el servidor.
  // El login por usuario y contraseña no lo envía. Dejar 'smart-hire'.
  applicationId: 'smart-hire',

  // Empresa por defecto mientras no hay sesión (TenantContextService) y al cerrar sesión.
  // Tras el login, la empresa activa es la que devuelve el API (sessionStorage `sh_company_id`)
  // y viaja en el header `companyId`, que el API sí exige.
  // El login por contraseña no usa este valor. Sí el intercambio SSO y, si el usuario es
  // administrador global, la empresa inicial de la sesión.
  // Dejar 1 si en esa base la empresa de arranque es la 1.
  companyId: 1,

  // Ningún servicio lee esta propiedad. El idioma de arranque está fijo en
  // src/app/core/services/locale.service.ts (`DEFAULT_LOGIN_LOCALE = 'es-MX'`).
  // El header `language` sale de ese servicio o de la preferencia de sesión.
  // Cambiarlo aquí no cambia el idioma del portal.
  defaultLocale: 'es-MX',

  azure: {
    // SSO apagado. Si pasa a true, completar tenantId, clientId y redirectUri.
    enabled: false,
    // Directory (tenant) ID de Azure AD. Solo si enabled es true.
    tenantId: '',
    // Application (client) ID del registro de la app. Solo si enabled es true.
    clientId: '',
    // URL pública del portal, con el subpath. La consume msal.config.ts.
    // El logout sustituye `/auth/callback` por `/login` sobre esta misma cadena.
    // Ejemplo IIS: 'https://sistema-facil.com/via/auth/callback'
    redirectUri: 'https://smarthire-production-504c.up.railway.app/auth/callback',
  },
};
```

`environment.ts` y `environment.remote.ts` no entran en el artefacto de IIS:

| Archivo | Cuándo se usa | API |
|---|---|---|
| `environment.ts` | `npm run start:local` (:4200) | `http://localhost:8080/smart_hire_api` |
| `environment.remote.ts` | `npm run start:remote` (:4300) | Railway, vía proxy local (`/smart_hire_api`) |
| `environment.production.ts` | `npm run build` y `build:subpath` | El valor de `apiBaseUrl` de ese archivo |

### CORS en el API

El navegador llama al API desde el origen del portal (esquema + host + puerto, **sin** el subpath). Si el portal queda en `https://sistema-facil.com/via/`, el origen es `https://sistema-facil.com`.

En el servidor del API, `CORS_ALLOWED_ORIGINS` debe incluir ese origen. Con perfil `prod` el default solo cubre `localhost`; si la variable no está definida, el portal en IIS recibe error de CORS. El WebSocket de notificaciones usa la misma `apiBaseUrl` (`/ws/notifications`).

### Azure (solo si `azure.enabled` es `true`)

Hoy está en `false`. Si se activa SSO, `azure.redirectUri` tiene que ser la URL pública del portal **con** el subpath, por ejemplo `https://sistema-facil.com/via/auth/callback`. El logout deriva `/login` a partir de esa misma cadena. `tenantId` y `clientId` salen del registro de la aplicación en Azure AD; no del servidor del API.

## 1. Ir al repo

```powershell
cd "D:\TRABAJO\Btech Engels\PROYECTO SMART HIRE\REPO\smart_hire_recruiter_portal"
```

```bash
cd smart_hire_recruiter_portal
```

## 2. Limpiar `dist` (recomendado)

Evita mezclar un build anterior con base `/` y uno nuevo con `/via/`.

**PowerShell:**

```powershell
Remove-Item -Recurse -Force .\dist -ErrorAction SilentlyContinue
```

**CMD:**

```bat
rmdir /s /q dist
```

**Bash:**

```bash
rm -rf dist
```

## 3. Build para `/via/` (elige una opción)

### Opción A — Script (recomendado)

Hace `ng build --base-href=/via/` + `postbuild-i18n.js /via/` en un solo paso:

```powershell
npm run build:subpath -- /via/
```

```bash
npm run build:subpath -- /via/
```

### Opción B — Comandos manuales (equivalente)

```powershell
npx ng build --configuration=production --base-href=/via/
node scripts/postbuild-i18n.js /via/
```

```bash
npx ng build --configuration=production --base-href=/via/
node scripts/postbuild-i18n.js /via/
```

> **Importante:** solo el `ng build --base-href=/via/` **no basta**. Sin el postbuild, i18n no deja el `index.html` en la raíz de `browser/` y el base puede quedar incorrecto. Si corres el postbuild **sin** `/via/`, reescribe el base a `/`.

### Variable de entorno (alternativa al argumento)

**PowerShell:**

```powershell
npx ng build --configuration=production --base-href=/via/
$env:DEPLOY_BASE_HREF = "/via/"
node scripts/postbuild-i18n.js
```

**Bash:**

```bash
npx ng build --configuration=production --base-href=/via/
DEPLOY_BASE_HREF=/via/ node scripts/postbuild-i18n.js
```

## 4. Verificar el base

Abrir:

`dist/smarthire-recruiter-portal/browser/index.html`

Debe contener:

```html
<base href="/via/">
```

## 5. Publicar en IIS

Copiar el contenido de:

```text
dist/smarthire-recruiter-portal/browser/
```

a la carpeta física de la aplicación virtual `/via/` (URL Rewrite SPA → `index.html`).

Tras login debe navegar a `/via/home` (no quedarse en `/via/login` ni saltar a `/home` en la raíz).

## Otros subpaths

Mismo flujo; cambia solo el path:

```powershell
Remove-Item -Recurse -Force .\dist -ErrorAction SilentlyContinue
npm run build:subpath -- /abcxyz/
```

```bash
rm -rf dist
npm run build:subpath -- /mi-portal/
```

| Destino URL | Comando |
|---|---|
| `https://dominio/` | `npm run build` (base `/`) |
| `https://dominio/via/` | `npm run build:subpath -- /via/` |
| `https://dominio/abcxyz/` | `npm run build:subpath -- /abcxyz/` |

## Secuencia completa de ejemplo (PowerShell + `/via/`)

```powershell
cd "D:\TRABAJO\Btech Engels\PROYECTO SMART HIRE\REPO\smart_hire_recruiter_portal"
# Si el API no es Railway: editar apiBaseUrl en src\environments\environment.production.ts
Remove-Item -Recurse -Force .\dist -ErrorAction SilentlyContinue
npm run build:subpath -- /via/
# Revisar: dist\smarthire-recruiter-portal\browser\index.html → <base href="/via/">
# Revisar: el JS de dist contiene el host de apiBaseUrl (no el de Railway, si se cambió)
# Copiar browser\* a la carpeta IIS de /via/
# En el API: CORS_ALLOWED_ORIGINS incluye el origen público del portal
```

## Referencias

- Issue: AVV-857 / GitHub #764
- PR: https://github.com/avaldesv/SmartHire/pull/765
- Scripts: `scripts/build-subpath.js`, `scripts/postbuild-i18n.js`
- Runtime: `src/app/core/services/locale.service.ts` (`appPath` / `normalizeAppPath`)
