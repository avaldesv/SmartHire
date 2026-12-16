# smart_hire_recruiter_portal — AGENTS.md

Leer el mapa de los 4 repos en `../AGENTS.md`. Este archivo aplica **solo** cuando la tarea toca el portal reclutador.

## Proyecto

SPA interna (Smart Hire Pro). Angular **19**, Material/CDK, standalone + lazy features. Auth: JWT y MSAL (Azure). RBAC: `authGuard` + `permissionGuard`. API: `/smart_hire_api` (local `:8080` o Railway vía proxy). i18n: origen `es-MX`, `es-ES`, `en-US`.

Features: `auth`, `home`, `positions`, `candidates`, `selection`, `questionnaires`, `tracking`, `reports`, `settings`, `notifications`, `candidate-accounts`. Queda mock residual (`src/app/mock/`); no usarlo si ya existe cliente HTTP.

## Comandos

```bash
npm install
npm run start:local          # :4200 + API local
npm run start:remote         # :4300 + API Railway
npm run start:es-MX | start:es-ES | start:en-US
npm run build
npm test
```

Git: `dev` → `feature/AVV-xxx_...` → PR `--base dev` (el default de GitHub puede ser `main`: cambiarlo).

## Estilo

TypeScript estricto; identificadores en inglés; UI vía i18n, no strings sueltos en features nuevas. Selectores `sh-`. `inject()` en servicios. Tablas: headers en negrita (regla frontend). Listas admin: header + filtros card + tabla. Detalle: `.cursor/rules/frontend-angular.mdc`.

## Reglas

- No asumir datos mock como contrato de API.
- No OnPush/MSAL extra salvo que la tarea lo pida; no `any`.
- Si consume API nueva: headers `CompanyId`, `language`, `authorization` como el backend.
- Cambio de UI: verificar el flujo (no solo un screenshot).

## Al terminar

`npm run build` sin errores. Comentario GitHub: resumen, ruta(s) a probar, método/ruta API si aplica. PR → `dev`. No cerrar issue hasta aprobación PO. Si el cambio depende de API/esquema: PRs en ese orden.
