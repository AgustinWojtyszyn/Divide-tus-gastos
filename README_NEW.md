# 💰 Expense Sharing App

Una aplicación web moderna y multilenguaje para compartir gastos, construida con JavaScript vanilla, Node.js y SQLite.

## 🌟 Características

### 🌍 **Multilenguaje**
- Soporte completo para **Español** e **Inglés**
- Cambio de idioma dinámico desde la interfaz
- Todas las traducciones incluidas

### 💱 **Multi-moneda**
- Soporte para **todas las monedas del mundo**
- Conversión automática entre monedas
- Selector de moneda integrado
- Más de 25 monedas soportadas

### 👥 **Gestión de Grupos**
- Crear, editar, ver y eliminar grupos
- Invitar miembros a los grupos
- Gestión completa de membresías
- Vista detallada de cada grupo

### 💸 **Seguimiento de Gastos**
- División automática de gastos entre miembros
- Registro detallado de cada gasto
- Cálculo automático de balances
- Historial completo de transacciones

### 🎨 **Personalización Visual**
- **3 modos de color**: Claro, Oscuro y Vibrante
- Cambio de tema con un clic
- Diseño moderno y profesional
- Interfaz completamente personalizable

### ⚡ **Funcionalidad Completa**
- **CRUD completo**: Crear, leer, actualizar, eliminar
- Diseño **responsivo** (móvil, tablet, escritorio)
- **Accesibilidad** completa con navegación por teclado
- Modales personalizados sin dependencias externas

## 🚀 Tecnologías

- **Frontend**: HTML5, CSS3, JavaScript Vanilla
- **Backend**: Node.js, Express.js
- **Base de Datos**: SQLite3
- **Arquitectura**: API RESTful con frontend SPA

## 📦 Instalación

### Prerrequisitos
- Node.js (versión 14 o superior)
- npm (incluido con Node.js)

### Pasos de instalación

1. **Clonar el repositorio**:
```bash
git clone <repository-url>
cd expense-sharing-app
```

2. **Instalar dependencias**:
```bash
npm install
```

3. **Iniciar la aplicación**:
```bash
npm start
```

4. **Abrir en el navegador**:
```
http://localhost:3000
```

¡Listo! La aplicación estará funcionando con:
- **Página de inicio** en `http://localhost:3000`
- **Aplicación principal** en `http://localhost:3000/app`

## 🛠️ Desarrollo

Para ejecutar en modo desarrollo con reinicio automático:
```bash
npm run dev
```

Para inicializar la base de datos:
```bash
npm run init-db
```

## 📚 API Endpoints

### 👥 Grupos
```
GET    /api/groups           # Obtener todos los grupos
GET    /api/groups/:id       # Obtener un grupo específico
POST   /api/groups           # Crear nuevo grupo
PUT    /api/groups/:id       # Actualizar grupo
DELETE /api/groups/:id       # Eliminar grupo
POST   /api/groups/:id/members      # Agregar miembro
DELETE /api/groups/:id/members/:userId # Quitar miembro
```

### 💸 Gastos
```
GET    /api/expenses/group/:groupId  # Gastos de un grupo
GET    /api/expenses/:id             # Obtener gasto específico
POST   /api/expenses                 # Crear nuevo gasto
PUT    /api/expenses/:id             # Actualizar gasto
DELETE /api/expenses/:id             # Eliminar gasto
GET    /api/expenses/group/:groupId/balance # Balance del grupo
```

### 👤 Usuarios
```
GET    /api/users            # Obtener todos los usuarios
GET    /api/users/:id        # Obtener usuario específico
POST   /api/users            # Crear nuevo usuario
PUT    /api/users/:id        # Actualizar usuario
DELETE /api/users/:id        # Eliminar usuario
GET    /api/users/:id/balance # Balance del usuario
```

### 💱 Monedas
```
GET    /api/currencies       # Obtener todas las monedas
POST   /api/currencies/convert # Convertir entre monedas
```

### 🏥 Sistema
```
GET    /api/health           # Estado del servidor
```

## 📁 Estructura del Proyecto

```
expense-sharing-app/
├── 🗄️ backend/
│   ├── database/
│   │   ├── db.js              # Conexión a base de datos
│   │   └── schema.sql         # Esquema de la base de datos
│   ├── routes/
│   │   ├── groups.js          # Rutas de grupos
│   │   ├── expenses.js        # Rutas de gastos
│   │   └── users.js           # Rutas de usuarios
│   ├── utils/
│   │   └── currency.js        # Utilidades de moneda
│   └── server.js              # Servidor principal
├── 🎨 frontend/
│   ├── css/
│   │   ├── styles.css         # Estilos principales
│   │   ├── themes.css         # Temas de color
│   │   ├── landing.css        # Estilos de página de inicio
│   │   └── responsive.css     # Diseño responsivo
│   ├── js/
│   │   ├── app.js             # Aplicación principal
│   │   ├── api.js             # Cliente API
│   │   ├── i18n.js            # Internacionalización
│   │   ├── currency.js        # Gestión de monedas
│   │   ├── themes.js          # Gestión de temas
│   │   ├── modals.js          # Sistema de modales
│   │   ├── groups.js          # Gestión de grupos
│   │   ├── expenses.js        # Gestión de gastos
│   │   └── landing.js         # Página de inicio
│   ├── locales/
│   │   ├── en.json            # Traducciones en inglés
│   │   └── es.json            # Traducciones en español
│   ├── index.html             # Aplicación principal
│   └── landing.html           # Página de inicio
├── package.json               # Dependencias y scripts
└── README.md                  # Este archivo
```

## 🎯 Cómo Usar

### 1. **Crear Usuarios**
- Ve a la sección "Usuarios"
- Haz clic en "Agregar Nuevo Usuario"
- Completa nombre y email

### 2. **Crear Grupos**
- Ve a la sección "Grupos"
- Haz clic en "Crear Nuevo Grupo"
- Agrega nombre, descripción y selecciona moneda
- Invita miembros al grupo

### 3. **Registrar Gastos**
- Ve a la sección "Gastos"
- Haz clic en "Agregar Nuevo Gasto"
- Selecciona grupo, descripción, monto y quién pagó
- El gasto se dividirá automáticamente

### 4. **Ver Balances**
- Cada grupo muestra el balance automáticamente
- Ve quién debe dinero y a quién
- Mantén las cuentas claras

### 5. **Personalizar**
- **Idioma**: Botones ES/EN en la esquina superior derecha
- **Tema**: Botones ☀️🌙🌈 para cambiar colores
- **Moneda**: Selector de moneda global

## 🌍 Monedas Soportadas

La aplicación incluye más de 25 monedas:

| Moneda | Código | Símbolo |
|--------|--------|---------|
| Dólar Estadounidense | USD | $ |
| Euro | EUR | € |
| Libra Esterlina | GBP | £ |
| Yen Japonés | JPY | ¥ |
| Peso Argentino | ARS | $ |
| Real Brasileño | BRL | R$ |
| Peso Mexicano | MXN | $ |
| Y muchas más... | | |

## 🎨 Temas Disponibles

### ☀️ **Modo Claro**
- Fondo blanco limpio
- Texto oscuro para máxima legibilidad
- Colores suaves y profesionales

### 🌙 **Modo Oscuro**
- Fondo oscuro que reduce la fatiga visual
- Texto claro con excelente contraste
- Perfecto para uso nocturno

### 🌈 **Modo Vibrante**
- Fondo intermedio con colores vibrantes
- Gradientes animados y efectos visuales
- Diseño moderno y llamativo

## 🔧 Configuración Avanzada

### Variables de Entorno
```bash
PORT=3000                    # Puerto del servidor
NODE_ENV=development         # Entorno de ejecución
```

### Scripts Disponibles
```bash
npm start                    # Iniciar aplicación
npm run dev                  # Modo desarrollo
npm run init-db             # Inicializar base de datos
```

## 🤝 Contribuir

1. **Fork** el repositorio
2. Crea una **rama de feature** (`git checkout -b feature/nueva-caracteristica`)
3. **Commit** tus cambios (`git commit -am 'Agregar nueva característica'`)
4. **Push** a la rama (`git push origin feature/nueva-caracteristica`)
5. Crea un **Pull Request**

### Guías de Contribución
- Mantén el código limpio y bien documentado
- Agrega traducciones para nuevas funcionalidades
- Prueba en todos los temas y idiomas
- Asegúrate de que sea responsivo

## 📄 Licencia

MIT License - ver archivo LICENSE para detalles

## 🆘 Soporte

Si encuentras algún problema o tienes preguntas:

1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema

## 🎉 Características Destacadas

- ✅ **Sin dependencias externas** en el frontend
- ✅ **Modales personalizados** sin bibliotecas
- ✅ **Sistema de temas** completamente funcional
- ✅ **Internacionalización** completa
- ✅ **API RESTful** bien estructurada
- ✅ **Base de datos** auto-inicializable
- ✅ **Diseño responsivo** para todos los dispositivos
- ✅ **Accesibilidad** con navegación por teclado

---

**¡Disfruta gestionando tus gastos compartidos de manera inteligente! 💰✨**
