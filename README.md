# AGOCA

Sitio web de AGOCA (fotografía, video, DJ y cuadros personalizados).

## Estructura

```
frontend/   Páginas del sitio (HTML, CSS, JS, imágenes)
backend/    Servidor Node.js + Express conectado a MySQL
database/   Script para crear la base de datos agoca_db
```

## Cómo ejecutarlo en tu computadora

1. Crea la base de datos: abre `database/agoca_db.sql` en MySQL Workbench y ejecútalo.
2. En la carpeta `backend`, copia `.env.example` como `.env` y pon tu usuario y contraseña de MySQL.
3. Instala las dependencias y arranca el servidor:

```
cd backend
npm install
npm run dev
```

4. Abre http://localhost:3000 en el navegador.

Para comprobar la conexión con MySQL abre http://localhost:3000/api/salud
y para ver los cuadros: http://localhost:3000/api/cuadros
