# 🎮 API de Videojuegos - Backend

API RESTful completa desarrollada con Node.js, Express y MongoDB para gestionar una plataforma de videojuegos con sistema de usuarios, roles y juegos favoritos.

## 📋 Tabla de Contenidos

- [Características]
- [Tecnologías]
- [Requisitos Previos]
- [Instalación]
- [Configuración]
- [Uso]
- [Endpoints]
- [Modelos de Datos]
- [Roles y Permisos]
- [Semilla de Datos]
- [Estructura del Proyecto]

---

## ✨ Características

- ✅ Sistema de autenticación con JWT
- ✅ Roles de usuario (user/admin) con permisos diferenciados
- ✅ Subida de imágenes de perfil con Cloudinary
- ✅ Gestión de juegos favoritos sin duplicados usando operadores MongoDB
- ✅ CRUD completo de usuarios y videojuegos
- ✅ Eliminación automática de imágenes al borrar usuarios
- ✅ Validaciones robustas en los modelos
- ✅ Semilla de datos con 15 videojuegos de ejemplo
- ✅ Filtros por género y plataforma
- ✅ Protección de rutas con middlewares

---

## 🛠️ Tecnologías

- **Node.js** v18+ - Entorno de ejecución
- **Express** v5+ - Framework web
- **MongoDB Atlas** - Base de datos NoSQL en la nube
- **Mongoose** v8+ - ODM para MongoDB
- **JWT** - Autenticación basada en tokens
- **Bcrypt** - Encriptación de contraseñas
- **Cloudinary** - Almacenamiento de imágenes en la nube
- **Multer** - Manejo de archivos multipart
- **CORS** - Gestión de peticiones cross-origin
- **Dotenv** - Variables de entorno

---

## 📦 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- [Node.js](https://nodejs.org/) (v18 o superior)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (cuenta gratuita)
- [Cloudinary](https://cloudinary.com/) (cuenta gratuita)
- [Git](https://git-scm.com/)

---

## 🚀 Instalación

### 1. Clonar el repositorio
```bash
git clone https://github.com/isaac-davv/backend-practica.git
cd backend-practica
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:
```env
PORT=3000
MONGO_URI=mongodb+srv://usuario:password@cluster.mongodb.net/videojuegos?retryWrites=true&w=majority
JWT_SECRET=tu_secreto_super_seguro_cambialo
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

### 4. Ejecutar la semilla de datos (opcional)
```bash
npm run seed
```

### 5. Iniciar el servidor
```bash
# Modo desarrollo (con nodemon)
npm run dev

# Modo producción
npm start
```

El servidor estará corriendo en `http://localhost:3000`

---

## ⚙️ Configuración

### MongoDB Atlas

1. Crea una cuenta en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crea un nuevo cluster (tier gratuito)
3. Configura un usuario de base de datos
4. Permite acceso desde cualquier IP (0.0.0.0/0) o tu IP específica
5. Obtén tu connection string y reemplaza `<password>` con tu contraseña
6. Pégalo en el archivo `.env` como `MONGO_URI`

### Cloudinary

1. Crea una cuenta en [Cloudinary](https://cloudinary.com/)
2. Ve a tu Dashboard
3. Copia `Cloud Name`, `API Key` y `API Secret`
4. Pégalos en el archivo `.env`

### Crear el primer administrador

1. Registra un usuario normal desde la API:
```bash
POST /api/users/register
{
  "username": "admin",
  "email": "admin@test.com",
  "password": "admin123"
}
```

2. Ve a MongoDB Atlas → Browse Collections → users
3. Encuentra tu usuario y edita el campo `role` de `"user"` a `"admin"`
4. Haz login nuevamente para obtener el token de admin

---

## 📚 Endpoints

### Base URL
```
http://localhost:3000
```

---

### 👤 **USUARIOS**

#### Públicos (sin autenticación)

| Método | Endpoint | Descripción | Body |
|--------|----------|-------------|------|
| POST | `/api/users/register` | Registrar nuevo usuario | `username`, `email`, `password`, `image` (opcional) |
| POST | `/api/users/login` | Iniciar sesión | `email`, `password` |

**Ejemplo - Registro:**
```bash
POST http://localhost:3000/api/users/register
Content-Type: multipart/form-data

username: gamer123
email: gamer@example.com
password: 123456
image: [archivo de imagen]
```

**Respuesta:**
```json
{
  "message": "Usuario registrado",
  "user": {
    "id": "674abc123...",
    "username": "gamer123",
    "email": "gamer@example.com",
    "role": "user",
    "image": "https://res.cloudinary.com/..."
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

#### Protegidos (requieren autenticación)

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/users/profile` | Ver perfil propio | user, admin |
| PUT | `/api/users/profile` | Actualizar perfil propio | user, admin |
| GET | `/api/users/favorites` | Ver mis juegos favoritos | user, admin |
| POST | `/api/users/favorites` | Añadir juego a favoritos | user, admin |
| DELETE | `/api/users/favorites/:gameId` | Eliminar juego de favoritos | user, admin |
| DELETE | `/api/users/:id` | Eliminar cuenta | user (propia), admin (cualquiera) |

**⚠️ NOTA TÉCNICA:** La ruta `PUT /api/users/profile` utiliza una función unificada llamada `updateUser` que permite:
- Actualizar datos del perfil (username, email, imagen)
- Gestionar juegos favoritos (cuando se usa desde las rutas `/favorites`)

Esta función utiliza operadores de MongoDB:
- **`$addToSet`** para añadir favoritos sin duplicados
- **`$pull`** para eliminar favoritos del array

**Ejemplo - Ver perfil:**
```bash
GET http://localhost:3000/api/users/profile
Authorization: Bearer tu_token_aqui
```

**Ejemplo - Añadir favorito:**
```bash
POST http://localhost:3000/api/users/favorites
Authorization: Bearer tu_token_aqui
Content-Type: application/json

{
  "gameId": "674xyz789..."
}
```

---

#### Solo Administradores

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/users` | Obtener todos los usuarios |
| PUT | `/api/users/:id/role` | Cambiar rol de usuario |

**Ejemplo - Cambiar rol:**
```bash
PUT http://localhost:3000/api/users/674abc123.../role
Authorization: Bearer token_de_admin
Content-Type: application/json

{
  "role": "admin"
}
```

---

### 🎮 **VIDEOJUEGOS**

#### Públicos (sin autenticación)

| Método | Endpoint | Descripción | Query Params |
|--------|----------|-------------|--------------|
| GET | `/api/games` | Obtener todos los juegos | `genre`, `platform` |
| GET | `/api/games/:id` | Obtener juego por ID | - |

**Ejemplo - Filtrar juegos:**
```bash
# Todos los juegos
GET http://localhost:3000/api/games

# Filtrar por género
GET http://localhost:3000/api/games?genre=RPG

# Filtrar por plataforma
GET http://localhost:3000/api/games?platform=PlayStation 5

# Combinar filtros
GET http://localhost:3000/api/games?genre=Acción&platform=Multi-plataforma
```

---

#### Solo Administradores

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/games` | Crear nuevo juego |
| PUT | `/api/games/:id` | Actualizar juego |
| DELETE | `/api/games/:id` | Eliminar juego |

**Ejemplo - Crear juego:**
```bash
POST http://localhost:3000/api/games
Authorization: Bearer token_de_admin
Content-Type: application/json

{
  "title": "Cyberpunk 2077",
  "genre": "RPG",
  "platform": "Multi-plataforma",
  "developer": "CD Projekt Red",
  "releaseYear": 2020,
  "price": 49.99,
  "rating": 8.5,
  "description": "Un RPG de acción en Night City",
  "available": true
}
```

**⚠️ NOTA:** Los campos `rating`, `description` y `available` son opcionales. Si no se especifican:
- `rating` → 0
- `description` → ""
- `available` → true

---

## 📊 Modelos de Datos

### User (Usuario)
```javascript
{
  username: String (requerido, único, min: 3 caracteres),
  email: String (requerido, único, formato email válido),
  password: String (requerido, hasheado, min: 6 caracteres),
  role: String (enum: ['user', 'admin'], default: 'user'),
  image: String (URL de Cloudinary),
  favoriteGames: [ObjectId] (referencia a Game),
  timestamps: true (createdAt, updatedAt)
}
```

### Game (Videojuego)
```javascript
{
  title: String (requerido),
  genre: String (requerido, enum: ver géneros disponibles),
  platform: String (requerido, enum: ver plataformas disponibles),
  developer: String (requerido),
  releaseYear: Number (min: 1970, max: año actual + 1),
  price: Number (min: 0, default: 0),
  rating: Number (min: 0, max: 10, default: 0),
  description: String (texto descriptivo),
  available: Boolean (default: true),
  image: String (URL),
  timestamps: true (createdAt, updatedAt)
}
```

#### Géneros disponibles:
`Acción`, `Aventura`, `RPG`, `Deportes`, `Carreras`, `Estrategia`, `Shooter`, `Plataformas`, `Terror`, `Puzzle`, `Multijugador`, `Simulación`, `Indie`, `Battle Royale`, `Sandbox`

#### Plataformas disponibles:
`PC`, `PlayStation 5`, `PlayStation 4`, `Xbox Series X/S`, `Xbox One`, `Nintendo Switch`, `Mobile`, `Multi-plataforma`

---

## 🛡️ Roles y Permisos

### 👤 Usuario Normal (role: "user")

**PUEDE:**
- ✅ Registrarse y hacer login
- ✅ Ver y actualizar su propio perfil
- ✅ Subir/cambiar su foto de perfil
- ✅ Ver todos los videojuegos
- ✅ Añadir juegos a favoritos (sin duplicados gracias a `$addToSet`)
- ✅ Eliminar juegos de favoritos
- ✅ Eliminar su propia cuenta

**NO PUEDE:**
- ❌ Cambiar su propio rol
- ❌ Cambiar el rol de otros usuarios
- ❌ Eliminar cuentas de otros usuarios
- ❌ Crear, editar o eliminar videojuegos
- ❌ Ver todos los usuarios

---

### 👨‍💼 Administrador (role: "admin")

**PUEDE:**
- ✅ Todo lo que puede un usuario normal
- ✅ Ver todos los usuarios
- ✅ Cambiar el rol de otros usuarios
- ✅ Eliminar cualquier cuenta de usuario
- ✅ Crear nuevos videojuegos
- ✅ Editar videojuegos existentes
- ✅ Eliminar videojuegos

**NO PUEDE:**
- ❌ Cambiar su propio rol

---

### 🔒 Reglas de Seguridad

1. **Los usuarios se crean SIEMPRE con rol "user"**
   - No se puede especificar el rol en el registro
   - Solo un admin puede cambiar roles

2. **Restricción de auto-modificación**
   - Un admin NO puede cambiar su propio rol
   - Esto previene que el último admin se elimine accidentalmente

3. **Eliminación de cuentas**
   - Un usuario normal solo puede eliminar su propia cuenta
   - Un admin puede eliminar cualquier cuenta (excepto cambiar su rol antes)

4. **Juegos favoritos sin duplicados**
   - El sistema usa el operador `$addToSet` de MongoDB que previene duplicados automáticamente
   - No se pierden datos al añadir nuevos favoritos

5. **Eliminación de imágenes**
   - Al eliminar una cuenta, la imagen se borra de Cloudinary automáticamente
   - Al actualizar la imagen, la anterior se elimina

6. **Protección del último administrador** 
   - **No se puede cambiar el rol del último admin a "user"**
   - **No se puede eliminar la cuenta del último admin**
   - El sistema cuenta cuántos admins existen antes de permitir estas operaciones
   - Esto garantiza que siempre haya al menos un administrador en el sistema

---

## 🌱 Semilla de Datos

El proyecto incluye una semilla que popula la base de datos con 15 videojuegos de ejemplo incluyendo ratings, descripciones y disponibilidad.

### Ejecutar la semilla:
```bash
npm run seed
```

### Juegos incluidos:

- The Legend of Zelda: Breath of the Wild (Rating: 9.7)
- God of War (Rating: 9.5)
- Elden Ring (Rating: 9.3)
- Red Dead Redemption 2 (Rating: 9.7)
- Minecraft (Rating: 9.0)
- Fortnite (Rating: 8.2)
- The Witcher 3: Wild Hunt (Rating: 9.8)
- Super Mario Odyssey (Rating: 9.6)
- Halo Infinite (Rating: 8.3)
- FIFA 24 (Rating: 7.5)
- Dark Souls III (Rating: 9.2)
- Animal Crossing: New Horizons (Rating: 9.0)
- Resident Evil Village (Rating: 8.8)
- Hollow Knight (Rating: 9.3)
- Gran Turismo 7 (Rating: 8.7)

**⚠️ Importante:** La semilla elimina todos los juegos existentes antes de insertar los nuevos, pero NO elimina usuarios.

---

## 📁 Estructura del Proyecto
```
proyecto-backend/
│
├── src/
│   ├── api/
│   │   ├── controllers/
│   │   │   ├── user.controller.js
│   │   │   └── game.controller.js
│   │   │
│   │   ├── models/
│   │   │   ├── user.model.js
│   │   │   └── game.model.js
│   │   │
│   │   └── routes/
│   │       ├── user.routes.js
│   │       └── game.routes.js
│   │
│   ├── config/
│   │   ├── db.js
│   │   └── cloudinary.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   └── checkRole.middleware.js
│   │
│   └── utils/
│       ├── jwt.js
│       ├── deleteFile.js
│       └── seeds/
│           └── games.seed.js
│
├── .env
├── .gitignore
├── index.js
├── package.json
└── README.md
```

---

## 🧪 Ejemplos de Uso

### Flujo completo de usuario

#### 1. Registrarse
```bash
POST /api/users/register
Content-Type: multipart/form-data

username: jugador1
email: jugador1@test.com
password: 123456
image: [archivo]
```

#### 2. Hacer login
```bash
POST /api/users/login
Content-Type: application/json

{
  "email": "jugador1@test.com",
  "password": "123456"
}
```
→ Guarda el token recibido

#### 3. Ver juegos disponibles
```bash
GET /api/games
```

**Respuesta:**
```json
{
  "count": 15,
  "games": [
    {
      "_id": "...",
      "title": "Elden Ring",
      "genre": "RPG",
      "platform": "Multi-plataforma",
      "developer": "FromSoftware",
      "releaseYear": 2022,
      "price": 59.99,
      "rating": 9.3,
      "description": "Un RPG de acción oscuro...",
      "available": true
    }
  ]
}
```

#### 4. Añadir juego a favoritos
```bash
POST /api/users/favorites
Authorization: Bearer tu_token
Content-Type: application/json

{
  "gameId": "id_del_juego"
}
```

**Respuesta:**
```json
{
  "message": "Juego añadido a favoritos",
  "user": { ... },
  "favoriteGames": [
    {
      "_id": "...",
      "title": "Elden Ring",
      "genre": "RPG",
      "platform": "Multi-plataforma",
      "rating": 9.3
    }
  ]
}
```

#### 5. Ver mis favoritos
```bash
GET /api/users/favorites
Authorization: Bearer tu_token
```

#### 6. Intentar añadir duplicado
```bash
POST /api/users/favorites
Authorization: Bearer tu_token
Content-Type: application/json

{
  "gameId": "mismo_id"
}
```

**Respuesta:** El juego NO se duplica gracias al operador `$addToSet` de MongoDB. La operación es exitosa pero el array de favoritos permanece sin cambios.

#### 7. Eliminar juego de favoritos
```bash
DELETE /api/users/favorites/id_del_juego
Authorization: Bearer tu_token
```

**Respuesta:**
```json
{
  "message": "Juego eliminado de favoritos",
  "user": { ... },
  "favoriteGames": []
}
```

---

## 🔍 Códigos de Estado HTTP

| Código | Significado |
|--------|-------------|
| 200 | OK - Petición exitosa |
| 201 | Created - Recurso creado exitosamente |
| 400 | Bad Request - Datos inválidos |
| 401 | Unauthorized - No autenticado o token inválido |
| 403 | Forbidden - Sin permisos suficientes |
| 404 | Not Found - Recurso no encontrado |
| 500 | Internal Server Error - Error del servidor |

---

## 🐛 Solución de Problemas

### Error: "Cannot connect to MongoDB"
- Verifica que tu IP esté permitida en MongoDB Atlas
- Comprueba que el connection string sea correcto
- Asegúrate de que la contraseña no contenga caracteres especiales sin codificar

### Error: "Token inválido"
- Verifica que el token esté en el header Authorization
- Formato: `Authorization: Bearer tu_token`
- Asegúrate de usar el token más reciente (después de login)

### Error al subir imágenes
- Verifica las credenciales de Cloudinary en el .env
- Comprueba que el formato de imagen sea válido (jpg, png, gif, webp)
- Asegúrate de usar `multipart/form-data` en el Content-Type

---

## 📝 Scripts Disponibles
```bash
# Iniciar servidor en modo producción
npm start

# Iniciar servidor en modo desarrollo (con nodemon)
npm run dev

# Ejecutar semilla de datos
npm run seed
```

---

## 📄 Licencia

Este proyecto es de código abierto y está disponible para fines educativos.

---

## 👨‍💻 Autor

**Isaac Correa**

- GitHub: [isaac-davv](https://github.com/isaac-davv)
- Email: isaaccorrea96@icloud.com