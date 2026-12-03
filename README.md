# 🍦 Heladería NOVA

Bienvenido al repositorio del sistema de gestión para la heladería **NOVA**. El proyecto digitaliza procesos internos del negocio y facilita el control de inventario, productos, ventas, compras, clientes y personal.

## 🧊 Descripción del negocio

Heladería NOVA es un punto de venta (POS) web. El sistema ayuda a organizar la operación diaria y proporciona información para tomar decisiones, aumentar ventas, reducir costos y mejorar la atención al cliente.

Entre sus objetivos están:
- Automatizar el registro de ventas y reducir errores de cálculo manual.
- Actualizar el inventario con las compras y ventas.
- Reducir el tiempo de atención en caja.
- Gestionar pedidos de forma simultánea durante las horas de mayor demanda.

## Funcionalidades

- CRUD de catálogos: productos, sabores, tamaños, presentaciones, proveedores, usuarios y clientes.
- Autenticación JWT y control de acceso por roles.
- Gestión de compras, ventas y pedidos.
- Pruebas unitarias y E2E para el backend.
- Integración continua con GitHub Actions.
- Despliegue local con Docker Compose.

## 🛠️ Stack tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| Backend | NestJS, TypeScript, TypeORM, Swagger, JWT |
| Frontend | Vue 3, TypeScript, Vite, Nginx |
| Base de datos | PostgreSQL |
| Pruebas y CI | Jest, GitHub Actions |
| Infraestructura | Docker, Docker Compose |

## 📁 Estructura del proyecto

```text
.
├── .github/workflows/          # Integración continua
├── backend_heladeria/           # API REST en NestJS
├── frontend_heladeria/          # Aplicación SPA en Vue 3
├── docker-compose.yml           # PostgreSQL, backend y frontend
└── README.md
```

## 🚀 Instalación y ejecución

### Con Docker Compose

Requiere Docker y Docker Compose. Crea `backend_heladeria/.env` con las variables de configuración que usa el backend, incluyendo `PORT`, `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`, `JWT_TOKEN` y `JWT_TOKEN_EXPIRATION`. Compose lee ese archivo para el backend y establece `DB_HOST=db-heladeria` dentro de la red de contenedores.

Desde la raíz del repositorio ejecuta:

```bash
docker compose up --build
```

Servicios disponibles:
- Frontend: <http://localhost:85>
- API REST: <http://localhost:3000/api/v1>
- Swagger: <http://localhost:3000/api>
- PostgreSQL: `localhost:5434`

Los datos de PostgreSQL se guardan en `pgdata/`, que está excluido de Git. Las credenciales incluidas en `docker-compose.yml` son valores para desarrollo local; reemplázalas antes de usar este stack en un entorno compartido o de producción.

Para detener los servicios, ejecuta `docker compose down`. Esto conserva los datos de la base en `pgdata/`.

### Ejecución local

Requiere Node.js 24 recomendado y PostgreSQL. Los archivos `.env` no se versionan; crea los archivos locales con tus propias credenciales.

1. Inicia PostgreSQL y configura `backend_heladeria/.env` con `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`, `PORT`, `JWT_TOKEN` y `JWT_TOKEN_EXPIRATION`.
2. Instala y ejecuta el backend:

```bash
cd backend_heladeria
npm ci
npm run start:dev
```

3. Crea `frontend_heladeria/.env.local` con la URL base de la API:

```dotenv
VITE_BASE_URL_ENDPOINT=http://localhost:3000/api/v1
```

4. En otra terminal, instala y ejecuta el frontend:

```bash
cd frontend_heladeria
npm ci
npm run dev
```

## 🧪 Pruebas y CI

Desde `backend_heladeria/`, ejecuta las pruebas unitarias y E2E:

```bash
npm test
npm run test:e2e
```

El workflow [backend-ci.yml](.github/workflows/backend-ci.yml) se ejecuta en `push` y `pull_request` a `main` cuando hay cambios en `backend_heladeria/` o en el propio workflow. Instala dependencias con `npm ci`, ejecuta las pruebas unitarias y compila el backend.

## 🧩 Entidades del sistema

### 🧁 `producto`
- `id_producto (PK)`
- `nombre`
- `precio`
- `stock`
- `estado`

### ❄️ `empleado`
- `id_empleado (PK)`
- `nombre`
- `apellido`
- `cargo`
- `teléfono`
- `dirección`

### 🛡️ `rol`
- `id_rol (PK)`
- `nombre_rol`
- `descripcion`

### 👤 `usuario`
- `id_usuario (PK)`
- `id_empleado (FK)`
- `id_rol (FK)`
- `usuario`
- `clave`
- `estado`

### 🚚 `proveedor`
- `id_proveedor (PK)`
- `nit`
- `teléfono`
- `tipo_producto`
- `direccion`
- `email`

### 🍓 `sabor`
- `id_sabor (PK)`
- `id_producto (FK)`
- `nombre`

### 🍨 `tamaños`
- `id_tamaño (PK)`
- `id_producto (FK)`
- `nombre`

### 🍧 `presentaciones`
- `id_presentación (PK)`
- `id_producto (FK)`
- `nombre`

### 👤 `cliente`
- `id_cliente (PK)`
- `ci`
- `razon_social`
- `teléfono`
- `email`

### 📥 `compra`
- `id_compra (PK)`
- `id_proveedor (FK)`
- `id_usuario (FK)`
- `fecha`
- `total_compra`

### 🧾 `compra_detalle`
- `id_detalle_compra (PK)`
- `id_compra (FK)`
- `id_producto (FK)`
- `cantidad`
- `precio_unitario`
- `subtotal`

### 💰 `venta`
- `id_venta (PK)`
- `id_usuario (FK)`
- `id_cliente (FK)`
- `fecha`
- `total_venta`
- `estado`

### 📦 `venta_detalle`
- `id_detalle (PK)`
- `id_venta (FK)`
- `id_producto (FK)`
- `cantidad`
- `precio_unitario`
- `total`

### 🛒 `pedido`
- `id_pedido (PK)`
- `id_cliente (FK)`
- `id_empleado (FK)`
- `fecha_pedido`
- `tipo_pago`
- `estado`
- `total_pedido`