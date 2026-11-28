# Lab 01 — API HTTP base: método, recurso, status y Content-Type

> **Desafío:** diseñar una API de notas con 5 endpoints. Para cada uno se define el método, la ruta, el status exitoso, dos errores esperados y el `Content-Type` de entrada y salida.

Este lab fija el contrato HTTP antes de incorporar JWT, roles y persistencia. La implementación usa Node.js y Express, pero conserva datos temporales en memoria.

## API de notas

| Método | Ruta | Intención | Status exitoso | Errores esperados | Content-Type (Req / Res) |
|---|---|---|---|---|---|
| `GET` | `/notes` | Listar todas las notas, con paginación o filtros opcionales | `200 OK` | `400 Bad Request` por query params inválidos; `401 Unauthorized` si no hay token | Req: N/A / Res: `application/json` |
| `POST` | `/notes` | Crear una nueva nota | `201 Created` | `400 Bad Request` por JSON malformado o falta de `title`; `415 Unsupported Media Type` si no se envía JSON | Req: `application/json` / Res: `application/json` |
| `GET` | `/notes/{id}` | Obtener el detalle de una nota | `200 OK` | `400 Bad Request` si el ID tiene formato inválido; `404 Not Found` si la nota no existe | Req: N/A / Res: `application/json` |
| `PATCH` | `/notes/{id}` | Modificar parcialmente una nota | `200 OK` | `400 Bad Request` por body vacío o tipo inválido; `403 Forbidden` si no es el dueño o `404 Not Found` si no existe | Req: `application/json` / Res: `application/json` |
| `DELETE` | `/notes/{id}` | Eliminar una nota existente | `204 No Content` | `403 Forbidden` si es una nota ajena; `404 Not Found` si ya fue borrada o no existe | Req: N/A / Res: sin body; `Content-Length: 0` |

## Por qué se diseña así

### Semántica de métodos

Se usan métodos HTTP estándar sobre el sustantivo plural `/notes`, en lugar de rutas basadas en acciones como `POST /do-action`. Los clientes y los proxies pueden reconocer mejor qué operaciones son seguras para cachear (`GET`) y cuáles modifican estado (`POST`, `PATCH`, `DELETE`).

### `PATCH` en lugar de `PUT`

Una edición suele modificar solo un campo, por ejemplo el título. `PATCH` representa una modificación parcial; `PUT` se usa conceptualmente para reemplazar el recurso completo.

### Diferencia entre `201`, `200` y `204`

- `201 Created` indica que se creó un recurso nuevo. Puede incluir `Location: /notes/{id}` y el objeto creado.
- `200 OK` indica que una consulta o modificación parcial terminó correctamente y devuelve representación.
- `204 No Content` indica éxito sin cuerpo, por lo que es apropiado para `DELETE`.

### `401`, `403` y `404`

- `401 Unauthorized`: el cliente no presentó identidad válida o no presentó autenticación.
- `403 Forbidden`: el cliente está identificado, pero no tiene permisos sobre el recurso.
- `404 Not Found`: el recurso no existe o, en una API privada, se usa para no revelar si un ID ajeno existe.

## Implementación

La API usa Node.js y Express con datos en memoria. No incluye autenticación, autorización ni base de datos; esas responsabilidades se incorporarán en labs posteriores.

### Archivos principales

- `server.js`: inicia el servidor HTTP.
- `app.js`: configura Express y los cinco endpoints.
- `test/app.test.js`: verifica status, headers, body y respuestas sin contenido.

### Ejecutar

```bash
npm install
npm start
```

El servidor queda disponible en `http://localhost:3000`.

Para desarrollo automático al guardar cambios:

```bash
npm run dev
```

### Ejecutar pruebas

```bash
npm test
```

### Validación manual con `curl -i`

Listar notas:

```bash
curl -i http://localhost:3000/notes
```

Crear una nota:

```bash
curl -i -X POST http://localhost:3000/notes \
  -H 'Content-Type: application/json' \
  -d '{"title":"Nueva nota","content":"Contenido"}'
```

Modificar una nota:

```bash
curl -i -X PATCH http://localhost:3000/notes/1 \
  -H 'Content-Type: application/json' \
  -d '{"title":"Título actualizado"}'
```

Eliminar una nota:

```bash
curl -i -X DELETE http://localhost:3000/notes/1
```

Intentar enviar texto plano:

```bash
curl -i -X POST http://localhost:3000/notes \
  -H 'Content-Type: text/plain' \
  -d 'texto sin JSON'
```

Debe devolver `415 Unsupported Media Type`.

## Alcance de este lab

Implementado:

- Los cinco endpoints definidos en la matriz.
- Responses JSON y headers HTTP.
- Validación básica de JSON, ID y campos.
- `204 No Content` sin body al eliminar.
- Header `Location` al crear una nota.
- Pruebas HTTP con Node Test Runner y Supertest.

Aún fuera de alcance:

- JWT y autenticación.
- Roles y autorización: `401` y `403` quedan documentados para labs posteriores.
- Persistencia en una base de datos.
- Paginación real y filtros avanzados.

## Resumen

Se implementó el contrato HTTP de una API de notas con cinco endpoints usando Node.js y Express, con datos temporales en memoria.
Las respuestas, headers, errores y ausencia de body quedaron verificadas con pruebas HTTP automatizadas y pueden validarse manualmente con `curl -i`.
