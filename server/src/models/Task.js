import mongoose from 'mongoose';
const subtaskSchema = new mongoose.Schema({ title: { type: String, required: true, maxlength: 200 }, done: { type: Boolean, default: false } });
const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: '', maxlength: 2000 },
  status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  category: { type: String, default: 'General', trim: true, maxlength: 40 },
  deadline: { type: Date, default: null },
  subtasks: { type: [subtaskSchema], default: [] },
}, { timestamps: true });
taskSchema.index({ user: 1, status: 1, deadline: 1 });
export default mongoose.model('Task', taskSchema);
