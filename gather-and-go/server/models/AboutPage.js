import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  _id: { type: String, default: 'about' },
  image: { type: String, default: '', maxlength: 2048 },
}, { timestamps: true });

export default mongoose.model('AboutPage', schema);
