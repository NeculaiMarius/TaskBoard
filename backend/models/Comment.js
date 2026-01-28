import { Schema, model } from 'mongoose';

const commentSchema = Schema(
  {
    content: { type: String, required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    
    task: { 
      type: Schema.Types.ObjectId, 
      ref: 'Task', 
      required: true 
    }
  },
  { timestamps: true }
);

export default model('Comment', commentSchema);