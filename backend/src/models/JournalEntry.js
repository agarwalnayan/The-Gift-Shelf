import mongoose from 'mongoose';

const journalLineSchema = new mongoose.Schema(
  {
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AccountingAccount',
      required: true,
    },
    description: { type: String, trim: true, default: '' },
    debit: { type: Number, min: 0, default: 0 },
    credit: { type: Number, min: 0, default: 0 },
  },
  { _id: false }
);

const journalEntrySchema = new mongoose.Schema(
  {
    entryDate: { type: Date, required: true, index: true },
    description: { type: String, required: true, trim: true, maxlength: 250 },
    sourceType: {
      type: String,
      enum: ['order_sale', 'order_sale_reversal', 'payment_receipt', 'expense', 'refund', 'refund_recognition', 'manual', 'system'],
      required: true,
    },
    sourceId: { type: String, trim: true, default: '' },
    sourceKey: { type: String, trim: true, default: undefined },
    status: { type: String, enum: ['posted', 'void'], default: 'posted' },
    lines: {
      type: [journalLineSchema],
      required: true,
      validate: [
        { validator: (lines) => lines.length >= 2, message: 'A journal entry needs at least two lines' },
        {
          validator: (lines) => lines.every((line) =>
            (line.debit > 0 && line.credit === 0) || (line.credit > 0 && line.debit === 0)
          ),
          message: 'Each journal line must contain either a debit or a credit',
        },
        {
          validator: (lines) => {
            const debits = lines.reduce((sum, line) => sum + Math.round(line.debit * 100), 0);
            const credits = lines.reduce((sum, line) => sum + Math.round(line.credit * 100), 0);
            return debits === credits;
          },
          message: 'Journal debits and credits must balance',
        },
      ],
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

journalEntrySchema.index({ sourceKey: 1 }, { unique: true, sparse: true });
journalEntrySchema.index({ entryDate: -1, status: 1 });

export default mongoose.model('JournalEntry', journalEntrySchema);
