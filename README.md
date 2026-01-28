# HexShop - E-commerce con Arquitectura Hexagonal

Un e-commerce moderno construido con Next.js 14, TypeScript y Arquitectura Hexagonal (Ports & Adapters), integrado con Contentful CMS y Algolia Search.

> **🎉 Versión 2.0 - Refactorizado con Arquitectura Hexagonal Correcta**
> 
> - ✅ **Rich Domain Model**: Entidades con comportamiento, no solo datos
> - ✅ **Use Cases con orquestación**: Validaciones y lógica de aplicación
> - ✅ **Adaptadores limpios**: Solo persistencia (de 200 → 65 líneas)
> - ✅ **Separación de responsabilidades**: Cada capa con su propósito claro
> 
> 📚 **Documentación**: [ARCHITECTURE.md](ARCHITECTURE.md) | [REFACTORING_SUMMARY.md](REFACTORING_SUMMARY.md) | [BEFORE_AFTER.md](BEFORE_AFTER.md)

## 🏗️ Arquitectura

Este proyecto implementa **Arquitectura Hexagonal** (también conocida como Ports & Adapters), que separa la lógica de negocio de las dependencias externas:

\`\`\`
src/
├── core/                      # Capa de Dominio (independiente)
│   ├── domain/               # Entidades y Value Objects
│   └── application/          # Casos de Uso y Ports
│       ├── ports/           # Interfaces (contratos)
│       └── use-cases/       # Lógica de negocio
│
├── infrastructure/           # Capa de Infraestructura
│   ├── adapters/            # Implementaciones de Ports
│   ├── ui/                  # Componentes React
│   └── di/                  # Inyección de Dependencias
│
├── app/                     # Next.js App Router
├── config/                  # Configuración
└── lib/                     # Utilidades compartidas
\`\`\`

### Ventajas de esta arquitectura:

- ✅ **Testeable**: Lógica de negocio aislada y fácil de testear
- ✅ **Mantenible**: Separación clara de responsabilidades
- ✅ **Flexible**: Fácil cambiar adaptadores (ej: cambiar Algolia por Elasticsearch)
- ✅ **Escalable**: Estructura organizada que crece de forma ordenada

## 🚀 Características

- ✨ **Next.js 14** con App Router y React Server Components
- 🎨 **TypeScript** con tipado estricto
- 🏛️ **Arquitectura Hexagonal** (Clean Architecture)
- 📝 **Contentful CMS** para gestión de contenido
- 🔍 **Algolia Search** para búsqueda de productos
- 🛒 **Carrito de compras** con LocalStorage
- 🔔 **Sistema de notificaciones** (Toast)
- 🎯 **Manejo de errores centralizado**
- 🔐 **Validación y sanitización** de datos
- 📊 **SEO optimizado** con metadata dinámica
- 🎭 **Loading states** y skeleton loaders
- 📱 **Responsive design**

## 📋 Pre-requisitos

- Node.js 18+ 
- npm/yarn/pnpm
- Cuenta de Contentful (opcional, usa mock data por defecto)
- Cuenta de Algolia (opcional, usa mock data por defecto)

## 🛠️ Instalación

1. **Clonar el repositorio**
\`\`\`bash
git clone <repository-url>
cd AppContenful
\`\`\`

2. **Instalar dependencias**
\`\`\`bash
npm install
\`\`\`

3. **Configurar variables de entorno**
\`\`\`bash
cp .env.example .env.local
\`\`\`

Edita \`.env.local\` con tus credenciales.

4. **Ejecutar en modo desarrollo**
\`\`\`bash
npm run dev
\`\`\`

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📦 Scripts Disponibles

\`\`\`bash
npm run dev      # Inicia servidor de desarrollo
npm run build    # Construye para producción
npm run start    # Inicia servidor de producción
npm run lint     # Ejecuta ESLint
\`\`\`

## 🔌 Integración con Servicios Externos

Consulta \`.env.example\` para ver todas las variables requeridas.

**Nota:** Si no configuras estos servicios, la aplicación funcionará con datos mock.

## 🎯 Casos de Uso Principales

- GetHomePageContentUseCase
- SearchProductsUseCase
- GetProductDetailUseCase
- GetCategoryFacetsUseCase
- Cart Management Use Cases

## 📈 Performance

- ⚡ React Server Components
- 🖼️ Optimización de imágenes con next/image
- 📦 Code splitting automático
- 🎯 Lazy loading
- 💾 Caching estratégico

## 🔒 Seguridad

- ✅ Validación de entrada
- ✅ Sanitización de datos
- ✅ XSS prevention
- ✅ Type-safe environment variables

## 🌐 SEO

- ✅ Metadata dinámica
- ✅ Open Graph tags
- ✅ JSON-LD structured data
- ✅ Canonical URLs

---

**Hecho con ❤️ usando Next.js y Arquitectura Hexagonal**
