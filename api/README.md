# API de Mestizo (NestJS)

Backend del prototipo. Primera vez: [4.9](../documentacion/04-evaluacion-pruebas-y-entrega/4.9-manual-instalacion.md). Poner a correr: [4.4](../documentacion/04-evaluacion-pruebas-y-entrega/4.4-despliegue.md) (`./scripts/compose.sh up --build`). Resumen: [3.1](../documentacion/03-ejecucion-y-desarrollo/3.1-entorno-de-desarrollo.md). Camino npm: `cp .env.example .env`, `npm run prisma:migrate`, `npm run prisma:seed`, `npm run start:dev`. Postgres **5433**, `PUERTO=3000`. Sesión: JWT (bcryptjs). Web: cookie `httpOnly` `sid`. Flutter: `{ token, usuario }` y `Authorization: Bearer`. Si hay ambas, `extraerToken` (`src/auth/token.ts`) usa la cookie. El cliente en **5173** llama `/api` (nginx en Compose, o proxy de Vite a `127.0.0.1:3000`). Mapa de módulos: [4.2](../documentacion/04-evaluacion-pruebas-y-entrega/4.2-manual-tecnico.md). Pruebas: [4.1](../documentacion/04-evaluacion-pruebas-y-entrega/4.1-pruebas.md).

Rutas (el cliente web las llama con el prefijo `/api`; Postman apunta a `http://localhost:3000` sin ese prefijo):

| Método | Ruta | HU |
|---|---|---|
| POST | `/auth/registro` | HU-01 |
| POST | `/auth/entrar` · `/auth/salir` | HU-02 |
| GET | `/auth/yo` | HU-02 (200 sin cookie: visitante, no 401) |
| PATCH | `/auth/yo` | Cuenta: nombre, localidad y nombre del hogar |
| GET · POST | `/auth/yo/foto` | Foto de perfil (JPEG/PNG/WebP) |
| GET | `/localidades` | Catálogo de 19 localidades urbanas |
| POST | `/verificaciones` | HU-03 |
| GET | `/verificaciones/mia` | HU-03 |
| GET | `/verificaciones` · `/verificaciones/:id` | HU-04 |
| GET | `/verificaciones/:id/evidencias/:evidenciaId` | HU-04 |
| POST | `/verificaciones/:id/resolver` | HU-04 |
| POST | `/animales` | HU-05 |
| GET | `/animales` · `/animales/:id` | HU-06 |
| GET | `/animales/preguntar?q=` | HU-06. Pública. Declarada **antes** de `/animales/:id`. Solo historias `publicado`; cita ese texto. La raza no entra |
| GET | `/animales/mios` | HU-05 |
| GET | `/animales/:id/fotos/:fotoId` | HU-06 |
| PUT | `/perfil` · GET `/perfil` | HU-07 |
| POST | `/animales/:id/postulaciones` | HU-08 |
| GET | `/postulaciones/mias` | HU-08 |
| GET | `/animales/:id/postulaciones` | HU-09 |
| POST | `/postulaciones/:id/resolver` | HU-09 |
| POST | `/deseos` · GET `/deseos/mios` | HU-10 |
| GET | `/entidades` | Hogares con sello y necesidades pendientes |
| GET | `/entidades/:id` | HU-10, RF-20 (el perfil ya embebe los deseos públicos) |
| POST | `/deseos/:id/reservar` · `/reservas/:id/confirmar` | HU-11 |
| GET | `/reservas/:id/evidencia` | HU-11 |

No hay rutas de recaudo ni de pasarela. Publicar animales o ítems exige sello Nivel 1 o Nivel 2 (`selloPermitePublicar` en `api/src/comun/entidad.ts`).

`GET /animales/preguntar` arma la respuesta en `api/src/animales/rag.ts`: recupera las historias publicadas que más se parecen a la pregunta y cita solo ese texto. No llama a un modelo externo y no cambia el puntaje de las cinco reglas (`api/src/dominio/puntaje.ts`).
