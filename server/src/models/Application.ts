import { Schema, model } from "mongoose";

const noteSchema = new Schema(
    { text: { type: String, required: true, maxlength: 2000 } },
    { timestamps: true }
);

const interviewSchema = new Schema(
    {
        round: Number,
        interviewDateTime: Date,
        interviewer: String,
        meetingLink: String,
    }
)

export const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected']

const statusHistorySchema = new Schema({
  from: { type: String, enum: STATUSES },
  to: { type: String, enum: STATUSES, required: true },
  changedAt: { type: Date, default: Date.now },
});

export const SOURCES = ['linkedin', 'naukri', 'referral', 'company_site', 'other']

const applicationSchema = new Schema({
    company: { type: String, required: true },
    role: { type: String, required: true },
    status: { type: String, enum: STATUSES, required: true, default: "wishlist" },
    source: { type: String, enum: SOURCES },
    offeredSalary: Number,
    joiningDate: Date,
    appliedOn: Date,
    location: String,
    salaryRange: String,
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    notes: [noteSchema],
    interviews: [interviewSchema],
    statusHistory: [statusHistorySchema],
    jobLink: String,
    reminderDate: Date,
    deadline: Date,
    resumeVersion: String,
    respondByDate: Date,
    rejectedStage: { type: String, enum: ['applied', 'interview', 'offer'] },
    feedback: String
},{ timestamps: true })

export const Application = model('Application', applicationSchema)