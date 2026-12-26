
import React, { useState, useEffect, useCallback } from 'react';
import './Todo.css';

const API_URL = 'https://daily-tracker-4i7y.onrender.com/todos';

export default function Todo() {

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [todos, setTodos] = useState([]);
    const [editId, setEditId] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Show notifications
    const notify = (text, type = 'success') => {
        setMessage(text);
        setMessageType(type);
    };

    // Fetch all todos
    const fetchTodos = useCallback(async () => {
        try {
            setLoading(true);

            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error('Unable to load tasks');
            }

            const data = await response.json();
            setTodos(data);

        } catch (error) {
            notify(error.message, 'error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTodos();
    }, [fetchTodos]);

    // Add or Update todo
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim()) {
            notify('Please enter a task title', 'error');
            return;
        }

        const isEditing = Boolean(editId);

        const todoData = {
            title: title.trim(),
            description: description.trim()
        };

        try {
            setSaving(true);

            const response = await fetch(
                isEditing ? `${API_URL}/${editId}` : API_URL,
                {
                    method: isEditing ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(todoData)
                }
            );

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'Something went wrong');
            }

            setTitle('');
            setDescription('');
            setEditId(null);

            await fetchTodos();

            notify(
                isEditing
                    ? 'Task updated successfully!'
                    : 'Task added successfully!',
                'success'
            );

        } catch (error) {
            notify(error.message, 'error');
        } finally {
            setSaving(false);
        }
    };

    // Edit todo
    const handleEdit = (todo) => {
        setTitle(todo.title);
        setDescription(todo.description || '');
        setEditId(todo._id);
        setMessage('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // Delete todo
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this task?'
        );

        if (!confirmed) return;

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'Delete failed');
            }

            if (editId === id) {
                handleCancel();
            }

            await fetchTodos();
            notify('Task deleted successfully!', 'success');

        } catch (error) {
            notify(error.message, 'error');
        }
    };

    // Cancel editing
    const handleCancel = () => {
        setTitle('');
        setDescription('');
        setEditId(null);
        setMessage('');
    };

    return (
        <div className="todo-app">

            {/* Navbar */}
            <nav className="todo-navbar">
                <div className="todo-brand">
                    <span className="brand-icon">✓</span>
                    <span>TaskFlow</span>
                </div>

                <span className="navbar-tagline">
                    Stay organized. Get things done.
                </span>
            </nav>

            <main className="todo-container">

                {/* Welcome section */}
                <section className="welcome-section">
                    <div>
                        <span className="welcome-label">
                            YOUR PERSONAL WORKSPACE
                        </span>

                        <h1>Manage your day<span>.</span></h1>

                        <p>
                            Organize your tasks and make every day productive.
                        </p>
                    </div>

                    <div className="welcome-icon">✦</div>
                </section>

                {/* Statistics */}
                <section className="todo-stats">

                    <div className="stat-card">
                        <div className="stat-icon purple">☷</div>
                        <div>
                            <h2>{todos.length}</h2>
                            <p>Total Tasks</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon green">✓</div>
                        <div>
                            <h2>{todos.length}</h2>
                            <p>Available Tasks</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon orange">✎</div>
                        <div>
                            <h2>{editId ? 'Editing' : 'Ready'}</h2>
                            <p>Workspace Status</p>
                        </div>
                    </div>

                </section>

                {/* Add Task Form */}
                <section className="form-card">

                    <div className="section-heading">
                        <div>
                            <span className="section-label">
                                TASK MANAGEMENT
                            </span>

                            <h3>
                                {editId ? 'Update your task' : 'Create a new task'}
                            </h3>
                        </div>

                        <span className="form-icon">＋</span>
                    </div>

                    {message && (
                        <div className={`notification ${messageType}`}>
                            <span>
                                {messageType === 'success' ? '✓' : '!'}
                            </span>
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="input-group-custom">
                            <label>Task title</label>

                            <input
                                type="text"
                                placeholder="What needs to be done?"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>

                        <div className="input-group-custom">
                            <label>Description</label>

                            <textarea
                                placeholder="Add some details about your task..."
                                rows="3"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>

                        <div className="form-actions">

                            <button
                                type="submit"
                                className="primary-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? 'Please wait...'
                                    : editId
                                        ? '✓ Update Task'
                                        : '+ Add Task'
                                }
                            </button>

                            {editId && (
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={handleCancel}
                                >
                                    Cancel
                                </button>
                            )}

                        </div>

                    </form>
                </section>

                {/* Task List */}
                <section className="tasks-section">

                    <div className="tasks-heading">
                        <div>
                            <span className="section-label">
                                YOUR WORKSPACE
                            </span>
                            <h3>My Tasks</h3>
                        </div>

                        <span className="task-count">
                            {todos.length} Tasks
                        </span>
                    </div>

                    {loading ? (

                        <div className="empty-state">
                            <div className="empty-icon">◌</div>
                            <h4>Loading your tasks...</h4>
                        </div>

                    ) : todos.length === 0 ? (

                        <div className="empty-state">
                            <div className="empty-icon">☷</div>
                            <h4>No tasks yet</h4>
                            <p>
                                Your workspace is waiting.
                                Create your first task above!
                            </p>
                        </div>

                    ) : (

                        <div className="task-grid">

                            {todos.map((todo, index) => (

                                <article
                                    className="task-card"
                                    key={todo._id}
                                >

                                    <div className="task-card-top">
                                        <span className="task-number">
                                            TASK {String(index + 1).padStart(2, '0')}
                                        </span>

                                        <span className="task-status">
                                            Active
                                        </span>
                                    </div>

                                    <h4>{todo.title}</h4>

                                    <p className="task-description">
                                        {todo.description ||
                                            'No description provided.'}
                                    </p>

                                    <div className="task-divider"></div>

                                    <div className="task-actions">

                                        <button
                                            className="edit-btn"
                                            onClick={() => handleEdit(todo)}
                                        >
                                            ✎ Edit
                                        </button>

                                        <button
                                            className="delete-btn"
                                            onClick={() => handleDelete(todo._id)}
                                        >
                                            × Delete
                                        </button>

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}

                </section>

            </main>

            <footer className="todo-footer">
                Made for better productivity. © TaskFlow
            </footer>

        </div>
    );
}
