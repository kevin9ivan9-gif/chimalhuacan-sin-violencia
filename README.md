# Chimalhuacán sin violencia (Centinela Digital)

> **Proyecto escolar de demostración.** No es un servicio oficial: no envía nada a instituciones reales y la evaluación es una orientación, no un diagnóstico.
> **Si estás en peligro ahora, llama al 911.** Para denuncia anónima, llama al **089**.

Página web que ayuda a reconocer señales de violencia en Chimalhuacán, Estado de México, conocer el nivel de riesgo, recibir orientación, elegir una institución (en simulación) y dar seguimiento al caso.

El proceso tiene 6 pasos:

1. **Detecte:** cuestionario y violentómetro.
2. **Evalúe:** nivel de riesgo (Bajo, Medio, Alto o Alerta) y sus motivos.
3. **Oriente:** recomendaciones según las respuestas.
4. **Canalice:** institución sugerida que la persona confirma (simulación).
5. **Dé seguimiento:** línea de tiempo del caso y avisos de cambio de estado.
6. **Indicadores:** cifras agregadas con protección de privacidad (solo personal).

## Tecnologías

| Parte | Tecnología |
|---|---|
| Front-end | React Native con Expo (expo-router) y react-native-web, TypeScript. Cada pantalla es un componente DOM (`'use dom'`) escrito en HTML con React |
| Back-end | Python 3.13 con Flask 3 (API JSON), flask-cors, python-dotenv |
| Base de datos | MySQL / MariaDB de XAMPP, administrada en phpMyAdmin (PyMySQL) |
| Control de versiones | Git y GitHub |

## Estructura

```
backend/    API de Flask (app.py), conexión a MySQL, consultas y datos de instituciones
frontend/   App de Expo: rutas en src/app/, pantallas en src/components/, peticiones en src/lib/api.ts
```

## Requisitos

- [XAMPP](https://www.apachefriends.org/) con MySQL (puerto 3306) y phpMyAdmin.
- [Python 3.13](https://www.python.org/) o una versión más nueva.
- [Node.js](https://nodejs.org/) 20 o una versión más nueva, con npm.
- Git.

## Instalación

### 1. Base de datos

1. Abre XAMPP Control Panel y enciende **Apache** y **MySQL**.
2. Entra a <http://localhost/phpmyadmin> y crea la base `chimalhuacan` con cotejamiento `utf8mb4_general_ci`.
3. Crea un usuario propio para la app con permisos solo sobre esa base. **No uses root.** En la pestaña SQL:

   ```sql
   CREATE USER 'chimalhuacan_app'@'localhost' IDENTIFIED BY 'pon-aqui-una-contraseña-segura';
   GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
     ON chimalhuacan.* TO 'chimalhuacan_app'@'localhost';
   ```

4. Las tablas se crean solas la primera vez que se enciende Flask. Si quieres crearlas a mano, importa `backend/base_de_datos.sql` desde phpMyAdmin.

### 2. Back-end (Flask)

En PowerShell:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

Abre `backend/.env` y pon tus valores:

| Variable | Qué va |
|---|---|
| `SECRET_KEY` | Clave para firmar los tokens. Genérala con `python -c "import secrets; print(secrets.token_hex(32))"` |
| `DB_HOST`, `DB_PORT`, `DB_NAME` | Normalmente `localhost`, `3306` y `chimalhuacan` |
| `DB_USER`, `DB_PASSWORD` | El usuario `chimalhuacan_app` y su contraseña |
| `ADMIN_PASSWORD_INICIAL` | Contraseña del usuario de personal `admin`, que se crea solo si la tabla `usuarios` está vacía. Mínimo 8 caracteres; cámbiala después en `/cuenta` |
| `MYSQLDUMP` | Ruta de `mysqldump.exe` (carpeta `mysql\bin` de XAMPP), que usan los respaldos |

### 3. Front-end (Expo)

```powershell
cd frontend
npm install
copy .env.example .env
```

En `frontend/.env`, `EXPO_PUBLIC_API_URL` es la dirección de Flask:

- Para probar en la misma computadora: `http://localhost:5000`.
- Para probar en un celular con Expo Go: `http://<IP-de-tu-computadora>:5000`. La IP se ve con `ipconfig`, en «Dirección IPv4» del Wi-Fi.

Cada vez que cambies este archivo, reinicia Expo.

> **Nunca subas los archivos `.env`.** Ya están en `.gitignore`; comparte solo los `.env.example`.

## Cómo encenderlo

1. En XAMPP Control Panel, enciende **MySQL**.
2. En la terminal 1, enciende Flask:

   ```powershell
   cd backend
   .\venv\Scripts\Activate.ps1
   python app.py
   ```

3. En la terminal 2, enciende Expo:

   ```powershell
   cd frontend
   npx expo start --web
   ```

4. Abre <http://localhost:8081>.

### Problemas comunes

| Mensaje | Solución |
|---|---|
| «No se pudo conectar con el servidor» | Revisa que Flask y MySQL estén encendidos y que `EXPO_PUBLIC_API_URL` sea correcta |
| «Requiring unknown module» | `npx expo start --web --clear` |
| «Port 8081 is being used» | Quedó un Expo abierto: cierra esa terminal |
| MySQL de XAMPP no arranca | Otro MySQL (servicio de Windows) ocupa el puerto 3306: detenlo |

## Despliegue del back-end (Render)

La API se publica en un servicio web de Render (plan gratuito) con esta configuración:

| Campo | Valor |
|---|---|
| Root Directory | `backend` |
| Runtime | Python 3 (la versión exacta está en `backend/.python-version`) |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `python preparar_bd.py && gunicorn app:app --bind 0.0.0.0:$PORT --workers 2 --timeout 60` |

`preparar_bd.py` crea las tablas que falten, carga las colonias y crea el usuario `admin` solo si no hay usuarios. Se puede ejecutar muchas veces sin duplicar nada.

Las variables van **solo** en la configuración del servicio en Render (Environment), nunca en el código: `SECRET_KEY`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=1`, `ADMIN_PASSWORD_INICIAL` y `CORS_ORIGENES` (la dirección de Netlify).

En el plan gratuito el servicio se duerme tras 15 minutos sin visitas y tarda alrededor de un minuto en despertar. Antes de presentar, abre la dirección de la API una vez para despertarla.

## Rutas de la API

Todas responden JSON: `{ "ok": true, ... }` o `{ "ok": false, "error": "mensaje" }`. Las rutas con token piden el encabezado `Authorization: Bearer <token>`, que dura 8 horas.

| Método | Ruta | Acceso | Qué hace |
|---|---|---|---|
| GET | `/` | Público | Dice que la API está encendida |
| POST | `/api/registro` | Público | Crea una cuenta y devuelve un token |
| POST | `/api/iniciar-sesion` | Público | Revisa `usuario` y `password` y devuelve un token |
| GET | `/api/fuentes` | Público | Instituciones, líneas de ayuda, fuentes y avisos |
| POST | `/api/cambiar-password` | Token | Cambia la contraseña y cierra las demás sesiones |
| GET | `/api/yo` | Token | Usuario y rol |
| GET | `/api/detecte/opciones` | Token | Opciones del cuestionario, colonias y violentómetro |
| POST | `/api/detecte` | Token | Guarda las respuestas y devuelve el folio |
| GET | `/api/evaluacion/<folio>` | Token (folio propio) | Nivel de riesgo y motivos |
| GET | `/api/oriente/<folio>` | Token (folio propio) | Orientación personalizada |
| GET | `/api/canalice/<folio>` | Token (folio propio) | Institución sugerida y lista de instituciones |
| POST | `/api/canalice/<folio>` | Token (folio propio) | Guarda la canalización confirmada (simulación) |
| GET | `/api/seguimiento` | Token | Casos propios con línea de tiempo |
| GET | `/api/avisos` | Token | Cambios de estado sin leer |
| POST | `/api/avisos/<id>/visto` | Token | Marca un aviso como leído |
| GET | `/api/personal/casos` | Solo personal | Casos con bitácora; `?estado=Recibido` filtra por estatus |
| POST | `/api/personal/casos/<folio>/estado` | Solo personal | Cambia el estado del caso y lo anota en la bitácora |
| GET | `/api/indicadores` | Solo personal | Cifras agregadas con privacidad y datos del SESNSP |

## Seguridad y privacidad

- Las contraseñas se guardan con hash y el token va firmado con `SECRET_KEY`.
- El modo debug está apagado y la app usa un usuario de MySQL con permisos mínimos.
- Las consultas a la base van con parámetros (`%s`), sin pegar texto del usuario.
- En Indicadores, las cifras menores que 5 se muestran como «menos de 5».
- Solo se usan datos ficticios para las pruebas.

## Fuentes de datos

- **Colonias:** Catálogo de Códigos Postales de SEPOMEX.
- **Estadísticas:** SESNSP, incidencia delictiva municipal de Chimalhuacán (clave 15031).
- **Instituciones:** sitios oficiales del municipio. Cada una indica su fuente, la fecha de consulta y si falta verificarla (ver la pantalla Fuentes y avisos).

## Equipo

CECyTEM, Técnico en Programación, 5.º semestre, grupo 512, turno vespertino.

- Kevin Iván Trinidad Martínez
- Fernando Ángel Millán Hernández
- Niram Rodríguez Esquivel
- Santiago García Ávila
- Donovan Gasca Romero

---

**Aviso:** este es un proyecto escolar de demostración. No sustituye la atención de instituciones ni de profesionales. En una emergencia, llama al **911**; para denuncia anónima, al **089**.
