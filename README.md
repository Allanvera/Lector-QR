# Lector QR - Aplicación de Escritorio

## Archivos del proyecto

```
├── index.html      # Interfaz de usuario
├── styles.css      # Estilos
├── app.js          # Lógica JavaScript
├── main.js         # Archivo principal de Electron
├── package.json    # Configuración del proyecto
├── icon.svg        # Icono de la app
└── README.md       # Este archivo
```

## Cómo instalar y usar

### 1. Requisitos previos

Necesitas tener instalado **Node.js**:
- Windows: https://nodejs.org (descarga la versión LTS)
- Mac: `brew install node` (si tienes Homebrew) o descargar de nodejs.org
- Linux: `sudo apt install nodejs` (Ubuntu/Debian) o `sudo yum install nodejs` (CentOS)

### 2. Instalar dependencias

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
npm install
```

### 3. Ejecutar la app en modo desarrollo

```bash
npm start
```

### 4. Compilar la app para tu sistema

**Para Windows:**
```bash
npm run build:win
```

**Para Mac:**
```bash
npm run build:mac
```

**Para Linux:**
```bash
npm run build:linux
```

**Para todos los sistemas a la vez:**
```bash
npm run build
```

Los archivos compilados estarán en la carpeta `dist/`.

## Notas

- La app funciona en el navegador, así que también puedes simplemente abrir `index.html` directamente
- Para distribución móvil, puedes subir los archivos HTML a un hosting web