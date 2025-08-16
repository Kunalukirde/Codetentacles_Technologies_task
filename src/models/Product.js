import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema({
  name: { type: String, required: true },
  detail: { type: String, default: '' },
  image: { type: String, default: '' }, // URL or path
  price: { type: Number, required: true, min: 0 }
}, { _id: false });

const productSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  brands: { type: [brandSchema], validate: v => Array.isArray(v) && v.length > 0 }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
