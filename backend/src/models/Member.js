import mongoose from 'mongoose'

/** Someone who eats at the mess. Not the same as a login (see User). */
const memberSchema = new mongoose.Schema(
  {
    messId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mess', required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    // Required for new members; those added earlier may not have one.
    email: { type: String, default: '', trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, default: '', trim: true, maxlength: 20 },
    active: { type: Boolean, default: true },
    // The login of this member, when they are the admin or an assigned manager.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
)

memberSchema.index({ messId: 1, active: 1 })
// One member per login.
memberSchema.index(
  { userId: 1 },
  { unique: true, partialFilterExpression: { userId: { $type: 'objectId' } } },
)

export const Member = mongoose.model('Member', memberSchema)
