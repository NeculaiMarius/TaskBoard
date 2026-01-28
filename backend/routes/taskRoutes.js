import { Router } from 'express';
import { getTasks, createTask, getTaskById, updateTask, deleteTask, toggleSubtask, getRecievedTasks } from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { getCommentsForTask, deleteComment,addComment } from '../controllers/commentController.js';


const router = Router();
router.route('/recieved').get(protect,getRecievedTasks);
router.route('/').get(protect, getTasks).post(protect, createTask);
router.route('/:id').get(protect, getTaskById).put(protect, updateTask).delete(protect, deleteTask);
router.route('/:taskId/subtasks/:subtaskId/toggle').put(protect, toggleSubtask);

router.route('/comments').post(protect, addComment);
router.route('/comments/:commentId').delete(protect, deleteComment);
router.route('/:taskId/comments').get(protect, getCommentsForTask);

export default router;
