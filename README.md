# LifeOS

**Personal Operating System** — una aplicación personal para organizar tareas, hábitos, objetivos y proyectos.

## Estado
Versión inicial `0.1.0`. Incluye un Dashboard responsive con datos de demostración, interacciones locales y persistencia en IndexedDB.

## Stack
- React + TypeScript
- Vite
- Lucide React
- IndexedDB (sin backend ni cuenta externa)

## Requisitos
- Node.js 20.19+ o 22.12+
- npm

## Ejecutar localmente
```bash
npm install
npm run dev
```

## Comprobar compilación
```bash
npm run build
npm run preview
```

## Estructura
```text
src/
  lib/db.ts       # Persistencia local IndexedDB
  types.ts        # Tipos compartidos
  App.tsx         # Shell y Dashboard inicial
  main.tsx        # Punto de entrada
  styles.css      # Sistema visual responsive
```

## Alcance de esta versión
- Navegación inicial entre los ocho módulos.
- Dashboard con indicadores, tareas, hábitos, objetivos y actividad semanal.
- Completar tareas y hábitos.
- Añadir tareas.
- Búsqueda de tareas.
- Guardado local en IndexedDB.

Los módulos Calendar, Goals, Projects y Analytics tienen navegación inicial, pero todavía no implementan sus flujos completos. Los datos de objetivos y gráficos son ilustrativos y no deben interpretarse como métricas calculadas.

## Privacidad y funcionamiento offline
La información de tareas y hábitos se guarda en IndexedDB en el navegador. No se envía a ningún servidor. Si el almacenamiento local no está disponible, la app muestra un aviso y evita sobrescribir los datos guardados con los valores de demostración. Las fuentes de Google Fonts requieren conexión para descargarse; el resto de la interfaz funciona localmente una vez instaladas las dependencias.

## Próximos hitos
1. Ajustar el Dashboard contra la exportación original de Stitch.
2. Completar CRUD de tareas y hábitos.
3. Implementar Calendar, Goals y Projects.
4. Añadir PWA y estrategia de sincronización opcional.
5. Añadir pruebas y validaciones.
