import express from 'express';
import { registerUser, authUser, searchUsers } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';


const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.get('/search', protect, searchUsers);

export default router;
