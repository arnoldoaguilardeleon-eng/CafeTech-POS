<div align="center">

# ☕ CaféTech POS

### El punto de venta de tu cafetería, en la palma de tu mano

Cobra pedidos, controla el inventario y revisa tus ventas desde el celular o el navegador.

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)

</div>

---

## 🧾 ¿Qué es CaféTech?

Cuando una cafetería tiene mucha gente, anotar pedidos en papel o en una libreta es lento y se presta a errores. **CaféTech POS** resuelve eso: es una aplicación que reemplaza la caja registradora tradicional. El cajero toma el pedido en la pantalla, cobra, entrega el ticket, y el dueño puede ver cómo van las ventas en cualquier momento.

Funciona en **Android, iPhone y también en el navegador**, con el mismo código.

## ✨ ¿Qué puede hacer?

| | |
|---|---|
| 🔐 **Acceso por rol** | Cada persona entra con su correo y un PIN de 4 dígitos. Hay dos perfiles: **cajero** y **administrador**, y cada uno ve solo lo que necesita. |
| 🛒 **Tomar pedidos** | Productos organizados por categorías, con su detalle, y un carrito que se va armando mientras el cliente decide. |
| 💵 **Cobrar fácil** | Pago en efectivo (calcula el cambio solo, con botones de montos rápidos) o con tarjeta. |
| 🧾 **Ticket de venta** | Al terminar el cobro se genera el ticket con el resumen de la compra. |
| 📊 **Panel de ventas** | El administrador ve métricas del negocio de un vistazo, sin hacer cuentas a mano. |
| 📦 **Inventario** | Control de lo que hay en existencia, con avisos para no quedarse sin producto. |
| 👥 **Usuarios** | El administrador crea cuentas para su equipo y puede desactivar el acceso de quien ya no trabaja ahí. |
| 🔒 **Cierre de caja** | Al terminar el día se cierra la caja y se bloquea el cobro. |
| 📶 **Si se va el internet** | Las ventas se guardan en el teléfono y se envían solas cuando regresa la conexión. |
| 🌙 **Modo oscuro** | Pantalla cómoda para trabajar con poca luz, con un solo toque. |
| ♿ **Accesibilidad** | Opciones para que la app sea cómoda de leer y usar para más personas. |

## 🛠️ Tecnologías, explicadas sin tecnicismos

Cada herramienta que se usó tiene un trabajo concreto. Así se reparten las tareas:

| Tecnología | ¿Qué es? | ¿Para qué se usó aquí? |
|---|---|---|
| **React Native** | Una forma de programar apps que sirve para Android y iPhone a la vez. | Escribir la app una sola vez en lugar de hacer dos aplicaciones distintas. |
| **Expo** | Un conjunto de herramientas que facilita crear y probar apps móviles. | Probar la app en un celular real en segundos y publicarla también como página web. |
| **TypeScript** | JavaScript con "corrector ortográfico": avisa de errores antes de ejecutar. | Evitar fallos tontos y hacer que el código sea más claro de entender. |
| **Supabase** | Una base de datos en internet (como una hoja de cálculo muy poderosa en la nube). | Guardar usuarios, productos, inventario y ventas para que no se pierdan al cerrar la app. |
| **React Navigation** | El sistema que mueve al usuario de una pantalla a otra. | Las pestañas de abajo y el paso entre pedido, pago y ticket. |
| **AsyncStorage** | Una pequeña memoria dentro del propio teléfono. | Recordar preferencias como el modo oscuro y guardar ventas pendientes cuando no hay internet. |
| **React Native SVG** | Herramienta para dibujar gráficos que se ven nítidos en cualquier pantalla. | Iconos y elementos visuales sin que se vean borrosos. |
| **Fuentes Lora e Inter** | Dos tipos de letra. | Lora (con adornos, elegante) para títulos y la marca; Inter (limpia) para leer fácil el resto. |

### 🎨 Diseño

La paleta mezcla **café oscuro con crema**, pensada para que se vea elegante y se lea bien incluso con luz variable en el mostrador.

## 🚀 Cómo probarla en tu computadora

**Necesitas:** [Node.js](https://nodejs.org) y una cuenta gratuita en [Supabase](https://supabase.com).

**1. Descarga el proyecto**

```bash
git clone https://github.com/arnoldoaguilardeleon-eng/CafeTech-POS.git
cd CafeTech-POS
npm install
```

**2. Prepara la base de datos.** En Supabase crea un proyecto nuevo, abre *SQL Editor*, pega el contenido de [`database/schema.sql`](database/schema.sql) y presiona *Run*. Eso crea las tablas y un usuario de ejemplo (`admin@cafetech.com`, PIN `1234`) para que puedas entrar de inmediato.

**3. Conecta la app con tu base de datos.** Crea un archivo llamado `.env` en la carpeta del proyecto con los datos de tu proyecto de Supabase (los encuentras en *Project Settings → API*):

```
EXPO_PUBLIC_SUPABASE_URL=la_url_de_tu_proyecto
EXPO_PUBLIC_SUPABASE_ANON_KEY=tu_clave_publica_anon
```

> Por seguridad, estos datos no se suben a GitHub: cada persona usa los suyos.

**4. Inicia la app**

```bash
npm start
```

Luego elige cómo verla:
- 📱 **En tu celular:** instala la app *Expo Go* y escanea el código QR.
- 🌐 **En el navegador:** presiona la tecla `w`.

## 🗂️ Cómo está organizado el proyecto

```
├── database/     El archivo SQL que crea las tablas en Supabase
└── src/
    ├── screens/      Cada pantalla de la app (login, pedido, pago, ticket, panel...)
    ├── components/   Piezas reutilizables: botones, logo, iconos
    ├── navigation/   Cómo se pasa de una pantalla a otra
    ├── context/      La información compartida (pedido actual, inventario, usuarios)
    ├── theme/        Colores, tipografía, modo oscuro y accesibilidad
    ├── data/         Tipos y datos base
    └── lib/          Conexión con la base de datos
```

## 🔭 Mejoras futuras

Este proyecto nació como trabajo escolar y está pensado para aprender. Si se llevara a un negocio real, estos serían los siguientes pasos:

- **Seguridad del acceso:** hoy la app valida el PIN por su cuenta y los PIN se guardan como texto simple. Lo ideal sería usar Supabase Auth, guardar las credenciales cifradas y restringir los permisos de la base de datos según el rol de cada persona.
- **Pagos con tarjeta reales:** actualmente se registra el método de pago, pero no se conecta con una terminal bancaria.
- **Pruebas automáticas** para las partes más importantes, como el cálculo de totales y cambio.
- **Reportes descargables** de ventas por día o por mes.

## 👨‍💻 Autor

**Arnoldo Aguilar de León**: estudiante de Ingeniería en Sistemas Computacionales en el Instituto Tecnológico de Nuevo León.


---

<div align="center">
Hecho con ☕ y mucho código
</div>
