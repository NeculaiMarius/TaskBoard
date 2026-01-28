import React from 'react'
import { useState, useContext, useEffect } from "react"
import { Plus, CheckSquare, User, LogOut, X } from "lucide-react"
import { AuthContext } from "../context/AuthContext"
import { toast } from 'react-toastify';
import { notify } from '../utils/notify';

const API_URL = process.env.REACT_APP_API_URL

const AddTaskForm = ({setShowForm,showNewTask}) => {
  const { user, logout } = useContext(AuthContext)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [newSubtasks, setNewSubtasks] = useState([])
  const [subtaskInput, setSubtaskInput] = useState("")

  const handleCreateTask = async (e) => {
    e.preventDefault()
    if (!user) return

    setIsCreating(true)

    const subtasksToSend = newSubtasks.map((title) => ({ title, completed: false }))

    const res = await fetch(`${API_URL}/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.token}`,
      },
      body: JSON.stringify({ title, description, subtasks: subtasksToSend }),
    })

    const data = await res.json()
    if (res.ok) {
      showNewTask(data)
      setTitle("")
      setDescription("")
      setNewSubtasks([])
      setShowForm(false)
      notify.taskCreated(title);
    } else {
      alert(data.message)
    }

    setIsCreating(false)
  }

  const handleAddSubtask = () => {
    if (subtaskInput.trim()) {
      setNewSubtasks([...newSubtasks, subtaskInput.trim()])
      setSubtaskInput("")
    }
  }

  const handleRemoveSubtask = (index) => {
    setNewSubtasks(newSubtasks.filter((_, i) => i !== index))
  }

  const handleSubtaskKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleAddSubtask()
    }
  }
  return (
    <div className="overflow-hidden">
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Create New Task</h3>
              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Title</label>
                  <input
                    type="text"
                    placeholder="What needs to be done?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Description</label>
                  <textarea
                    placeholder="Add more details..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    rows={3}
                    className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Subtasks</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add a subtask..."
                      value={subtaskInput}
                      onChange={(e) => setSubtaskInput(e.target.value)}
                      onKeyDown={handleSubtaskKeyDown}
                      className="flex-1 bg-input border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                    />
                    <button
                      type="button"
                      onClick={handleAddSubtask}
                      className="px-4 py-3 bg-secondary border border-border rounded-lg text-foreground hover:bg-secondary/80 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {newSubtasks.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {newSubtasks.map((subtask, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-secondary/50 border border-border rounded-lg px-4 py-2"
                        >
                          <span className="text-sm text-foreground">{subtask}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubtask(index)}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="flex-1 bg-foreground text-background font-medium py-3 px-6 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:bg-foreground/90"
                  >
                    {isCreating ? (
                      <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Create Task
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-6 py-3 border border-border rounded-lg text-foreground hover:bg-secondary transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
  )
}

export default AddTaskForm