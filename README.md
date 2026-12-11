# Cola de tareas — Montículo binario + Árbol AVL

Aplicación web local para gestionar tareas pendientes usando dos estructuras implementadas desde cero:

- **Montículo binario máximo:** prioriza tareas por nivel (alta, media y baja). Si varias tareas tienen la misma prioridad, atiende primero la fecha límite más próxima y luego la que ingresó primero.
- **Árbol AVL:** indexa las tareas por ID único y se reequilibra automáticamente al insertar o eliminar.

La interfaz muestra la cola, la tarea siguiente, el arreglo interno del montículo y la forma actual del árbol AVL. Los datos se mantienen en memoria y se reinician al recargar la página.

## Requisitos

- Node.js 20 o superior
- npm

## Ejecutar el proyecto

1. Clona el repositorio y entra en su carpeta:

   ```bash
   git clone https://github.com/DeysiVarela/Implementacion-de-Colas.git
   cd Implementacion-de-Colas
   ```

2. Instala las dependencias:

   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

4. Abre en el navegador la dirección que muestra Vite (normalmente `http://localhost:5173`).

La aplicación inicia con tres tareas de ejemplo. Puedes agregar tareas, buscarlas por ID, completarlas desde la tabla o atender la tarea más prioritaria.

## Pruebas y compilación

```bash
npm test
npm run build
```

Las pruebas verifican el orden y la extracción del montículo, la eliminación de elementos arbitrarios, el balance y las búsquedas del AVL, y la sincronización de ambas estructuras.

## Operaciones y complejidad

| Operación | Estructura | Complejidad |
|---|---|---:|
| Insertar tarea | Montículo + AVL | O(log n) |
| Consultar siguiente tarea | Raíz del montículo | O(1) |
| Atender siguiente tarea | Montículo + AVL | O(log n) |
| Buscar por ID | Árbol AVL | O(log n) |
| Completar tarea por ID | AVL + montículo indexado | O(log n) |

El montículo mantiene un mapa auxiliar de ID a posición para poder quitar una tarea completada sin recorrer el arreglo.

## Estructura del proyecto

```text
src/
├── App.tsx
├── main.tsx
├── styles.css
└── structures/
    ├── avl.ts
    ├── avl.test.ts
    ├── heap.ts
    ├── heap.test.ts
    ├── taskManager.ts
    ├── taskManager.test.ts
    └── types.ts
```

## Distribución sugerida para el grupo

1. **Montículo y cola de prioridad:** `heap.ts` y sus pruebas.
2. **Árbol AVL e indexación:** `avl.ts` y sus pruebas.
3. **Integración y presentación:** `taskManager.ts`, interfaz, pruebas de integración y documentación.
