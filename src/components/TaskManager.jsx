import {
  ArrowDown,
  ArrowUp,
  Check,
  CircleDashed,
  Crosshair,
  Minus,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { memo, useId, useMemo, useState } from 'react'
import { formatTaskDate } from '../utils/storage'

const PRIORITIES = [
  { id: 'high', label: 'High', icon: ArrowUp },
  { id: 'medium', label: 'Medium', icon: Minus },
  { id: 'low', label: 'Low', icon: ArrowDown },
]

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 }

function PriorityBadge({ priority }) {
  const config =
    PRIORITIES.find((item) => item.id === priority) ?? PRIORITIES[1]
  const Icon = config.icon
  return (
    <span className={`priority-badge priority-badge--${config.id}`}>
      <Icon size={12} aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  )
}

const TaskRow = memo(function TaskRow({
  task,
  isFocusedTask,
  onToggle,
  onEdit,
  onDelete,
  onFocusTask,
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [draftTitle, setDraftTitle] = useState(task.title)
  const [draftPriority, setDraftPriority] = useState(task.priority)
  const [editError, setEditError] = useState('')
  const editTitleId = useId()
  const editPriorityId = useId()

  const startEdit = () => {
    setDraftTitle(task.title)
    setDraftPriority(task.priority)
    setEditError('')
    setIsEditing(true)
  }

  const cancelEdit = () => {
    setIsEditing(false)
    setDraftTitle(task.title)
    setDraftPriority(task.priority)
    setEditError('')
  }

  const handleSubmitEdit = (e) => {
    e.preventDefault()
    const trimmed = draftTitle.trim()
    if (!trimmed) {
      setEditError('Task title cannot be empty.')
      return
    }
    onEdit(task.id, { title: trimmed, priority: draftPriority })
    setEditError('')
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <li className="task-item task-item--editing">
        <form
          className="task-edit-form"
          onSubmit={handleSubmitEdit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') cancelEdit()
          }}
          noValidate
        >
          <div className="task-edit-form__fields">
            <label htmlFor={editTitleId} className="visually-hidden">
              Edit task title
            </label>
            <input
              id={editTitleId}
              type="text"
              className="text-input"
              value={draftTitle}
              onChange={(e) => {
                setDraftTitle(e.target.value)
                if (editError) setEditError('')
              }}
              maxLength={140}
              aria-invalid={editError ? 'true' : undefined}
              autoFocus
            />
            <label htmlFor={editPriorityId} className="visually-hidden">
              Edit task priority
            </label>
            <select
              id={editPriorityId}
              className="select-input select-input--compact"
              value={draftPriority}
              onChange={(e) => setDraftPriority(e.target.value)}
            >
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="task-edit-form__actions">
            <button
              type="submit"
              className="btn btn--primary btn--sm"
              aria-label="Save task changes"
            >
              <Check size={14} aria-hidden="true" />
              <span>Save</span>
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={cancelEdit}
              aria-label="Cancel editing"
            >
              <X size={14} aria-hidden="true" />
              <span>Cancel</span>
            </button>
          </div>
          {editError && (
            <p className="field-error" role="alert">
              {editError}
            </p>
          )}
        </form>
      </li>
    )
  }

  const createdLabel = formatTaskDate(task.createdAt)

  return (
    <li
      className={`task-item ${task.completed ? 'task-item--completed' : ''} ${isFocusedTask ? 'task-item--focused' : ''}`}
    >
      <div className="task-item__main">
        <input
          type="checkbox"
          className="task-checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          aria-label={`Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`}
        />
        <div className="task-item__text">
          <span className="task-item__title">{task.title}</span>
          {createdLabel && (
            <span className="task-item__date">{createdLabel}</span>
          )}
        </div>
      </div>

      <div className="task-item__meta">
        <PriorityBadge priority={task.priority} />

        {!task.completed && onFocusTask && (
          <button
            type="button"
            className={`icon-btn icon-btn--sm ${isFocusedTask ? 'icon-btn--accent' : ''}`}
            onClick={() => onFocusTask(task.id)}
            aria-label={`Focus on "${task.title}"`}
            title="Focus on this task"
          >
            <Crosshair size={15} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          className="icon-btn icon-btn--sm"
          onClick={startEdit}
          aria-label={`Edit "${task.title}"`}
        >
          <Pencil size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="icon-btn icon-btn--sm icon-btn--danger"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      </div>
    </li>
  )
})

export const TaskManager = memo(function TaskManager({
  tasks,
  activeTaskId,
  onAddTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onFocusTask,
}) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('medium')
  const [addError, setAddError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const shouldReduceMotion = useReducedMotion()

  const newTaskInputId = useId()
  const newTaskPriorityId = useId()
  const addErrorId = useId()

  const { totalCount, completedCount, pendingCount, filteredTasks } =
    useMemo(() => {
      let completed = 0
      for (const task of tasks) {
        if (task.completed) completed += 1
      }
      const total = tasks.length
      const pending = total - completed

      const filtered = tasks
        .filter((task) => {
          if (statusFilter === 'pending' && task.completed) return false
          if (statusFilter === 'completed' && !task.completed) return false
          if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
            return false
          }
          return true
        })
        .sort((a, b) => {
          if (a.completed !== b.completed) return a.completed ? 1 : -1
          const rankDiff =
            (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1)
          if (rankDiff !== 0) return rankDiff
          return (b.createdAt ?? 0) - (a.createdAt ?? 0)
        })

      return {
        totalCount: total,
        completedCount: completed,
        pendingCount: pending,
        filteredTasks: filtered,
      }
    }, [tasks, statusFilter, priorityFilter])

  const handleAdd = (e) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setAddError('Please enter a task before adding.')
      return
    }
    onAddTask({ title: trimmed, priority })
    setTitle('')
    setAddError('')
  }

  const handleResetFilters = () => {
    setStatusFilter('all')
    setPriorityFilter('all')
  }

  const hasActiveFilters = statusFilter !== 'all' || priorityFilter !== 'all'

  return (
    <motion.section
      className="card tasks-card"
      aria-labelledby="tasks-heading"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="card-header tasks-card__header">
        <div>
          <h2 id="tasks-heading" className="card-title">
            All Tasks
          </h2>
          <p className="card-subtitle">
            {totalCount === 0
              ? 'Keep your list focused on what matters'
              : `${completedCount} completed · ${totalCount} total`}
          </p>
        </div>
      </div>

      <form className="task-add-form" onSubmit={handleAdd} noValidate>
        <div className="task-add-form__row">
          <div className="task-add-form__input-wrap">
            <label htmlFor={newTaskInputId} className="visually-hidden">
              New task description
            </label>
            <input
              id={newTaskInputId}
              type="text"
              className="text-input"
              placeholder="Add a task..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (addError) setAddError('')
              }}
              aria-invalid={addError ? 'true' : undefined}
              aria-describedby={addError ? addErrorId : undefined}
              maxLength={140}
            />
          </div>

          <div className="task-add-form__controls">
            <label htmlFor={newTaskPriorityId} className="visually-hidden">
              Priority
            </label>
            <select
              id={newTaskPriorityId}
              className="select-input select-input--compact"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <motion.button
              type="submit"
              className="btn btn--primary"
              whileHover={shouldReduceMotion ? undefined : { y: -1 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.14 }}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Add Task</span>
            </motion.button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {addError && (
            <motion.p
              id={addErrorId}
              className="field-error"
              role="alert"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.15 }}
            >
              {addError}
            </motion.p>
          )}
        </AnimatePresence>
      </form>

      <div className="tasks-toolbar">
        <div className="filter-pills" role="group" aria-label="Filter by status">
          {[
            { id: 'all', label: `All (${totalCount})` },
            { id: 'pending', label: `Pending (${pendingCount})` },
            { id: 'completed', label: `Completed (${completedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`filter-pill ${statusFilter === tab.id ? 'filter-pill--active' : ''}`}
              onClick={() => setStatusFilter(tab.id)}
              aria-pressed={statusFilter === tab.id}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by priority"
          className="select-input select-input--compact"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="all">All Priorities</option>
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
      </div>

      {filteredTasks.length === 0 ? (
        <motion.div
          className="empty-state"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <CircleDashed
            size={26}
            className="empty-state__icon"
            aria-hidden="true"
          />
          <p className="empty-state__title">
            {totalCount === 0
              ? 'No tasks yet'
              : 'No tasks match your current filters'}
          </p>
          <p className="empty-state__desc">
            {totalCount === 0
              ? 'Add your first task above to begin.'
              : 'Reset your filters to see all tasks.'}
          </p>
          {hasActiveFilters && totalCount > 0 && (
            <button
              type="button"
              className="btn btn--secondary btn--sm empty-state__btn"
              onClick={handleResetFilters}
            >
              Clear Filters
            </button>
          )}
        </motion.div>
      ) : (
        <ul className="task-list">
          {filteredTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              isFocusedTask={activeTaskId === task.id}
              onToggle={onToggleTask}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onFocusTask={onFocusTask}
            />
          ))}
        </ul>
      )}
    </motion.section>
  )
})

export default TaskManager
