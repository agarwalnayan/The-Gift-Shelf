import mongoose from 'mongoose';

const accountingReconciliationSchema = new mongoose.Schema(
  {
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AccountingAccount',
      required: true,
    },
    statementDate: { type: Date, required: true },
    statementBalance: { type: Number, required: true, min: 0 },
    ledgerBalance: { type: Number, required: true },
    difference: { type: Number, required: true },
    status: { type: String, enum: ['reconciled', 'needs_review'], required: true },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

accountingReconciliationSchema.index({ account: 1, statementDate: -1 });

export default mongoose.model('AccountingReconciliation', accountingReconciliationSchema);
