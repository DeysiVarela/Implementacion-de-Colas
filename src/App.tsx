import { useState, type FormEvent } from "react";
import { AVLNode } from "./structures/avl";
import { TaskManager } from "./structures/taskManager";
import type { NewTask, Priority, Task } from "./structures/types";

function dateInDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function createDemoManager(): TaskManager {
  const manager = new TaskManager();
  const examples: NewTask[] = [
    {
      id: "101",
      description: "Estudiar para el examen",
      priority: "alta",
      dueDate: dateInDays(1),
    },
    {
      id: "102",
      description: "Comprar útiles escolares",
      priority: "media",
      dueDate: dateInDays(3),
    },
    {
      id: "103",
      description: "Revisar correos electrónicos",
      priority: "baja",
      dueDate: dateInDays(5),
    },
  ];

  examples.forEach((task) => manager.add(task));
  return manager;
}

function formatDate(value: string): string {
  return new Date(`${value}T00:00:00`).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function priorityLabel(priority: Priority): string {
  return { alta: "Alta", media: "Media", baja: "Baja" }[priority];
}

export default function App() {
  const [manager] = useState(createDemoManager);
  const [tasks, setTasks] = useState<Task[]>(manager.allTasks());
  const [id, setId] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("media");
  const [dueDate, setDueDate] = useState(dateInDays(2));
  const [searchId, setSearchId] = useState("");
  const [searchResult, setSearchResult] = useState<Task | null | undefined>();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const root = manager.avlRoot;
  const nextTask = manager.nextTask();

  function refreshTasks(): void {
    setTasks(manager.allTasks());
  }

  function handleAdd(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setError("");
    setNotice("");

    const newTask: NewTask = {
      id: id.trim(),
      description: description.trim(),
      priority,
      dueDate,
    };

    if (!newTask.id || !newTask.description || !newTask.dueDate) {
      setError("Completa todos los campos antes de agregar la tarea.");
      return;
    }
    if (manager.search(newTask.id) !== undefined) {
      setError(`Ya existe una tarea con el ID ${newTask.id}.`);
      return;
    }

    manager.add(newTask);
    refreshTasks();
    setId("");
    setDescription("");
    setNotice(`Tarea ${newTask.id} agregada a la cola e indexada en el árbol AVL.`);
  }

  function handleSearch(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const normalizedId = searchId.trim();
    if (!normalizedId) {
      setSearchResult(null);
      return;
    }
    setSearchResult(manager.search(normalizedId) ?? null);
  }

  function handleComplete(taskId: string): void {
    const removed = manager.complete(taskId);
    if (removed !== undefined) {
      refreshTasks();
      if (searchResult?.id === taskId) {
        setSearchResult(null);
      }
      setNotice(`Tarea ${taskId} completada y eliminada de ambas estructuras.`);
      setError("");
    }
  }

  function handleTakeNext(): void {
    const removed = manager.takeNext();
    if (removed === undefined) {
      setNotice("No hay tareas pendientes en la cola.");
      return;
    }
    refreshTasks();
    if (searchResult?.id === removed.id) {
      setSearchResult(null);
    }
    setNotice(`Se atendió "${removed.description}" (ID ${removed.id}).`);
    setError("");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Cola de tareas, inicio">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>cola<span className="brand-accent">.lab</span></span>
        </a>
        <div className="topbar-meta">
          <span className="status-dot" />
          Estructuras en memoria
          <span className="topbar-divider" />
          <span className="avatar" aria-label="Proyecto de clase">ADA</span>
        </div>
      </header>

      <main className="page-content">
        <section className="page-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> PROYECTO ADA · ESTRUCTURAS DE DATOS</div>
            <h1>Centro de tareas</h1>
            <p>Prioriza lo importante. Encuentra cualquier tarea en un instante.</p>
          </div>
          <button className="primary-button heading-action" onClick={handleTakeNext} disabled={!nextTask}>
            <span aria-hidden="true">↗</span> Atender siguiente
          </button>
        </section>

        {notice && <div className="notice" role="status">{notice}</div>}
        {error && <div className="error-message" role="alert">{error}</div>}

        <section className="metrics-grid" aria-label="Resumen de estructuras">
          <article className="metric-card">
            <div className="metric-icon blue-icon" aria-hidden="true">▤</div>
            <div className="metric-label">TAREAS PENDIENTES</div>
            <div className="metric-value">{tasks.length}<span> tareas</span></div>
            <div className="metric-footnote"><span className="metric-dot blue-dot" /> En cola de prioridad</div>
          </article>
          <article className="metric-card">
            <div className="metric-icon violet-icon" aria-hidden="true">⌘</div>
            <div className="metric-label">ALTURA DEL ÁRBOL AVL</div>
            <div className="metric-value">{manager.avlHeight}<span> niveles</span></div>
            <div className="metric-footnote">Búsqueda balanceada O(log n)</div>
          </article>
          <article className="metric-card next-metric">
            <div className="metric-icon amber-icon" aria-hidden="true">↗</div>
            <div className="metric-label">MÁXIMA PRIORIDAD</div>
            {nextTask ? (
              <>
                <div className="metric-value next-title">{nextTask.description}</div>
                <div className="metric-footnote">
                  ID {nextTask.id}<span className="metric-separator">·</span>
                  <span className={`priority-text ${nextTask.priority}`}>{priorityLabel(nextTask.priority)}</span>
                </div>
              </>
            ) : (
              <div className="metric-value next-title">Sin tareas pendientes</div>
            )}
          </article>
        </section>

        <div className="work-grid">
          <section className="panel form-panel">
            <div className="panel-heading">
              <div className="panel-title-wrap">
                <span className="section-icon add-icon" aria-hidden="true">+</span>
                <div>
                  <h2>Nueva tarea</h2>
                  <p>Agrega una solicitud al sistema</p>
                </div>
              </div>
              <span className="step-pill">01 / INGRESO</span>
            </div>

            <form className="task-form" onSubmit={handleAdd}>
              <label>
                Identificador único
                <input value={id} onChange={(event) => setId(event.target.value)} placeholder="Ej. 104" required />
              </label>
              <label>
                Descripción
                <input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="¿Qué necesitas hacer?" required />
              </label>
              <div className="form-row">
                <label>
                  Prioridad
                  <select
                    value={priority}
                    onChange={(event) => {
                      const value = event.currentTarget.value;
                      if (value === "alta" || value === "media" || value === "baja") {
                        setPriority(value);
                      }
                    }}
                  >
                    <option value="alta">Alta</option>
                    <option value="media">Media</option>
                    <option value="baja">Baja</option>
                  </select>
                </label>
                <label>
                  Fecha límite
                  <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} required />
                </label>
              </div>
              <button className="primary-button add-button" type="submit">
                Agregar a la cola <span aria-hidden="true">↗</span>
              </button>
            </form>

            <div className="form-hint">
              <span className="hint-icon" aria-hidden="true">i</span>
              Se registra en el montículo y en el índice AVL al mismo tiempo.
            </div>
          </section>

          <section className="panel search-panel">
            <div className="panel-heading">
              <div className="panel-title-wrap">
                <span className="section-icon search-icon" aria-hidden="true">⌕</span>
                <div>
                  <h2>Buscar por ID</h2>
                  <p>Consulta directa en el árbol AVL</p>
                </div>
              </div>
              <span className="complexity-pill">O(log n)</span>
            </div>
            <form className="search-form" onSubmit={handleSearch}>
              <label className="sr-only" htmlFor="search-id">Identificador de tarea</label>
              <input id="search-id" value={searchId} onChange={(event) => setSearchId(event.target.value)} placeholder="Escribe un ID, ej. 101" />
              <button className="secondary-button" type="submit">Buscar <span aria-hidden="true">⌕</span></button>
            </form>
            <div className="search-result" aria-live="polite">
              {searchResult === undefined ? (
                <div className="empty-search">
                  <span className="search-decoration" aria-hidden="true">⌕</span>
                  <strong>Tu resultado aparecerá aquí</strong>
                  <span>Ingresa el ID único de la tarea</span>
                </div>
              ) : searchResult === null ? (
                <div className="not-found"><span aria-hidden="true">!</span> No se encontró una tarea con ese ID.</div>
              ) : (
                <TaskDetails task={searchResult} />
              )}
            </div>
            <div className="search-foot"><span className="tiny-tree-icon" aria-hidden="true">⌘</span> Índice AVL <span>·</span> {manager.avlHeight} niveles</div>
          </section>
        </div>

        <section className="panel queue-panel">
          <div className="panel-heading queue-heading">
            <div className="panel-title-wrap">
              <span className="section-icon queue-icon" aria-hidden="true">▤</span>
              <div>
                <h2>Cola de prioridad</h2>
                <p>Montículo binario máximo · la raíz siempre es la tarea más urgente</p>
              </div>
            </div>
            <span className="count-pill">{tasks.length} {tasks.length === 1 ? "tarea" : "tareas"}</span>
          </div>

          {tasks.length === 0 ? (
            <div className="empty-queue">
              <span aria-hidden="true">▤</span>
              <strong>La cola está vacía</strong>
              <p>Agrega una tarea para verla aquí y en las estructuras de datos.</p>
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr><th>TAREA</th><th>ID</th><th>PRIORIDAD</th><th>FECHA LÍMITE</th><th>ESTADO</th><th><span className="sr-only">Acciones</span></th></tr>
                </thead>
                <tbody>
                  {tasks.map((task, index) => (
                    <tr key={task.id}>
                      <td><span className={`queue-rank ${index === 0 ? "rank-first" : ""}`}>{index === 0 ? "↗" : `[${index}]`}</span><span className="task-name">{task.description}</span></td>
                      <td><code className="task-id">#{task.id}</code></td>
                      <td><span className={`priority-badge ${task.priority}`}><span />{priorityLabel(task.priority)}</span></td>
                      <td className="date-cell">{formatDate(task.dueDate)}</td>
                      <td><span className="pending-status"><span />Pendiente</span></td>
                      <td className="action-cell"><button className="complete-button" onClick={() => handleComplete(task.id)}>Completar</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="queue-footer">
            <span><span className="heap-marker" /> Montículo binario máximo</span>
            <span>Prioridad → Fecha límite → Orden de ingreso</span>
          </div>
        </section>

        <section className="structures-grid">
          <article className="panel structure-panel">
            <div className="panel-heading compact-heading">
              <div className="panel-title-wrap">
                <span className="structure-mark heap-mark" aria-hidden="true">H</span>
                <div><h2>Montículo binario</h2><p>Representación por niveles (arreglo)</p></div>
              </div>
              <span className="complexity-pill">Insertar O(log n)</span>
            </div>
            {tasks.length === 0 ? (
              <p className="structure-empty">Sin elementos en el montículo.</p>
            ) : (
              <>
                <div className="heap-root-label">RAÍZ · SIGUIENTE A ATENDER</div>
                <div className="heap-root">
                  <span className="heap-root-number">0</span>
                  <strong>{tasks[0].description}</strong>
                  <span className={`priority-badge ${tasks[0].priority}`}><span />{priorityLabel(tasks[0].priority)}</span>
                </div>
                <div className="heap-array-label">ARREGLO INTERNO</div>
                <div className="heap-array">
                  {tasks.map((task, index) => (
                    <div className={`heap-item ${index === 0 ? "heap-item-root" : ""}`} key={task.id}>
                      <span className="heap-index">[{index}]</span>
                      <span className={`heap-level-dot ${task.priority}`} />
                      <span>#{task.id}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </article>

          <article className="panel structure-panel avl-panel">
            <div className="panel-heading compact-heading">
              <div className="panel-title-wrap">
                <span className="structure-mark avl-mark" aria-hidden="true">A</span>
                <div><h2>Árbol AVL</h2><p>Índice ordenado por identificador</p></div>
              </div>
              <span className="complexity-pill violet-complexity">Buscar O(log n)</span>
            </div>
            {root === null ? (
              <p className="structure-empty">Sin elementos en el árbol AVL.</p>
            ) : (
              <div className="avl-tree" aria-label="Visualización del árbol AVL">
                <TreeNode node={root} />
              </div>
            )}
            <div className="avl-footer"><span>Rotaciones automáticas</span><span>Altura: {manager.avlHeight}</span></div>
          </article>
        </section>

        <footer className="page-footer">
          <span>Implementación de Colas de Prioridad</span>
          <span>Montículo binario + Árbol AVL <span className="footer-dot">·</span> ADA I</span>
        </footer>
      </main>
    </div>
  );
}

function TaskDetails({ task }: { task: Task }) {
  return (
    <div className="result-card">
      <div className="result-card-head"><span className="result-check" aria-hidden="true">✓</span><span>Tarea encontrada</span><code>#{task.id}</code></div>
      <strong>{task.description}</strong>
      <div className="result-card-meta">
        <span className={`priority-badge ${task.priority}`}><span />{priorityLabel(task.priority)}</span>
        <span>Vence el {formatDate(task.dueDate)}</span>
      </div>
    </div>
  );
}

function TreeNode({ node }: { node: AVLNode<Task> }) {
  return (
    <div className="tree-branch">
      <div className={`tree-node ${node.left || node.right ? "tree-node-parent" : ""}`} title={node.value.description}>
        {node.key}
      </div>
      {(node.left || node.right) && (
        <div className="tree-children">
          {node.left ? <TreeNode node={node.left} /> : <div className="tree-placeholder" />}
          {node.right ? <TreeNode node={node.right} /> : <div className="tree-placeholder" />}
        </div>
      )}
    </div>
  );
}
