import React, { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);

  const API_URL = 'http://localhost:5000/api/tasks';

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(API_URL);
      setTasks(res.data);
    } catch (err) {
      console.error('Error al cargar tareas:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return alert('El título es obligatorio');

    try {
      if (editingId) {
        // Actualizar tarea
        const res = await axios.put(`${API_URL}/${editingId}`, { title, description });
        setTasks(tasks.map(t => t._id === editingId ? res.data : t));
        setEditingId(null);
      } else {
        // Crear nueva tarea
        const res = await axios.post(API_URL, { title, description });
        setTasks([res.data, ...tasks]);
      }
      setTitle('');
      setDescription('');
    } catch (err) {
      console.error('Error al guardar tarea:', err);
      alert('No se pudo guardar la tarea');
    }
  };

  const handleEdit = (task) => {
    setTitle(task.title);
    setDescription(task.description || '');
    setEditingId(task._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que quieres eliminar esta tarea?')) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      setTasks(tasks.filter(t => t._id !== id));
    } catch (err) {
      console.error('Error al eliminar:', err);
      alert('No se pudo eliminar la tarea');
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const res = await axios.put(`${API_URL}/${task._id}`, {
        completed: !task.completed
      });
      setTasks(tasks.map(t => t._id === task._id ? res.data : t));
    } catch (err) {
      console.error('Error al cambiar estado:', err);
    }
  };

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-5">Administrador de Tareas</h1>

      {/* Formulario */}
      <form onSubmit={handleSubmit} className="mb-5 card p-4 shadow-sm">
        <div className="mb-3">
          <input
            type="text"
            className="form-control"
            placeholder="Título de la tarea *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <textarea
            className="form-control"
            placeholder="Descripción (opcional)"
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <button type="submit" className="btn btn-primary me-2">
            {editingId ? 'Guardar cambios' : 'Agregar tarea'}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => {
                setEditingId(null);
                setTitle('');
                setDescription('');
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {/* Lista de tareas */}
      {tasks.length === 0 ? (
        <p className="text-center text-muted">No hay tareas aún. ¡Agrega una!</p>
      ) : (
        <div className="list-group">
          {tasks.map(task => (
            <div
              key={task._id}
              className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
            >
              <div className="flex-grow-1">
                <h5
                  className="mb-1"
                  style={{
                    textDecoration: task.completed ? 'line-through' : 'none',
                    color: task.completed ? '#6c757d' : 'inherit'
                  }}
                >
                  {task.title}
                </h5>
                {task.description && (
                  <p className="mb-1 text-muted small">{task.description}</p>
                )}
                <small className="text-muted">
                  {new Date(task.createdAt).toLocaleString('es-GT')}
                </small>
              </div>

              <div>
                <button
                  className={`btn btn-sm ${task.completed ? 'btn-outline-success' : 'btn-success'} me-2`}
                  onClick={() => handleToggleComplete(task)}
                >
                  {task.completed ? 'Reabrir' : 'Completar'}
                </button>
                <button
                  className="btn btn-sm btn-warning me-2"
                  onClick={() => handleEdit(task)}
                >
                  Editar
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDelete(task._id)}
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
