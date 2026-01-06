import { useState, useEffect } from 'react';

const STORAGE_KEY = 'taskminder_tasks';

const App = () => {
  const [tasks, setTasks] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    assignee: ''
  });

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setTasks(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const handleAddTask = () => {
    setEditingTask(null);
    setFormData({ title: '', description: '', status: 'todo', assignee: '' });
    setIsModalOpen(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setFormData(task);
    setIsModalOpen(true);
  };

  const handleDeleteTask = (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.description) {
      alert('Please fill in all required fields');
      return;
    }

    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...formData, id: t.id } : t));
    } else {
      const newTask = {
        ...formData,
        id: Date.now()
      };
      setTasks([...tasks, newTask]);
    }
    setIsModalOpen(false);
    setFormData({ title: '', description: '', status: 'todo', assignee: '' });
  };

  const getTasksByStatus = (status) => {
    return tasks.filter(t => t.status === status);
  };

  const getStatusIcon = (status) => {
    if (status === 'todo') return '☐';
    if (status === 'inprogress') return '⏳';
    return '✓';
  };

  const getStatusLabel = (status) => {
    if (status === 'todo') return 'To do';
    if (status === 'inprogress') return 'In progress';
    return 'Done';
  };

  return (
    <div style={styles.app}>
      <div style={styles.sidebar}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>◇</span>
          <span style={styles.logoText}>TaskMinder.</span>
        </div>
        <nav style={styles.nav}>
          <div style={styles.navItem}>
            <span style={styles.navIcon}>⊞</span>
            Dashboard
          </div>
          <div style={styles.navItem}>
            <span style={styles.navIcon}>📁</span>
            Projects
          </div>
          <div style={{...styles.navItem, ...styles.navItemActive}}>
            <span style={styles.navIcon}>☰</span>
            Tasks
          </div>
          <div style={styles.navItem}>
            <span style={styles.navIcon}>📅</span>
            Calendar
          </div>
        </nav>
        <button style={styles.logoutBtn}>
          <span style={styles.navIcon}>↩</span>
          Log out
        </button>
      </div>

      <div style={styles.mainContent}>
        <header style={styles.header}>
          <h1 style={styles.pageTitle}>Tasks</h1>
          <div style={styles.headerActions}>
            <button style={styles.iconBtn} title="Undo">↶</button>
            <button style={styles.iconBtn} title="Redo">↷</button>
            <button style={styles.iconBtn} title="People">👤</button>
            <button style={styles.iconBtn} title="Filter">☰</button>
            <button style={styles.newTaskBtn} onClick={handleAddTask}>
              New task +
            </button>
          </div>
        </header>

        <div style={styles.searchBar}>
          <input type="text" placeholder="Search" style={styles.searchInput} />
          <button style={styles.searchIcon}>🔍</button>
        </div>

        

        <div style={styles.kanbanBoard}>
          <div style={styles.kanbanColumn}>
            <div style={{...styles.columnHeader, ...styles.todoHeader}}>
              <span>{getStatusIcon('todo')} {getStatusLabel('todo')}</span>
            </div>
            {getTasksByStatus('todo').map(task => (
              <TaskCard key={task.id} task={task} onEdit={handleEditTask} onDelete={handleDeleteTask} />
            ))}
          </div>

          <div style={styles.kanbanColumn}>
            <div style={{...styles.columnHeader, ...styles.inprogressHeader}}>
              <span>{getStatusIcon('inprogress')} {getStatusLabel('inprogress')}</span>
            </div>
            {getTasksByStatus('inprogress').map(task => (
              <TaskCard key={task.id} task={task} onEdit={handleEditTask} onDelete={handleDeleteTask} />
            ))}
          </div>

          <div style={styles.kanbanColumn}>
            <div style={{...styles.columnHeader, ...styles.doneHeader}}>
              <span>{getStatusIcon('done')} {getStatusLabel('done')}</span>
            </div>
            {getTasksByStatus('done').map(task => (
              <TaskCard key={task.id} task={task} onEdit={handleEditTask} onDelete={handleDeleteTask} />
            ))}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div style={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>{editingTask ? 'Edit Task' : 'New Task'}</h2>
            <div style={styles.formGroup}>
              <label style={styles.label}>Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                style={styles.input}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="4"
                style={styles.textarea}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                style={styles.select}
              >
                <option value="todo">To do</option>
                <option value="inprogress">In progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Assignee</label>
              <input
                type="text"
                value={formData.assignee}
                onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
                placeholder="Enter assignee name"
                style={styles.input}
              />
            </div>
            <div style={styles.formActions}>
              <button style={styles.cancelBtn} onClick={() => setIsModalOpen(false)}>
                Cancel
              </button>
              <button style={styles.submitBtn} onClick={handleSubmit}>
                {editingTask ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const TaskCard = ({ task, onEdit, onDelete }) => {
  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div style={styles.taskCard}>
      <div style={styles.taskHeader}>
        <div style={styles.taskAvatar}>
          {getInitials(task.assignee)}
        </div>
        <div style={styles.taskActions}>
          <button style={styles.taskActionBtn} onClick={() => onEdit(task)}>✎</button>
          <button style={styles.taskActionBtn} onClick={() => onDelete(task.id)}>🗑</button>
        </div>
      </div>
      <div style={styles.taskContent}>
        <h3 style={styles.taskTitle}>{task.title}</h3>
        <p style={styles.taskDescription}>{task.description}</p>
        {task.assignee && <div style={styles.taskAssignee}>Assignee: {task.assignee}</div>}
      </div>
    </div>
  );
};

const styles = {
  app: {
    display: 'flex',
    height: '100vh',
    fontFamily: 'Arial, sans-serif',
    background: 'linear-gradient(135deg, #1a0033 0%, #4a0066 50%, #7700aa 100%)',
  },
  sidebar: {
    width: '250px',
    background: '#fff',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    borderRadius: '20px 0 0 20px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '30px',
  },
  logoIcon: {
    color: '#4285f4',
    fontSize: '24px',
  },
  logoText: {
    color: '#333',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    flex: 1,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    color: '#666',
    transition: 'all 0.2s',
  },
  navItemActive: {
    background: '#4285f4',
    color: '#fff',
  },
  navIcon: {
    fontSize: '18px',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    background: 'transparent',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    color: '#666',
    fontSize: '14px',
  },
  mainContent: {
    flex: 1,
    background: '#f5f5f5',
    padding: '30px',
    overflow: 'auto',
    borderRadius: '0 20px 20px 0',
    position: 'relative',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  pageTitle: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#333',
    margin: 0,
  },
  headerActions: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  iconBtn: {
    width: '36px',
    height: '36px',
    border: '1px solid #ddd',
    background: '#fff',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
  },
  newTaskBtn: {
    padding: '10px 20px',
    background: '#4285f4',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  searchBar: {
    position: 'absolute',
    top: '30px',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    alignItems: 'center',
    background: '#fff',
    borderRadius: '8px',
    padding: '8px 16px',
    width: '300px',
    border: '1px solid #ddd',
  },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    fontSize: '14px',
  },
  searchIcon: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '16px',
  },
  profileSection: {
    position: 'absolute',
    top: '30px',
    right: '30px',
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  notificationBtn: {
    width: '36px',
    height: '36px',
    border: 'none',
    background: '#fff',
    borderRadius: '50%',
    cursor: 'pointer',
    fontSize: '16px',
  },
  profileAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: '#ccc',
  },
  kanbanBoard: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
    marginTop: '80px',
  },
  kanbanColumn: {
    background: '#fff',
    borderRadius: '12px',
    padding: '16px',
    minHeight: '500px',
  },
  columnHeader: {
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '16px',
    fontWeight: 'bold',
  },
  todoHeader: {
    background: '#e3f2fd',
    color: '#1976d2',
  },
  inprogressHeader: {
    background: '#fff3e0',
    color: '#f57c00',
  },
  doneHeader: {
    background: '#fce4ec',
    color: '#c2185b',
  },
  taskCard: {
    background: '#fff',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '12px',
  },
  taskHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  taskAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: '#4285f4',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 'bold',
  },
  taskActions: {
    display: 'flex',
    gap: '8px',
  },
  taskActionBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '16px',
    color: '#666',
  },
  taskContent: {
    fontSize: '14px',
  },
  taskTitle: {
    fontSize: '14px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    color: '#333',
  },
  taskDescription: {
    margin: 0,
    color: '#666',
    fontSize: '13px',
    lineHeight: '1.5',
  },
  taskAssignee: {
    marginTop: '8px',
    fontSize: '12px',
    color: '#999',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    background: '#fff',
    borderRadius: '12px',
    padding: '30px',
    width: '500px',
    maxWidth: '90%',
  },
  modalTitle: {
    marginTop: 0,
    marginBottom: '20px',
    fontSize: '24px',
  },
  formGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: 'bold',
    color: '#333',
    fontSize: '14px',
  },
  input: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box',
  },
  textarea: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box',
    fontFamily: 'Arial, sans-serif',
  },
  select: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box',
  },
  formActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    marginTop: '24px',
  },
  cancelBtn: {
    padding: '10px 20px',
    background: '#fff',
    border: '1px solid #ddd',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  submitBtn: {
    padding: '10px 20px',
    background: '#4285f4',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold',
  },
};

export default App;