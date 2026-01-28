import { useState, useContext, useEffect } from "react"
import { User, Calendar, Square, CheckSquare, CheckCheck, Trash,Info, MessageSquare } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import TaskCommentsModal from "../pages/TaskCommentsModal";
import { formatDate } from "../utils/functions";

const TaskCard = ({ task: initialTask, index, handleDeleteTask }) => {
  const { user } = useContext(AuthContext);
  const [task, setTask] = useState(initialTask);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);

  const getSubtaskProgress = (subtasks) => {
    if (!subtasks || subtasks.length === 0) return null;
    const completed = subtasks.filter((s) => s.completed).length;
    return { completed, total: subtasks.length };
  };

  const progress = getSubtaskProgress(task.subtasks);

  const handleToggleSubtask = async (subtaskId) => {
    if (!user) return;

    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/tasks/${task._id}/subtasks/${subtaskId}/toggle`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to toggle subtask");

      const updatedSubtasks = task.subtasks.map((sub) =>
        sub._id === subtaskId ? { ...sub, completed: !sub.completed, modifiedBy:{name :'me'} } : sub
      );

      setTask({ ...task, subtasks: updatedSubtasks });
    } catch (err) {
      console.error(err);
    }
  };


  return (
    <div className="group bg-card border border-border rounded-xl p-5 hover:border-muted-foreground/30 transition-all duration-200 flex flex-col">
      {/* Card Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
          <span className="text-sm font-bold text-foreground">{String(index + 1).padStart(2, "0")}</span>
        </div>
        <div className="flex items-center gap-2">
          {progress && (
            <div
              className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium ${
                progress.completed === progress.total
                  ? "bg-green-500/20 text-green-400"
                  : "bg-secondary text-muted-foreground"
              }`}
            >
              <CheckCheck className="w-3 h-3" />
              {progress.completed}/{progress.total}
            </div>
          )}

          {user._id==task.authorId && 
          <button className="opacity-0 group-hover:opacity-100 p-2 bg-secondary rounded-lg transition-all hover:bg-foreground group">
            <Trash className="w-4 h-4 text-red-500" onClick={()=>handleDeleteTask(task._id)}/>
          </button>
        }
        </div>
      </div>

      {/* Card Content */}
      <h3 className="font-semibold text-foreground mb-2 line-clamp-1">{task.title}</h3>
      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{task.description}</p>

      {/* Subtasks List */}
      {task.subtasks && task.subtasks.length > 0 && (
        <div className="flex-1 mb-4">
          <div className="space-y-2">
            {task.subtasks.map((subtask) => (
              <label
                key={subtask._id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/50 cursor-pointer transition-colors group/subtask"
              >
                <button
                  className="shrink-0"
                  onClick={() => handleToggleSubtask(subtask._id)}
                >
                  {subtask.completed ? (
                    <CheckSquare className="w-4 h-4 text-green-400" />
                  ) : (
                    <Square className="w-4 h-4 text-muted-foreground group-hover/subtask:text-foreground transition-colors" />
                  )}
                </button>
                <span
                  className={`text-sm w-full transition-all ${
                    subtask.completed ? "text-muted-foreground line-through" : "text-foreground"
                  }`}
                >
                  {subtask.title}
                </span>
                {subtask.modifiedBy && (
                  <div className="relative flex items-center group/info">
                    <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[200px]  
                                    p-2 text-xs text-foreground bg-background  shadow-lg border border-border rounded-xl
                                    opacity-0 invisible group-hover/info:opacity-100 group-hover/info:visible 
                                    transition-all duration-200 z-50 pointer-events-none">
                      Modified by {subtask.modifiedBy._id==user._id?'me':subtask.modifiedBy.name}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-border"></div>
                    </div>
                  </div>
                )}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Card Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-border mt-auto">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <User className="w-3 h-3" />
          <span>{task.author}</span>
        </div>

        <button 
          onClick={() => setIsCommentsOpen(true)}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer"
        >
          <MessageSquare className="w-3 h-3" />
          <span>{task.comments ? task.comments.length : 0} Comments</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="w-3 h-3" />
          <span>{formatDate(task.createdAt)}</span>
        </div>
      </div>

      {task.sentTo.length>0 && (
        <div className="flex  items-center gap-4 pt-3 border-t border-border mt-3">
          <span className="text-foreground text-xs">Sent&nbsp;to: </span>
          <div className="flex flex-wrap items-center gap-4 gap-y-2">
          {
            task.sentTo.map((u) => (
              <div key={u._id} className="flex items-center gap-2 text-xs text-muted-foreground">
                <User className="w-3 h-3" />
                <span>{u.name}</span>
              </div>
            ))
          }
          </div>
          
        </div>
      )}
      <TaskCommentsModal 
        isOpen={isCommentsOpen} 
        onClose={() => setIsCommentsOpen(false)} 
        taskId={task._id}
        taskTitle={task.title}
      />
    </div>
  );
};

export default TaskCard;
