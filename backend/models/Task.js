import { Schema, model } from 'mongoose';

const subtaskSchema = Schema(
  {
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
    modifiedBy: {type: Schema.Types.ObjectId, ref: 'User'}
  },
  { _id: true } 
);

const taskSchema = Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    author: { type: String, required: true },
    authorId: {type: String, required: true},
    subtasks: [subtaskSchema], 
    sentTo: [{ 
      type: Schema.Types.ObjectId, 
      ref: 'User'
    }],
    comments: [{
      type: Schema.Types.ObjectId, 
      ref: 'Comment' 
    }]
  },
  {
    timestamps: true, 
  }
);


export default model('Task', taskSchema);
