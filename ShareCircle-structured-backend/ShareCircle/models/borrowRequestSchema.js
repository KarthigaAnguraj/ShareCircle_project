const mongoose = require('mongoose');

const borrowRequestSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  borrower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  borrowDate: { type: Date, required: [true, 'Borrow date is required'] },
  returnDate: { type: Date, required: [true, 'Return date is required'] },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Borrowed', 'Return Requested', 'Completed', 'Cancelled'],
    default: 'Pending'
  }
}, { timestamps: true });

borrowRequestSchema.index({ item: 1, borrower: 1, status: 1 });

module.exports = mongoose.models.BorrowRequest || mongoose.model('BorrowRequest', borrowRequestSchema);
