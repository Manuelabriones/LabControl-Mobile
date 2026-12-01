# LabControl-Mobile

Aplicación móvil para la administración y control de laboratorios de cómputo de la **Universidad Tecnológica El Retoño (UTR)**.

LabControl-Mobile permite a los usuarios consultar laboratorios, visualizar equipos disponibles, gestionar sesiones activas y administrar su información personal desde dispositivos móviles.

## Repositorio

**Repositorio:** https://github.com/Manuelabriones/LabControl-Mobile

**Rama de desarrollo:** `develop`

**API REST:** https://proyecto-idgs9-v1.onrender.com

**Documentación de la API:** https://proyecto-idgs9-v1.onrender.com/docs

## Descripción del proyecto

LabControl-Mobile es una aplicación desarrollada con **React Native y Expo**, que consume la API REST del proyecto LabControl, compartida con la aplicación web.

La aplicación cuenta con funcionalidades de autenticación, consulta de laboratorios, administración de sesiones y gestión del perfil de usuario.

El sistema utiliza un mecanismo de autenticación mediante doble JWT para proteger la comunicación con el backend.

## Funcionalidades principales

### Usuarios

- Inicio de sesión.
- Registro de usuarios.
- Recuperación de contraseña.
- Visualización del dashboard.
- Consulta de laboratorios disponibles.
- Consulta de equipos y sus estados.
- Identificación de equipos disponibles, ocupados y en mantenimiento.
- Consulta de sesiones activas.
- Liberación de equipos.
- Administración y actualización del perfil de usuario.

## Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| React Native | Desarrollo de la aplicación móvil |
| Expo | Entorno de desarrollo y ejecución |
| JavaScript | Lenguaje de programación |
| React Navigation | Navegación entre pantallas |
| Context API | Administración del estado global |
| REST API | Comunicación con el backend |
| JWT | Autenticación y protección de sesiones |
| EAS Build | Compilación de la aplicación Android |
| Git y GitHub | Control de versiones |

## Arquitectura de seguridad

La comunicación entre LabControl-Mobile y la API REST utiliza dos mecanismos de autenticación:

- **x-api-token:** identifica a la aplicación y permite validar el acceso a la API.
- **Authorization: Bearer:** transporta el JWT correspondiente al usuario autenticado.

La aplicación administra la autenticación mediante `AuthContext.js` y utiliza `authStorage.js` para gestionar el almacenamiento de la información de autenticación.

La configuración de las variables de entorno se centraliza en `src/config/env.js`.

## Requisitos previos

Para ejecutar el proyecto localmente se necesita:

- Node.js
- npm
- Expo
- Un dispositivo móvil compatible o un emulador Android.

## Instalación y configuración

### 1. Clonar el repositorio

Se recomienda clonar directamente la rama `develop`:

```bash
git clone -b develop https://github.com/Manuelabriones/LabControl-Mobile.git
```

### 2. Entrar al directorio

```bash
cd LabControl-Mobile
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar las variables de entorno

Crear un archivo `.env` en la raíz del proyecto con las variables necesarias para la conexión con la API REST.

La configuración se centraliza mediante:

```text
src/config/env.js
```

Los nombres de las variables deben corresponder a los definidos en el archivo de configuración del proyecto.

**Importante:** No compartir credenciales reales ni subir el archivo `.env` al repositorio.

### 5. Ejecutar la aplicación

```bash
npx expo start
```

Para ejecutar directamente en Android:

```bash
npx expo start --android
```

## Generación del APK mediante Expo EAS Build

La aplicación móvil se compiló utilizando **Expo Application Services (EAS Build)**, mediante el proceso de distribución interna para Android.

La compilación se realizó utilizando el perfil `preview`, configurado en el archivo `eas.json`.

### 1. Instalar EAS CLI

```bash
npm install -g eas-cli
```

### 2. Iniciar sesión en Expo

```bash
eas login
```

### 3. Ejecutar la compilación

```bash
eas build --platform android --profile preview
```

### 4. Consultar la compilación

Una vez iniciado el proceso, EAS Build realiza la compilación en la infraestructura de Expo.

El resultado puede consultarse desde el panel de Expo, en la sección **Builds** del proyecto.

### 5. Obtener el APK

Al finalizar correctamente la compilación, Expo proporciona el artefacto APK para su instalación y distribución interna.

**Configuración de la compilación realizada:**

| Configuración | Valor |
|---|---|
| Plataforma | Android |
| Servicio | Expo EAS Build |
| Perfil | `preview` |
| Entorno | `preview` |
| Tipo de archivo | APK |
| Distribución | Interna |
| Versión | 1.0.0 (1) |
| Estado | Succeeded |

## Estructura del proyecto

```text
LabControl-Mobile/
│
├── src/
│   ├── components/
│   │
│   ├── config/
│   │   └── env.js
│   │
│   ├── context/
│   │   └── AuthContext.js
│   │
│   ├── navigation/
│   │   └── AuthNavigator.js
│   │
│   ├── screens/
│   │   ├── ActiveSessionScreen.js
│   │   ├── DashboardScreen.js
│   │   ├── ForgotPasswordScreen.js
│   │   ├── LaboratoriesScreen.js
│   │   ├── LoginScreen.js
│   │   ├── ProfileScreen.js
│   │   └── RegisterScreen.js
│   │
│   ├── services/
│   │   ├── api.js
│   │   └── authService.js
│   │
│   └── storage/
│       └── authStorage.js
│
├── .env
├── .gitignore
├── AGENTS.md
├── App.js
├── app.json
├── eas.json
├── index.js
├── LICENSE
├── package.json
├── package-lock.json
└── README.md
```

## Integración con el backend

LabControl-Mobile consume la API REST de LabControl, compartida con la aplicación web.

La comunicación con el backend permite realizar las operaciones correspondientes a la autenticación, consulta de laboratorios y administración de sesiones.

Los servicios de comunicación se encuentran organizados en:

- `src/services/api.js`: comunicación con la API REST.
- `src/services/authService.js`: operaciones relacionadas con la autenticación.
- `src/context/AuthContext.js`: administración del contexto de autenticación.
- `src/storage/authStorage.js`: gestión del almacenamiento de autenticación.

**API REST:**

https://proyecto-idgs9-v1.onrender.com

**Documentación de la API:**

https://proyecto-idgs9-v1.onrender.com/docs

## Control de versiones

El proyecto utiliza Git y GitHub para administrar el código fuente y controlar los cambios realizados durante el desarrollo.

**Rama principal de trabajo:** `develop`.

## Proyecto académico

**Universidad:** Universidad Tecnológica El Retoño (UTR).

**Carrera:** Ingeniería en Desarrollo y Gestión de Software.

**Proyecto:** LabControl.

**Aplicación:** LabControl-Mobile.

**Tipo de aplicación:** Aplicación móvil.

**Plataforma:** Android.

**Tecnología principal:** React Native y Expo.

**Compilación:** Expo EAS Build.

**Backend:** API REST desplegada en Render.

**Grupo:** IDGS9A.

**Periodo de ejecución:** 18 de noviembre al 2 de diciembre de 2026.

**Evaluación:** Parcial Final.

---

Desarrollado como parte del proyecto académico LabControl.