import React, { useState, useContext, useEffect, useRef } from "react"
import { Plus, X, Search, User as UserIcon } from "lucide-react" // Am adaugat Search si UserIcon
import { AuthContext } from "../context/AuthContext"

const API_URL = process.env.REACT_APP_API_URL

const SendTaskForm = ({ setShowForm }) => {
  const { user } = useContext(AuthContext)
  
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [newSubtasks, setNewSubtasks] = useState([])
  const [subtaskInput, setSubtaskInput] = useState("")

  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [selectedUsers, setSelectedUsers] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  
  const searchContainerRef = useRef(null)

  useEffect(() => {
    const searchUsers = async () => {
      if (searchQuery.trim().length < 2) {
        setSearchResults([])
        return
      }
      setIsSearching(true)
      try {
        const res = await fetch(`${API_URL}/users/search?query=${searchQuery}`, {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        })
        const data = await res.json()
        if (res.ok) {
            let filtered = data.filter(u => !selectedUsers.find(sel => sel._id === u._id) && u._id !== user._id);
            setSearchResults(filtered)
        }
      } catch (error) {
        console.error("Error searching users:", error)
      } finally {
        setIsSearching(false)
      }
    }

    const timeoutId = setTimeout(() => {
        searchUsers()
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchQuery, user.token, selectedUsers])


  const handleSelectUser = (userToAdd) => {
    setSelectedUsers([...selectedUsers, userToAdd])
    setSearchQuery("") 
    setSearchResults([])
  }

  const handleRemoveUser = (userIdToRemove) => {
    setSelectedUsers(selectedUsers.filter(u => u._id !== userIdToRemove))
  }

  const handleCreateTask = async (e) => {
    e.preventDefault()
    if (!user) return

    setIsCreating(true)

    const subtasksToSend = newSubtasks.map((title) => ({ title, completed: false }))
    
    const sentToIds = selectedUsers.map(u => u._id)

    const res = await fetch(`${API_URL}/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.token}`,
      },
      body: JSON.stringify({ 
        title, 
        description, 
        subtasks: subtasksToSend,
        sentTo: sentToIds 
      }),
    })

    const data = await res.json()
    if (res.ok) {
      setTitle("")
      setDescription("")
      setNewSubtasks([])
      setSelectedUsers([])
      setShowForm(false)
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
        <h3 className="text-lg font-semibold text-foreground mb-4">Send New Task</h3>
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div className="relative" ref={searchContainerRef}>
            <label className="block text-sm font-medium text-foreground mb-2">Assign to</label>
            
            <div className="flex flex-wrap gap-2 mb-2">
                {selectedUsers.map((u) => (
                    <div key={u._id} className="flex items-center gap-1 bg-primary/20 text-primary px-3 py-1 rounded-full text-sm">
                        <UserIcon className="w-3 h-3" />
                        <span>{u.name || u.email}</span>
                        <button type="button" onClick={() => handleRemoveUser(u._id)} className="hover:text-destructive ml-1">
                            <X className="w-3 h-3" />
                        </button>
                    </div>
                ))}
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-3.5 w-4 h-4 text-muted-foreground" />
                <input
                    type="text"
                    placeholder="Search users by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 bg-input border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                />
            </div>

            {searchResults.length > 0 && searchQuery.length >= 2 && (
                <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {searchResults.map((u) => (
                        <div 
                            key={u._id}
                            onClick={() => handleSelectUser(u)}
                            className="px-4 py-3 hover:bg-secondary cursor-pointer flex flex-col border-b border-border/50 last:border-0"
                        >
                            <span className="font-medium text-foreground">{u.name}</span>
                            <span className="text-xs text-muted-foreground">{u.email}</span>
                        </div>
                    ))}
                </div>
            )}
            
            {searchQuery.length >= 2 && searchResults.length === 0 && !isSearching && (
                <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-lg p-3 text-sm text-muted-foreground text-center">
                  No users found.
                </div>
            )}
          </div>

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
                  Send Task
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

export default SendTaskForm