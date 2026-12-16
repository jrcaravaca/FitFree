# Historial de Desarrollo y Arquitectura: FitFree

## 1. Información sobre el proyecto
- **Nombre:** FitFree (Apliación web progresiva de gestión nutricional y cambio físico)
- **Stack:**
    - **Backend:** Django, Django REST Framework, SQLite
    - **Frontend:** React + Vite, Tailwind CSS (Arquitectura PWA)
    - **Integraciones:** API Open Food Facts, API Gemini 

## 2. Registro de sesiones y progreso

- **24/10/26:** 
    -Creación de la estructura base del repositorio, configuración del enterno virtual, implementación de dependencias base e inicialización del proyecto central de Django 8 (core).
- **25/10/26:**
    -Creación de la app usuarios e inclusión en INSTALLED_APPS dentro de core/settings.py
- **31/10/26:**
    - Creación de los modelos PerfilUsuario y ObjetivoUsuario
    - Hacer migraciones de los modelos
    - Creación de la app 'alimentos' para la gestión de los alimentos
    - Creación de modelo alimento y migración. 
- 
    - Creacion de la app registros, creación de modelos Registro y Alimento consumido. 
    - Registro de modelos en admin de Django
    - Implementación de Django Rest Framework, creacion de la primera vista de la API y enlazado mediante urls.
    - Pruebas de funcionamiento
-   **09/11/26:**
    - Creada la vista 'AlimentoDetailView' basada en 'RetrieveUpdateDestroyAPIView', registrar ruta dinámica y probar respuesta buscando elementos adicionales en la API navegable de DRF
    - Creado serilizerS para la app usuarios (PerfilUsuarioSerializer y ObjetivoUsuarioSerializer)
    - Implementación de vistas DRF y enrutamiento. 
    **11/11/2026**
    - Serializacion anidada, creados 'AlimentoConsumidoSerializer' y 'RegistroSerializer'
    - Intregacion entre apps reutilizando 'AlimentoSerializer' en el campo de lectura 'alimento_detalle' para devolver la información
    - Configurado 'many=True' sobre la relación invirtiendo el 'related_name='alimentos_consumidos' para devolver la lista de alimentos anidada dentro de cada comida
    - Creadas vistas para registros y alimentos consumidos
    - Definidos endpoints para gestionar cabeceras y adicion/modificacion de items de alimentos consumidos por gramios
    - Conectar urls de registros y habilitar endpoints más pruebas de funcionamiento
    **14/11/2026**
    - Añadir cálculo automatico de macronutrientes en registros
    - Configuración de CORS para integración con Frontend
    - Instalación y configuración de SimplJWT y habilitados sus endpoints para la creación y refresco de tokens de acceso
    **24/11/2026**
    - Creado 'RegistroUsuarioSerializer' y 'RegistroUsuarioView' con generación automática de 'PerfilUsuario' y  'ObjetivoUsuario'
    - Aislamiento de datos, protegiendo las rutas 'api/usuarios/perfil/' y 'api/usuarios/objetivo' con 'IsAuthenticated, resolviendo el objeto directamente desde 'request.user' sin exponer IDs en la URL
    - Protegidos el endpoint de registros con 'IsAuthenticated'
    - Filtrado de querysets por 'request.user' e inyeccion automática del usuario autenticado mediante 'perform_create'
    - Añadida comprobación en 'AlimentoConsumidoCreateView' para impedir asociar alimentos a comidas de otros usuarios
    **26/11/2026**
    - Configurado 'IsAuthenticatedOrReadOnly' en views de alimentos para proteger la escritura en el catálogo nutricional y añadido filtrado por parámetro '?search=' y ordenación alfábetica en el listado de alimentos
    - Creado proyecto frontend (React + TS + TailwindCSS), instalados 'axios', 'react-router-dom', 'lucide-react' y 'tailwindcss', además de integrar el plugin de Tailwind en la configuración de vite y comprobado que todo arranque y funcione
    - Definidas interfaces TypeScript alineadas con los serializadores de Django
    - Configurada instancia centralizada de Axios con inyeccion automáticate de `Bearer` token y renovación transparente ante respuestas `401` mediante `refresh_token`
    **05/12/2026**
    - Creado `autProvider` y el hook `useAuth` para gestionar el estado `isAuthenticated` y las operaciones de login, register y logout contra los endpoints de JWT de Django
    - Frontend (`src/pages/AuthPage.tsx` y `src/App.tsx`):** Creado formulario dual de Login/Registro con manejo de errores y configurado enrutamiento protegido (`RutaPrivada`) con `react-router-dom`.
    - Correcciones de integracion Ajustada `baseURL` en `client.ts`, barras finales `/` en endpoints JWT y permitidos valores nulos (`null=True, blank=True`) en los campos biométricos iniciales de `PerfilUsuario` con su respectiva migración.
    **10/12/2026**
    - Creacion del componente layout
    - Creacion de página de Alimentos
    - Conexion de páginas creadas con el backend y pruebas de funcionamiento + corrección de errores
    **16/12/2026**
    - Creación de la página de diario
    - Ajustes de errores tipograficos que impedian el correcto funcionamiento
    - Conexión con la página.
    - Actualizar paleta de colores, cambiado los tonos azules por zinc y los colores verdes por naranja.
    - Editar Diario page para añadir barra de progreso y objetivos de prueba hasta que configuremos los del usuario. 