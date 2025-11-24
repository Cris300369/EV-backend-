# Inventario + Movimientos - Backend (TI3041 Ev.3)

Proyecto backend listo para GitHub, implementado en Node.js + Express y MySQL.

## Requerimientos (local)
- Node.js 18+ and npm
- MySQL server

## Instalación
1. Clona o descarga este proyecto.
2. Copia `.env.example` a `.env` y completa las variables.
3. Ejecuta `npm install`.
4. Crea la base de datos MySQL (puedes usar el script `db/init.sql`).
   ```sql
   -- example:
   CREATE DATABASE inventario_db;
   ```
   Luego ejecuta las tablas desde `db/init.sql`.
5. Ejecuta `npm run dev` para desarrollo.

## Endpoints principales
- `POST /api/auth/register` - registrar usuario (email, password)
- `POST /api/auth/login` - iniciar sesión (email, password)
- `POST /api/auth/logout` - cerrar sesión
- `GET /api/products` - listar productos
- `POST /api/products` - crear producto
- `GET /api/products/:id` - ver producto
- `PUT /api/products/:id` - actualizar producto
- `DELETE /api/products/:id` - eliminar producto
- `GET /api/movements` - listar movimientos
- `POST /api/movements` - crear movimiento (entrada/salida)

## Notas de seguridad implementadas
- Contraseñas con `bcrypt` (hash + salt)
- Sesiones con `express-session` y almacenamiento en MySQL
- Validación de datos con `joi`
- Helmet para cabeceras de seguridad
- Manejo básico de errores

## Recomendaciones para entregar a GitHub
- Realiza al menos 4 commits que muestren progreso (init, auth, products, movements).
- Completa `README.md` con capturas y explicación de tu modelo (si el profesor lo pide).

