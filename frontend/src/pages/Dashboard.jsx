
import { useState, useContext, useEffect } from "react"
import { AuthContext } from "../context/AuthContext"
import { Plus, CheckSquare, User, LogOut, X,SendHorizontal } from "lucide-react"
import TaskCard from "../components/TaskCard"
import AddTaskForm from "../components/AddTaskForm"
import SendTaskForm from "../components/SendTaskForm"
import { notify } from '../utils/notify';


const API_URL = process.env.REACT_APP_API_URL


function Dashboard() {
  const { user, logout } = useContext(AuthContext)
  const [tasks, setTasks] = useState([])
  const [recievedTasks,setRecievedTasks] = useState([])
  const [showForm, setShowForm] = useState(0)
  

  useEffect(() => {
    if (user) {
      fetchTasks()
      fetchRecievedTasks()
    }
  }, [user])

  const fetchTasks = async () => {
    if (!user) return

    const res = await fetch(`${API_URL}/tasks`, {
      headers: {
        Authorization: `Bearer ${user.token}`,
      },
    })

    const data = await res.json()

    if (res.ok && Array.isArray(data)) {
      setTasks(data)
    } else {
      console.error(data.message)
      setTasks([])
    }
  }

  const fetchRecievedTasks = async () => {
    if (!user) return

    const res = await fetch(`${API_URL}/tasks/recieved`, {
      headers: {
        Authorization: `Bearer ${user.token}`,
      },
    })

    const data = await res.json()

    if (res.ok && Array.isArray(data)) {
      setRecievedTasks(data)
    } else {
      console.error(data.message)
      setRecievedTasks([])
    }
  }

  const handleDeleteTask = async (id)=>{
    if (!user) return

    const res = await fetch(`${API_URL}/tasks/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.token}`,
      },
    })

    const data = await res.json()
    if (res.ok) {
      fetchTasks();
      notify.taskDeleted();
    } else {
      alert(data.message)
    }
  }

  const handleToggleSubtask = async (taskId, subtaskId, completed) => {
    if (!user) return

    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task._id === taskId
          ? {
              ...task,
              subtasks: task.subtasks.map((subtask) =>
                subtask._id === subtaskId ? { ...subtask, completed: !completed } : subtask,
              ),
            }
          : task,
      ),
    )

    try {
      await fetch(`${API_URL}/tasks/${taskId}/subtasks/${subtaskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ completed: !completed }),
      })
    } catch (error) {
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task._id === taskId
            ? {
                ...task,
                subtasks: task.subtasks.map((subtask) =>
                  subtask._id === subtaskId ? { ...subtask, completed } : subtask,
                ),
              }
            : task,
        ),
      )
    }
  }

  const showNewTask = (data)=>{
    setTasks([data,...tasks])
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-foreground rounded-lg flex items-center justify-center">
              <CheckSquare className="w-4 h-4 text-background" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">Tasks</h1>
          </div>
          {user && (
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-foreground">{user.name}</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Your Tasks</h2>
            <p className="text-muted-foreground mt-1">
              {tasks.length} {tasks.length === 1 ? "task" : "tasks"} in total
            </p>
          </div>

          <div className="flex gap-10">
            <button
              onClick={() => setShowForm(showForm==2?0:2)}
              className="flex items-center gap-2 bg-card text-white px-4 py-2.5 rounded-lg font-medium hover:bg-foreground/90 hover:text-background transition-colors"
            >
              <SendHorizontal className="w-4 h-4"/>
              Send Task
            </button>

            <button
              onClick={() => setShowForm(showForm==1?0:1)}
              className="flex items-center gap-2 bg-foreground text-background px-4 py-2.5 rounded-lg font-medium hover:bg-foreground/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Task
            </button>
          </div>
          

        </div>

        <div
          className={`grid transition-all duration-300 ease-in-out ${
            showForm ==1 ? "grid-rows-[1fr] opacity-100 mb-8" : "grid-rows-[0fr] opacity-0 mb-0"
          }`}
        >
          <AddTaskForm setShowForm={setShowForm} showNewTask={showNewTask}></AddTaskForm>
        </div>

        <div
          className={`grid transition-all duration-300 ease-in-out ${
            showForm ==2 ? "grid-rows-[1fr] opacity-100 mb-8" : "grid-rows-[0fr] opacity-0 mb-0"
          }`}
        >
          <SendTaskForm setShowForm={setShowForm} showNewTask={showNewTask}></SendTaskForm>
        </div>


        {tasks.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-16 text-center">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckSquare className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No tasks yet</h3>
            <p className="text-muted-foreground mb-6">Get started by creating your first task</p>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 bg-foreground text-background px-4 py-2.5 rounded-lg font-medium hover:bg-foreground/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Task
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map((task, index) => (
              <TaskCard key={task._id} task={task} index={index} handleDeleteTask={handleDeleteTask}  />
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mt-8 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Recieved Tasks</h2>
            <p className="text-muted-foreground mt-1">
              {recievedTasks.length} {recievedTasks.length === 1 ? "task" : "tasks"} in total
            </p>
          </div>
        </div>

        {recievedTasks.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-16 text-center">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckSquare className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No tasks recieved yet</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recievedTasks.map((task, index) => (
              <TaskCard key={task._id} task={task} index={index} handleDeleteTask={handleDeleteTask}  />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default Dashboard
