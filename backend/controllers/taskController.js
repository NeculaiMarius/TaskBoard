import Task from '../models/Task.js';
import Comment from '../models/Comment.js';

export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ authorId: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'subtasks.modifiedBy', 
        select: 'name _id' 
      })
      .populate({
        path: 'sentTo',
        select: 'name'
      });;

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getRecievedTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ sentTo: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'subtasks.modifiedBy', 
        select: 'name _id'         
      })
      .populate({
        path: 'sentTo',
        select: 'name'
      });
      
    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createTask = async (req, res) => {
    const { title, description, subtasks, sentTo} = req.body;

    const taskData={
      title,
      description,
      author: req.user.name,
      authorId: req.user.id,
      subtasks
    }

    if(sentTo && sentTo.length > 0){
      taskData.sentTo = sentTo
    } 

    const task = new Task(taskData);
    const createdTask = await task.save();
    res.status(201).json(createdTask);
  };

export const getTaskById = async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (task) {
    res.json(task);
  } else {
    res.status(404).json({ message: 'Task not found' });
  }
};


export const updateTask = async (req, res) => {
  const { title, description, subtasks } = req.body;
  const task = await Task.findById(req.params.id);

  if (task) {
    if(task.authorId!=req.user._id)
      res.status(401).json({message:'User not authorized'});
    task.title = title || task.title;
    task.description = description || task.description;
    if (subtasks) task.subtasks = subtasks;

    const updatedTask = await task.save();
    res.json(updatedTask);
  } else {
    res.status(404).json({ message: 'Task not found' });
  }
};

export const deleteTask = async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (task) {
    if(task.authorId===req.user.id){
      if (task.comments && task.comments.length > 0) {
        await Comment.deleteMany({ 
          _id: { $in: task.comments } 
        });
      }
      await task.deleteOne();
    }
    else{
      res.status(401).json({message:'User not authorized to delete this task'})
    }
    res.json({ message: 'Task removed' });
  } else {
    res.status(404).json({ message: 'Task not found' });
  }
};

export const toggleSubtask = async (req, res) => {
  const { taskId, subtaskId } = req.params;

  const task = await Task.findById(taskId);
  if (!task) return res.status(404).json({ message: "Task not found" });

  const subtask = task.subtasks.id(subtaskId);
  if (!subtask) return res.status(404).json({ message: "Subtask not found" });

  subtask.completed = !subtask.completed;
  subtask.modifiedBy = req.user._id;
  await task.save();

  res.json(subtask);
};