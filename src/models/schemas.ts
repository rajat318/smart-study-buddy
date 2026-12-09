import mongoose, { Schema, Document, Model } from 'mongoose';
import {
  Degree as DegreeType,
  Note as NoteType,
  Resource as ResourceType,
  Subject as SubjectType,
  Problem as ProblemType,
  InternshipOpportunity as InternshipType,
  UserApplication as ApplicationType,
  TodoItem as TodoItemType,
  Quiz as QuizType,
  QuizResult as QuizResultType,
  StudyPlan as StudyPlanType,
  CodeSubmission as CodeSubmissionType,
  PyqPaper as PyqPaperType,
  PyqContribution as PyqContributionType,
  PyqReport as PyqReportType,
  CareerRoadmap as CareerRoadmapType,
  Semester as SemesterType
} from '../types';

const normalizeJson = {
  virtuals: true,
  transform: (_doc: any, ret: any) => {
    ret.id = ret.id || ret.subjectId || ret.noteId || ret.resourceId || ret.degreeId || (ret._id ? ret._id.toString() : undefined);
    delete ret._id;
    delete ret.__v;
    return ret;
  }
};

// ==========================================
// 1. CATALOG & ACADEMIC SCHEMAS (Unified Collection Names)
// ==========================================
export interface IDegreeDocument extends Omit<DegreeType, 'id'>, Document {
  id: string;
  degreeId?: string;
}

export const DegreeSchema = new Schema<IDegreeDocument>({
  id: { type: String, required: true, index: true },
  degreeId: { type: String, index: true },
  name: { type: String, required: true },
  shortName: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, default: '' },
  totalSemesters: { type: Number, required: true, default: 8 },
  iconName: { type: String, default: 'GraduationCap' },
  specializations: [
    {
      id: { type: String, required: true },
      name: { type: String, required: true },
      shortName: { type: String, required: true },
      description: { type: String, default: '' },
      badge: { type: String }
    }
  ]
}, { collection: 'degrees', timestamps: true, toJSON: normalizeJson });

export interface ISubjectDocument extends Omit<SubjectType, 'id'>, Document {
  id: string;
  subjectId?: string;
}

export const SubjectSchema = new Schema<ISubjectDocument>({
  id: { type: String, required: true, index: true },
  subjectId: { type: String, index: true },
  code: { type: String, required: true, trim: true },
  name: { type: String, required: true, trim: true },
  degreeId: { type: String, required: true, index: true },
  specializationId: { type: String, default: 'all', index: true },
  semester: { type: Number, required: true, min: 1, max: 10, index: true },
  track: { type: String },
  description: { type: String, default: '' },
  credits: { type: Number, default: 4 },
  topics: [{ type: String }],
  notesCount: { type: Number, default: 0 },
  pyqCount: { type: Number, default: 0 },
  iconName: { type: String }
}, { collection: 'subjects', timestamps: true, toJSON: normalizeJson });

export interface INoteDocument extends Omit<NoteType, 'id'>, Document {
  id: string;
  noteId?: string;
  likedByUserIds?: string[];
  fileUrl?: string;
  uploadedBy?: string;
}

export const NoteSchema = new Schema<INoteDocument>({
  id: { type: String, required: true, index: true },
  noteId: { type: String, index: true },
  title: { type: String, required: true, trim: true },
  subjectId: { type: String, required: true, index: true },
  subjectName: { type: String, default: 'University Studies' },
  degreeId: { type: String, index: true },
  specializationId: { type: String, default: 'all' },
  semester: { type: Number, required: true, min: 1, max: 10, index: true },
  module: { type: String, default: 'General Module' },
  topic: { type: String, default: 'Core Concepts' },
  content: { type: String, default: '' },
  fileType: { type: String, enum: ['pdf', 'text', 'markdown'], default: 'markdown' },
  fileSize: { type: String },
  summary: { type: String },
  flashcards: Schema.Types.Mixed,
  likes: { type: Number, default: 0 },
  likedByUserIds: [{ type: String }],
  downloadUrl: { type: String },
  fileUrl: { type: String },
  authorName: { type: String, default: 'Smart Study Buddy Faculty' },
  uploadedBy: { type: String },
  isVerified: { type: Boolean, default: true },
  createdAt: { type: String }
}, { collection: 'notes', toJSON: normalizeJson });

export interface IResourceDocument extends Omit<ResourceType, 'id'>, Document {
  id: string;
  resourceId?: string;
  verified?: boolean;
  seededAt?: Date;
}

export const ResourceSchema = new Schema<IResourceDocument>({
  id: { type: String, required: true, index: true },
  resourceId: { type: String, index: true },
  title: { type: String, required: true, trim: true },
  category: { type: String, default: 'Video Tutorial' },
  subjectId: { type: String, required: true, index: true },
  subjectName: { type: String, default: 'Academic Resource' },
  degreeId: { type: String, index: true },
  specializationId: { type: String, default: 'all' },
  semester: { type: Number, default: 1, min: 1, max: 10, index: true },
  link: { type: String, default: '#' },
  description: { type: String, default: '' },
  fileSize: { type: String },
  uploadedBy: { type: String },
  channelName: { type: String },
  type: { type: String, enum: ['youtube_playlist', 'youtube_video', 'reference_book', 'documentation'] },
  language: { type: String },
  playlistUrl: { type: String },
  embedUrl: { type: String },
  tags: [{ type: String }],
  verified: { type: Boolean, default: true },
  seededAt: { type: Date }
}, { collection: 'resources', timestamps: true, toJSON: normalizeJson });

// ==========================================
// 2. USERS & UPLOADED PDF NOTES
// ==========================================
export interface IPlatformUserDocument extends Document {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'student' | 'admin';
  degreeId: string;
  specializationId?: string;
  semester: number;
  bcaSemester?: number;
  college?: string;
  targetCareer?: string;
  streakDays?: number;
  status?: 'active' | 'suspended';
  createdAt?: Date;
}

export const PlatformUserModel: Model<IPlatformUserDocument> =
  mongoose.models.PlatformUser ||
  mongoose.model<IPlatformUserDocument>(
    'PlatformUser',
    new Schema(
      {
        id: { type: String, required: true, unique: true, index: true },
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
        password: { type: String, required: true },
        role: { type: String, enum: ['student', 'admin'], required: true, default: 'student' },
        degreeId: { type: String, default: 'btech' },
        specializationId: { type: String, default: 'aiml' },
        semester: { type: Number, default: 1, min: 1, max: 10 },
        bcaSemester: { type: Number, default: 1, min: 1, max: 10 },
        college: { type: String, default: 'Institute of Engineering & Technology' },
        targetCareer: { type: String, default: 'Software & AI Engineer' },
        streakDays: { type: Number, default: 1 },
        status: { type: String, enum: ['active', 'suspended'], default: 'active', index: true }
      },
      {
        collection: 'platformusers',
        timestamps: true,
        toJSON: {
          virtuals: true,
          transform: (_doc: any, ret: any) => {
            ret.id = ret.id || (ret._id ? ret._id.toString() : undefined);
            delete ret._id;
            delete ret.__v;
            delete ret.password;
            return ret;
          }
        }
      }
    )
  );

export interface IPdfNoteDocument extends Document {
  title: string;
  degree: string;
  specialization: string;
  semester: number;
  subjectId: string;
  module?: string;
  description?: string;
  fileUrl: string;
  fileSize: string;
  likes?: number;
  likedByUserIds?: string[];
  uploadedBy: string;
  uploadedAt: Date;
}

export const PdfNoteSchema = new Schema<IPdfNoteDocument>(
  {
    title: { type: String, required: true, trim: true },
    degree: { type: String, required: true },
    specialization: { type: String, required: true },
    semester: { type: Number, required: true, min: 1, max: 10 },
    subjectId: { type: String, required: true, index: true },
    module: { type: String, trim: true, default: 'General Module' },
    description: { type: String, trim: true, default: '' },
    fileUrl: { type: String, required: true },
    fileSize: { type: String, required: true },
    likes: { type: Number, default: 0 },
    likedByUserIds: [{ type: String }],
    uploadedBy: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
  },
  { collection: 'pdfnotes', timestamps: true }
);

export interface IPyqDocument extends Omit<PyqPaperType, 'id'>, Document {
  id: string;
  fileHash?: string;
  contributorId?: string;
  shareAttributionConsent?: boolean;
  contributionId?: string;
  publishedAt?: string;
}

export const PyqSchema = new Schema<IPyqDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    universityName: { type: String, default: '' },
    degreeId: { type: String, required: true, index: true },
    specializationId: { type: String, default: 'all' },
    semester: { type: Number, required: true, min: 1, max: 10, index: true },
    subjectId: { type: String, required: true, index: true },
    subjectName: { type: String, default: 'Academic Subject' },
    subjectCode: { type: String, default: '' },
    examYear: { type: Number, required: true, min: 1990, max: 2100, index: true },
    examType: {
      type: String,
      enum: ['End-Sem', 'Mid-Sem', 'Supplementary', 'Internal', 'Practical'],
      required: true,
      index: true
    },
    sourceType: {
      type: String,
      enum: ['Faculty Uploaded', 'Community Contributed · AI Screened', 'Admin Reviewed'],
      default: 'Faculty Uploaded',
      index: true
    },
    contributorId: { type: String, index: true },
    contributorName: { type: String },
    shareAttributionConsent: { type: Boolean, default: false },
    description: { type: String, default: '' },
    fileHash: { type: String, index: true },
    contributionId: { type: String, index: true },
    fileUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    fileSize: { type: String, required: true },
    uploadedBy: { type: String, required: true },
    uploadedAt: { type: String, required: true },
    publishedAt: { type: String }
  },
  { collection: 'pyqs', timestamps: true, toJSON: normalizeJson }
);

export interface IPyqContributionDocument extends Omit<PyqContributionType, 'id'>, Document {
  id: string;
  quarantineFileName: string;
  extractedTextSnippet?: string;
}

export const PyqContributionSchema = new Schema<IPyqContributionDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    contributorId: { type: String, required: true, index: true },
    contributorName: { type: String, required: true },
    shareAttributionConsent: { type: Boolean, default: false },
    universityName: { type: String, required: true, trim: true },
    degreeId: { type: String, required: true, index: true },
    specializationId: { type: String, default: 'all' },
    semester: { type: Number, required: true, min: 1, max: 10, index: true },
    subjectId: { type: String, required: true, index: true },
    subjectName: { type: String, default: 'Academic Subject' },
    subjectCode: { type: String, default: '' },
    examYear: { type: Number, required: true, min: 1990, max: 2100, index: true },
    examType: {
      type: String,
      enum: ['End-Sem', 'Mid-Sem', 'Supplementary', 'Internal', 'Practical'],
      required: true
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    permissionConfirmed: { type: Boolean, required: true, default: false },
    fileHash: { type: String, required: true, index: true },
    quarantineFileName: { type: String, required: true },
    originalFileName: { type: String, required: true },
    fileSize: { type: String, required: true },
    pageCount: { type: Number, required: true, default: 1 },
    extractedTextSnippet: { type: String, default: '' },
    status: {
      type: String,
      enum: [
        'Pending Verification',
        'AI Verifying',
        'AI Verified',
        'Under Admin Review',
        'Published',
        'Rejected',
        'Verification Failed'
      ],
      default: 'Pending Verification',
      index: true
    },
    aiFindings: Schema.Types.Mixed,
    duplicateMatch: {
      matchedId: { type: String },
      matchedTitle: { type: String },
      reason: { type: String }
    },
    rejectionReason: { type: String },
    requestedCorrections: { type: String },
    retryable: { type: Boolean, default: false },
    publishedPyqId: { type: String, index: true },
    submittedAt: { type: String, required: true, index: true },
    verifiedAt: { type: String },
    publishedAt: { type: String },
    moderationHistory: [
      {
        action: { type: String, required: true },
        actorRole: { type: String, enum: ['system', 'student', 'admin'], required: true },
        actorLabel: { type: String, required: true },
        reason: { type: String },
        timestamp: { type: String, required: true }
      }
    ]
  },
  {
    collection: 'pyqcontributions',
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc: any, ret: any) => {
        ret.id = ret.id || (ret._id ? ret._id.toString() : undefined);
        delete ret._id;
        delete ret.__v;
        delete ret.quarantineFileName;
        delete ret.extractedTextSnippet;
        return ret;
      }
    }
  }
);

export interface IPyqReportDocument extends Omit<PyqReportType, 'id'>, Document {
  id: string;
}

export const PyqReportSchema = new Schema<IPyqReportDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    pyqId: { type: String, required: true, index: true },
    pyqTitle: { type: String, required: true },
    reporterId: { type: String, required: true, index: true },
    reason: { type: String, required: true },
    details: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Open', 'Resolved', 'Dismissed'],
      default: 'Open',
      index: true
    },
    resolutionNote: { type: String },
    createdAt: { type: String, required: true, index: true },
    resolvedAt: { type: String }
  },
  { collection: 'pyqreports', timestamps: true, toJSON: normalizeJson }
);

// ==========================================
// 3. STUDENT PRODUCTIVITY & PROGRESS SCHEMAS (User-Scoped)
// ==========================================
export interface ITodoDocument extends Omit<TodoItemType, 'id'>, Document {
  id: string;
}

export const TodoSchema = new Schema<ITodoDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    subject: { type: String, default: 'General Study' },
    category: {
      type: String,
      enum: ['Assignment', 'Revision', 'Lab', 'Exam', 'Study Plan', 'General'],
      default: 'General'
    },
    dueDate: { type: String, required: true },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    completed: { type: Boolean, default: false },
    completedAt: { type: String },
    sourcePlanId: { type: String },
    sourcePlanTaskKey: { type: String }
  },
  { collection: 'todos', timestamps: true, toJSON: normalizeJson }
);
TodoSchema.index(
  { userId: 1, sourcePlanTaskKey: 1 },
  { unique: true, partialFilterExpression: { sourcePlanTaskKey: { $type: 'string' } } }
);

export interface IQuizDocument extends Omit<QuizType, 'id'>, Document {
  id: string;
}

export const QuizSchema = new Schema<IQuizDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    subjectId: { type: String, required: true, index: true },
    subjectName: { type: String, required: true },
    degreeId: { type: String, index: true },
    specializationId: { type: String },
    semester: { type: Number, required: true, default: 1 },
    topic: { type: String, required: true },
    questions: [
      {
        id: { type: String, required: true },
        question: { type: String, required: true },
        options: [{ type: String }],
        correctAnswerIndex: { type: Number, required: true },
        explanation: { type: String, default: '' },
        difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' }
      }
    ],
    timeLimitMinutes: { type: Number, default: 10 },
    createdBy: { type: String, default: 'Gemini AI Professor' },
    createdAt: { type: String }
  },
  { collection: 'quizzes', toJSON: normalizeJson }
);

export interface IQuizResultDocument extends Omit<QuizResultType, 'id'>, Document {
  id: string;
}

export const QuizResultSchema = new Schema<IQuizResultDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    quizId: { type: String, required: true, index: true },
    quizTitle: { type: String, required: true },
    userId: { type: String, required: true, index: true },
    attemptId: { type: String },
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    correctCount: { type: Number },
    incorrectCount: { type: Number },
    unansweredCount: { type: Number },
    percentage: { type: Number, required: true },
    timeTakenSeconds: { type: Number, default: 0 },
    answers: [
      {
        questionId: { type: String, required: true },
        selectedOption: { type: Number, required: true },
        isCorrect: { type: Boolean, required: true }
      }
    ],
    completedAt: { type: String, required: true }
  },
  { collection: 'quizresults', timestamps: true, toJSON: normalizeJson }
);

export interface IStudyPlanDocument extends Omit<StudyPlanType, 'id'>, Document {
  id: string;
}

export const StudyPlanSchema = new Schema<IStudyPlanDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    degreeId: { type: String },
    specializationId: { type: String },
    goal: { type: String, required: true },
    semester: { type: Number, required: true },
    dailyHours: { type: Number, default: 3 },
    weeks: [
      {
        weekNumber: { type: Number, required: true },
        focusArea: { type: String, required: true },
        dailyGoal: { type: String, required: true },
        topicsToCover: [{ type: String }],
        completed: { type: Boolean, default: false }
      }
    ],
    completedTaskKeys: [{ type: String }],
    createdAt: { type: String, required: true }
  },
  { collection: 'studyplans', timestamps: true, toJSON: normalizeJson }
);

export interface IFocusSessionDocument extends Document {
  id: string;
  userId: string;
  sessionKey: string;
  mode: 'focus' | 'shortBreak' | 'longBreak';
  durationMinutes: number;
  subject?: string;
  completedAt: string;
}

export const FocusSessionSchema = new Schema<IFocusSessionDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    sessionKey: { type: String, required: true },
    mode: { type: String, enum: ['focus', 'shortBreak', 'longBreak'], default: 'focus', index: true },
    durationMinutes: { type: Number, required: true, min: 1, max: 180 },
    subject: { type: String, default: 'Deep Focus' },
    completedAt: { type: String, required: true, index: true }
  },
  { collection: 'focussessions', timestamps: true, toJSON: normalizeJson }
);
FocusSessionSchema.index({ userId: 1, sessionKey: 1 }, { unique: true });

export interface IRoadmapProgressDocument extends Document {
  userId: string;
  roadmapId: string;
  completedMilestoneIds: string[];
}

export const RoadmapProgressSchema = new Schema<IRoadmapProgressDocument>(
  {
    userId: { type: String, required: true, index: true },
    roadmapId: { type: String, required: true, index: true },
    completedMilestoneIds: [{ type: String }]
  },
  { collection: 'roadmapprogresses', timestamps: true, toJSON: normalizeJson }
);
RoadmapProgressSchema.index({ userId: 1, roadmapId: 1 }, { unique: true });

// ==========================================
// 4. CODING ARENA & SUBMISSIONS
// ==========================================
export interface IProblemDocument extends Omit<ProblemType, 'id'>, Document {
  id: string;
}

export const TestCaseSchema = new Schema(
  {
    id: { type: String, required: true },
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true },
    isHidden: { type: Boolean, default: false },
    explanation: { type: String }
  },
  { _id: false }
);

export const ProblemSchema = new Schema<IProblemDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true,
      index: true
    },
    category: { type: String, required: true, index: true },
    degreeTrack: {
      type: String,
      enum: ['all', 'btech', 'bca'],
      default: 'all',
      index: true
    },
    description: { type: String, required: true },
    sampleInput: { type: String, required: true },
    sampleOutput: { type: String, required: true },
    constraints: [{ type: String }],
    hints: [{ type: String }],
    starterCode: {
      c: { type: String, default: '' },
      cpp: { type: String, default: '' },
      java: { type: String, default: '' },
      python: { type: String, default: '' },
      javascript: { type: String, default: '' }
    },
    testCases: [TestCaseSchema],
    acceptanceRate: { type: String, default: '72%' },
    tags: [{ type: String }]
  },
  { collection: 'problems', timestamps: true, toJSON: normalizeJson }
);

export interface ICodeSubmissionDocument extends Omit<CodeSubmissionType, 'id'>, Document {
  id: string;
}

export const CodeSubmissionSchema = new Schema<ICodeSubmissionDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    problemId: { type: String, required: true, index: true },
    problemTitle: { type: String, required: true },
    language: { type: String, enum: ['c', 'cpp', 'java', 'python', 'javascript'], required: true },
    sourceCode: { type: String, required: true },
    status: { type: String, required: true },
    passedTestCases: { type: Number, default: 0 },
    totalTestCases: { type: Number, default: 0 },
    executionTimeMs: { type: Number, default: 0 },
    memoryKb: { type: Number, default: 0 },
    createdAt: { type: String, required: true }
  },
  { collection: 'codesubmissions', timestamps: true, toJSON: normalizeJson }
);

// ==========================================
// 5. INTERNSHIP OPPORTUNITIES & APPLICATIONS
// ==========================================
export interface IInternshipDocument extends Omit<InternshipType, 'id'>, Document {
  id: string;
}

export const InternshipOpportunitySchema = new Schema<IInternshipDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true, index: true },
    company: { type: String, required: true, trim: true, index: true },
    companyLogo: { type: String },
    degreeCategory: {
      type: String,
      enum: ['btech', 'bca', 'law', 'multimedia', 'all'],
      required: true,
      index: true
    },
    location: { type: String, required: true, index: true },
    type: { type: String, required: true },
    stipend: { type: String, required: true },
    duration: { type: String, required: true },
    deadline: { type: String, required: true },
    applyUrl: { type: String, required: true },
    sourcePlatform: {
      type: String,
      enum: ['AICTE', 'Internshala', 'LinkedIn', 'Lawctopus', 'AngelList', 'Direct Portal'],
      required: true,
      index: true
    },
    tags: [{ type: String }],
    description: { type: String, required: true },
    requirements: [{ type: String }],
    perks: [{ type: String }],
    workMode: { type: String, enum: ['Remote', 'Hybrid', 'On-site'], default: 'Remote', index: true },
    isPaid: { type: Boolean, default: true, index: true },
    eligibility: { type: String, default: '' },
    isSample: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false }
  },
  { collection: 'internshipopportunities', timestamps: true, toJSON: normalizeJson }
);

export interface IInternshipBookmarkDocument extends Document {
  id: string;
  userId: string;
  internshipId: string;
  createdAt?: Date;
}

export const InternshipBookmarkSchema = new Schema<IInternshipBookmarkDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    internshipId: { type: String, required: true, index: true }
  },
  { collection: 'internshipbookmarks', timestamps: true, toJSON: normalizeJson }
);

export interface IUserApplicationDocument extends Omit<ApplicationType, 'id'>, Document {
  id: string;
}

export const ApplicationRoundSchema = new Schema(
  {
    name: { type: String, required: true },
    date: { type: String },
    completed: { type: Boolean, default: false },
    feedback: { type: String }
  },
  { _id: false }
);

export const UserApplicationSchema = new Schema<IUserApplicationDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    internshipId: { type: String },
    jobTitle: { type: String, required: true },
    company: { type: String, required: true },
    degreeCategory: {
      type: String,
      enum: ['btech', 'bca', 'law', 'multimedia', 'all'],
      default: 'all'
    },
    appliedDate: { type: String, required: true },
    status: {
      type: String,
      enum: ['Saved', 'Applied', 'Interview', 'Selected', 'Rejected', 'Interviewing', 'Accepted'],
      default: 'Applied',
      index: true
    },
    stipend: { type: String },
    location: { type: String },
    notes: { type: String },
    rounds: [ApplicationRoundSchema],
    interviewDate: { type: String },
    resumeLink: { type: String },
    coverLetterSnippet: { type: String }
  },
  { collection: 'userapplications', timestamps: true, toJSON: normalizeJson }
);

// ==========================================
// EXPORTED MODELS (Prevent HMR re-compilation errors)
// ==========================================
export const DegreeModel: Model<IDegreeDocument> =
  mongoose.models.Degree || mongoose.model<IDegreeDocument>('Degree', DegreeSchema);

export const SubjectModel: Model<ISubjectDocument> =
  mongoose.models.Subject || mongoose.model<ISubjectDocument>('Subject', SubjectSchema);

export const NoteModel: Model<INoteDocument> =
  mongoose.models.Note || mongoose.model<INoteDocument>('Note', NoteSchema);

export const ResourceModel: Model<IResourceDocument> =
  mongoose.models.Resource || mongoose.model<IResourceDocument>('Resource', ResourceSchema);

export const PdfNoteModel: Model<IPdfNoteDocument> =
  mongoose.models.PdfNote || mongoose.model<IPdfNoteDocument>('PdfNote', PdfNoteSchema);

export const PyqModel: Model<IPyqDocument> =
  mongoose.models.Pyq || mongoose.model<IPyqDocument>('Pyq', PyqSchema);

export const PyqContributionModel: Model<IPyqContributionDocument> =
  mongoose.models.PyqContribution ||
  mongoose.model<IPyqContributionDocument>('PyqContribution', PyqContributionSchema);

export const PyqReportModel: Model<IPyqReportDocument> =
  mongoose.models.PyqReport || mongoose.model<IPyqReportDocument>('PyqReport', PyqReportSchema);

export const TodoModel: Model<ITodoDocument> =
  mongoose.models.Todo || mongoose.model<ITodoDocument>('Todo', TodoSchema);

export const QuizModel: Model<IQuizDocument> =
  mongoose.models.Quiz || mongoose.model<IQuizDocument>('Quiz', QuizSchema);

export const QuizResultModel: Model<IQuizResultDocument> =
  mongoose.models.QuizResult || mongoose.model<IQuizResultDocument>('QuizResult', QuizResultSchema);

export const StudyPlanModel: Model<IStudyPlanDocument> =
  mongoose.models.StudyPlan || mongoose.model<IStudyPlanDocument>('StudyPlan', StudyPlanSchema);

export const RoadmapProgressModel: Model<IRoadmapProgressDocument> =
  mongoose.models.RoadmapProgress || mongoose.model<IRoadmapProgressDocument>('RoadmapProgress', RoadmapProgressSchema);

export const ProblemModel: Model<IProblemDocument> =
  mongoose.models.Problem || mongoose.model<IProblemDocument>('Problem', ProblemSchema);

export const CodeSubmissionModel: Model<ICodeSubmissionDocument> =
  mongoose.models.CodeSubmission || mongoose.model<ICodeSubmissionDocument>('CodeSubmission', CodeSubmissionSchema);

export const InternshipOpportunityModel: Model<IInternshipDocument> =
  mongoose.models.InternshipOpportunity || mongoose.model<IInternshipDocument>('InternshipOpportunity', InternshipOpportunitySchema);

export interface ISemesterConfigDocument extends Document {
  id: string;
  semesterId?: string;
  recordType: 'semester';
  degreeId: string;
  number: number;
  title: string;
  description: string;
  subjectCount: number;
  badge: string;
}

export const SemesterConfigSchema = new Schema<ISemesterConfigDocument>(
  {
    id: { type: String, required: true, index: true },
    semesterId: { type: String, index: true, sparse: true },
    recordType: { type: String, default: 'semester', index: true },
    degreeId: { type: String, required: true, index: true },
    number: { type: Number, required: true, min: 1, max: 10 },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    subjectCount: { type: Number, default: 0 },
    badge: { type: String, default: 'Core' }
  },
  { collection: 'semesterconfigs', timestamps: true, toJSON: normalizeJson }
);

export interface ICareerRoadmapDocument extends Omit<CareerRoadmapType, 'id'>, Document {
  id: string;
}

export const CareerRoadmapSchema = new Schema<ICareerRoadmapDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    icon: { type: String, default: 'Compass' },
    summary: { type: String, required: true },
    degreeId: { type: String, index: true },
    estimatedMonths: { type: Number, default: 6 },
    durationAssumptions: { type: String },
    salaryRange: { type: String },
    demandLevel: { type: String, enum: ['High', 'Very High', 'Explosive'], default: 'High' },
    prerequisites: [{ type: String }],
    keySkills: [{ type: String }],
    toolsAndTechnologies: [{ type: String }],
    practicalProjects: [
      {
        title: { type: String },
        summary: { type: String },
        deliverables: [{ type: String }]
      }
    ],
    interviewPreparation: [{ type: String }],
    portfolioRecommendations: [{ type: String }],
    realWorldApplications: [{ type: String }],
    milestones: [
      {
        id: { type: String, required: true },
        title: { type: String, required: true },
        stage: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'] },
        description: { type: String, default: '' },
        resources: [{ type: String }],
        projectTask: { type: String },
        estimatedHours: { type: String },
        learningObjectives: [{ type: String }],
        completed: { type: Boolean, default: false }
      }
    ]
  },
  { collection: 'roadmaps', timestamps: true, toJSON: normalizeJson }
);

export interface IAdminAuditLogDocument extends Document {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  targetLabel: string;
  details?: string;
  createdAt: string;
}

export const AdminAuditLogSchema = new Schema<IAdminAuditLogDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    adminId: { type: String, required: true, index: true },
    adminEmail: { type: String, required: true },
    action: { type: String, required: true, index: true },
    entityType: { type: String, required: true, index: true },
    entityId: { type: String, required: true },
    targetLabel: { type: String, required: true },
    details: { type: String, default: '' },
    createdAt: { type: String, required: true, index: true }
  },
  { collection: 'adminauditlogs', timestamps: true, toJSON: normalizeJson }
);

export interface IAiUsageLogDocument extends Document {
  id: string;
  feature: string;
  status: 'success' | 'error' | 'rate_limited';
  statusCode: number;
  latencyMs: number;
  cached: boolean;
  errorCode?: string;
  createdAt: string;
}

export const AiUsageLogSchema = new Schema<IAiUsageLogDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    feature: { type: String, required: true, index: true },
    status: { type: String, enum: ['success', 'error', 'rate_limited'], required: true, index: true },
    statusCode: { type: Number, required: true },
    latencyMs: { type: Number, default: 0 },
    cached: { type: Boolean, default: false },
    errorCode: { type: String },
    createdAt: { type: String, required: true, index: true }
  },
  { collection: 'aiusagelogs', timestamps: true, toJSON: normalizeJson }
);

SubjectSchema.index({ degreeId: 1, semester: 1, code: 1 });
NoteSchema.index({ degreeId: 1, semester: 1, createdAt: -1 });
PdfNoteSchema.index({ degree: 1, semester: 1, uploadedAt: -1 });
PyqSchema.index({ degreeId: 1, semester: 1, examYear: -1 });
PyqContributionSchema.index({ contributorId: 1, submittedAt: -1 });
PyqContributionSchema.index({ status: 1, submittedAt: -1 });
TodoSchema.index({ userId: 1, completed: 1, dueDate: 1 });
ResourceSchema.index({ degreeId: 1, semester: 1 });
CareerRoadmapSchema.index({ degreeId: 1 });

export const UserApplicationModel: Model<IUserApplicationDocument> =
  mongoose.models.UserApplication || mongoose.model<IUserApplicationDocument>('UserApplication', UserApplicationSchema);

export const SemesterConfigModel: Model<ISemesterConfigDocument> =
  mongoose.models.SemesterConfig || mongoose.model<ISemesterConfigDocument>('SemesterConfig', SemesterConfigSchema);

export const CareerRoadmapModel: Model<ICareerRoadmapDocument> =
  mongoose.models.CareerRoadmap || mongoose.model<ICareerRoadmapDocument>('CareerRoadmap', CareerRoadmapSchema);

export const AdminAuditLogModel: Model<IAdminAuditLogDocument> =
  mongoose.models.AdminAuditLog || mongoose.model<IAdminAuditLogDocument>('AdminAuditLog', AdminAuditLogSchema);

export const AiUsageLogModel: Model<IAiUsageLogDocument> =
  mongoose.models.AiUsageLog || mongoose.model<IAiUsageLogDocument>('AiUsageLog', AiUsageLogSchema);

export const InternshipBookmarkModel: Model<IInternshipBookmarkDocument> =
  mongoose.models.InternshipBookmark ||
  mongoose.model<IInternshipBookmarkDocument>('InternshipBookmark', InternshipBookmarkSchema);

export const FocusSessionModel: Model<IFocusSessionDocument> =
  mongoose.models.FocusSession ||
  mongoose.model<IFocusSessionDocument>('FocusSession', FocusSessionSchema);

// ==========================================
// HELP, SUPPORT TICKETS, FEEDBACK & NOTIFICATIONS
// ==========================================

const SupportAttachmentSchema = new Schema(
  {
    fileKey: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    uploadedAt: { type: String, required: true }
  },
  { _id: false }
);

export interface ISupportTicketDocument extends Document {
  id: string;
  ticketNumber: string;
  userId: string;
  userName: string;
  userEmail?: string;
  degreeId?: string;
  semester?: number;
  subject: string;
  category:
    | 'Technical issue'
    | 'Login or account issue'
    | 'Academic content issue'
    | 'AI-related issue'
    | 'PDF or PYQ issue'
    | 'Feature request'
    | 'General support';
  relatedModule: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Awaiting Student Response' | 'Resolved' | 'Closed';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  attachment?: {
    fileKey: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    uploadedAt: string;
  };
  messageCount: number;
  lastMessageAt: string;
  lastReplyByRole?: 'student' | 'admin';
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const SupportTicketSchema = new Schema<ISupportTicketDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    ticketNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true },
    userEmail: { type: String },
    degreeId: { type: String },
    semester: { type: Number },
    subject: { type: String, required: true },
    category: {
      type: String,
      enum: [
        'Technical issue',
        'Login or account issue',
        'Academic content issue',
        'AI-related issue',
        'PDF or PYQ issue',
        'Feature request',
        'General support'
      ],
      required: true,
      index: true
    },
    relatedModule: { type: String, required: true, index: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Awaiting Student Response', 'Resolved', 'Closed'],
      default: 'Open',
      index: true
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
      index: true
    },
    attachment: { type: SupportAttachmentSchema },
    messageCount: { type: Number, default: 1 },
    lastMessageAt: { type: String, required: true, index: true },
    lastReplyByRole: { type: String, enum: ['student', 'admin'] },
    resolvedAt: { type: String },
    createdAt: { type: String, required: true, index: true },
    updatedAt: { type: String, required: true }
  },
  { collection: 'supporttickets', timestamps: true, toJSON: normalizeJson }
);

export interface ISupportMessageDocument extends Document {
  id: string;
  ticketId: string;
  senderId: string;
  senderName: string;
  senderRole: 'student' | 'admin';
  message: string;
  attachment?: {
    fileKey: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    uploadedAt: string;
  };
  createdAt: string;
}

export const SupportMessageSchema = new Schema<ISupportMessageDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    ticketId: { type: String, required: true, index: true },
    senderId: { type: String, required: true, index: true },
    senderName: { type: String, required: true },
    senderRole: { type: String, enum: ['student', 'admin'], required: true },
    message: { type: String, required: true },
    attachment: { type: SupportAttachmentSchema },
    createdAt: { type: String, required: true, index: true }
  },
  { collection: 'supportmessages', timestamps: true, toJSON: normalizeJson }
);

export interface IStudentFeedbackDocument extends Document {
  id: string;
  userId: string;
  userName: string;
  degreeId?: string;
  semester?: number;
  feedbackType: 'overall_review' | 'module_feedback' | 'feature_request';
  rating?: number;
  title?: string;
  relatedModule: string;
  comment: string;
  allowPublicShowcase: boolean;
  attachment?: {
    fileKey: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    uploadedAt: string;
  };
  adminStatus?: 'New' | 'Reviewed' | 'Planned' | 'Completed';
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export const StudentFeedbackSchema = new Schema<IStudentFeedbackDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true },
    degreeId: { type: String },
    semester: { type: Number },
    feedbackType: {
      type: String,
      enum: ['overall_review', 'module_feedback', 'feature_request'],
      required: true,
      index: true
    },
    rating: { type: Number, min: 1, max: 5 },
    title: { type: String },
    relatedModule: { type: String, required: true, index: true },
    comment: { type: String, required: true },
    allowPublicShowcase: { type: Boolean, default: false },
    attachment: { type: SupportAttachmentSchema },
    adminStatus: {
      type: String,
      enum: ['New', 'Reviewed', 'Planned', 'Completed'],
      default: 'New',
      index: true
    },
    adminNote: { type: String },
    createdAt: { type: String, required: true, index: true },
    updatedAt: { type: String, required: true }
  },
  { collection: 'studentfeedbacks', timestamps: true, toJSON: normalizeJson }
);

export interface IStudentNotificationDocument extends Document {
  id: string;
  userId: string;
  type: 'ticket_reply' | 'ticket_status' | 'ticket_resolved' | 'ticket_followup';
  title: string;
  message: string;
  ticketId?: string;
  ticketNumber?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export const StudentNotificationSchema = new Schema<IStudentNotificationDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['ticket_reply', 'ticket_status', 'ticket_resolved', 'ticket_followup'],
      required: true
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    ticketId: { type: String, index: true },
    ticketNumber: { type: String },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: String },
    createdAt: { type: String, required: true, index: true }
  },
  { collection: 'studentnotifications', timestamps: true, toJSON: normalizeJson }
);

SupportTicketSchema.index({ userId: 1, createdAt: -1 });
SupportTicketSchema.index({ status: 1, category: 1, priority: 1, createdAt: -1 });
SupportMessageSchema.index({ ticketId: 1, createdAt: 1 });
StudentFeedbackSchema.index({ userId: 1, feedbackType: 1, createdAt: -1 });
StudentNotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export const SupportTicketModel: Model<ISupportTicketDocument> =
  mongoose.models.SupportTicket ||
  mongoose.model<ISupportTicketDocument>('SupportTicket', SupportTicketSchema);

export const SupportMessageModel: Model<ISupportMessageDocument> =
  mongoose.models.SupportMessage ||
  mongoose.model<ISupportMessageDocument>('SupportMessage', SupportMessageSchema);

export const StudentFeedbackModel: Model<IStudentFeedbackDocument> =
  mongoose.models.StudentFeedback ||
  mongoose.model<IStudentFeedbackDocument>('StudentFeedback', StudentFeedbackSchema);

export const StudentNotificationModel: Model<IStudentNotificationDocument> =
  mongoose.models.StudentNotification ||
  mongoose.model<IStudentNotificationDocument>('StudentNotification', StudentNotificationSchema);
