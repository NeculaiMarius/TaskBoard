import Comment from '../models/Comment.js';
import Task from '../models/Task.js';

export const addComment = async (req, res) => {
  const { content, taskId } = req.body;
  
  try {
    const newComment = new Comment({
      content,
      author: req.user._id,
      task: taskId 
    });

    const savedComment = await newComment.save();

    await Task.findByIdAndUpdate(taskId, {
      $push: { comments: savedComment._id } 
    });

    await savedComment.populate('author', 'name email');
    res.status(201).json(savedComment);

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};


export const getCommentsForTask = async (req, res) => {
  try {
    const taskId = req.params.taskId;

    const comments = await Comment.find({ task: taskId })
      .populate('author', 'name email') 
      .sort({ createdAt: 1 });         
    res.json(comments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const commentId=req.params.commentId

    const comment = await Comment.findById(commentId);

    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.author.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Task.findByIdAndUpdate(comment.task, {
      $pull: { comments: commentId }
    });

    await comment.deleteOne();

    res.json({ message: 'Comment removed' });

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};