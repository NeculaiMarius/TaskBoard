import { useState, useEffect, useContext, useRef } from "react";
import { X, Send, Trash, MessageSquare, Loader2 } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { notify } from "../utils/notify";

const API_URL = process.env.REACT_APP_API_URL


const TaskCommentsModal = ({ isOpen, onClose, taskId, taskTitle }) => {
  const { user } = useContext(AuthContext);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (isOpen && taskId) {
      fetchComments();
    }
  }, [isOpen, taskId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [comments]);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}/comments`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const data = await res.json();
      if (res.ok) setComments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await fetch(`${API_URL}/tasks/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ content: newComment, taskId }),
      });
      const savedComment = await res.json();

      if (res.ok) {
        setComments([...comments, savedComment]);
        setNewComment("");
        notify.commentAdded();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const res = await fetch(`${API_URL}/tasks/comments/${commentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (res.ok) {
        setComments(comments.filter((c) => c._id !== commentId));
        notify.commentDeleted();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-border w-full max-w-lg rounded-xl shadow-2xl flex flex-col max-h-[80vh] animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-foreground truncate max-w-[250px]">
              Comments: {taskTitle}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-secondary rounded-full transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="flex justify-center p-4">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center text-muted-foreground text-sm py-8">
              No comments yet. Be the first to say something!
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment._id} className="flex gap-3 group">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0 text-xs font-bold uppercase">
                    {comment.author?.name?.substring(0,2) || "??"}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">
                      {comment.author?.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground bg-secondary/50 p-2 rounded-lg rounded-tl-none">
                    {comment.content}
                  </p>
                </div>
                {user._id === comment.author?._id && (
                  <button 
                    onClick={() => handleDeleteComment(comment._id)}
                    className="opacity-0 group-hover:opacity-100 self-center p-1 text-red-400 hover:bg-red-500/10 rounded transition-all
                              w-7 h-7 flex justify-center items-center"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleAddComment} className="p-4 border-t border-border flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 bg-secondary text-sm px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary text-foreground placeholder:text-muted-foreground"
          />
          <button 
            type="submit"
            disabled={!newComment.trim()}
            className="flex justify-center items-center w-9 h-9 bg-primary text-primary-foreground rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Send className="relative right-[1px] top-[1px] w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};

export default TaskCommentsModal;