import mongoose, { Schema, Document, Model } from 'mongoose';
import { 
  Note as NoteType,
  Resource as ResourceType,
  Subject as SubjectType,
  Problem as ProblemType, 
  InternshipOpportunity as InternshipType, 
  UserApplication as ApplicationType,
  CodeLanguage,
  ApplicationStatus,
  InternshipCategory
} from '../types';

export interface ISubjectDocument extends Omit<SubjectType, 'id'>, Document { id: string; }
export interface INoteDocument extends Omit<NoteType, 'id'>, Document { id: string; }
export interface IResourceDocument extends Omit<ResourceType, 'id'>, Document { id: string; }
export interface IPlatformUserDocument extends Document { id: string; name: string; email: string; password: string; role: 'student' | 'admin'; degreeId: string; specializationId?: string; semester: number; }

const catalogJson = {
  virtuals: true,
  transform: (_doc: any, ret: any) => {
    ret.id = ret.id || (ret._id ? ret._id.toString() : undefined);
    delete ret._id;
    delete ret.__v;
    return ret;
  }
};

export const SubjectModel: Model<ISubjectDocument> = mongoose.models.CatalogSubject || mongoose.model<ISubjectDocument>('CatalogSubject', new Schema({
  id: { type: String, required: true, unique: true, index: true }, code: String, name: String, degreeId: String, specializationId: String,
  semester: Number, track: String, description: String, credits: Number, topics: [String], notesCount: Number, pyqCount: Number, iconName: String
}, { timestamps: true, toJSON: catalogJson }));

export const NoteModel: Model<INoteDocument> = mongoose.models.CatalogNote || mongoose.model<INoteDocument>('CatalogNote', new Schema({
  id: { type: String, required: true, unique: true, index: true }, title: String, subjectId: String, subjectName: String, degreeId: String,
  specializationId: String, semester: Number, topic: String, content: String, fileType: String, summary: String, flashcards: Schema.Types.Mixed,
  likes: Number, downloadUrl: String, authorName: String, isVerified: Boolean, createdAt: String
}, { toJSON: catalogJson }));

export const ResourceModel: Model<IResourceDocument> = mongoose.models.CatalogResource || mongoose.model<IResourceDocument>('CatalogResource', new Schema({
  id: { type: String, required: true, unique: true, index: true }, title: String, category: String, subjectId: String, subjectName: String,
  degreeId: String, specializationId: String, semester: Number, link: String, description: String, fileSize: String, uploadedBy: String,
  channelName: String, type: { type: String, enum: ['youtube_playlist', 'youtube_video', 'reference_book', 'documentation'] },
  language: String, playlistUrl: String, embedUrl: String, tags: [String]
}, { timestamps: true, toJSON: catalogJson }));

export const PlatformUserModel: Model<IPlatformUserDocument> = mongoose.models.PlatformUser || mongoose.model<IPlatformUserDocument>('PlatformUser', new Schema({
  id: { type: String, required: true, unique: true, index: true }, name: String, email: { type: String, required: true, unique: true, index: true }, password: String,
  role: { type: String, enum: ['student', 'admin'], required: true }, degreeId: String, specializationId: String, semester: Number
}, { timestamps: true, toJSON: catalogJson }));

export interface IPdfNoteDocument extends Document {
  title: string;
  degree: string;
  specialization: string;
  semester: number;
  subjectId: string;
  fileUrl: string;
  fileSize: string;
  uploadedBy: string;
  uploadedAt: Date;
}

export const PdfNoteSchema = new Schema<IPdfNoteDocument>({
  title: { type: String, required: true, trim: true },
  degree: { type: String, required: true },
  specialization: { type: String, required: true },
  semester: { type: Number, required: true, min: 1, max: 10 },
  subjectId: { type: String, required: true, index: true },
  fileUrl: { type: String, required: true },
  fileSize: { type: String, required: true },
  uploadedBy: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// ==========================================
// 1. CODING PROBLEM MONGOOSE SCHEMA
// ==========================================
export interface IProblemDocument extends Omit<ProblemType, 'id'>, Document {}

export const TestCaseSchema = new Schema({
  id: { type: String, required: true },
  input: { type: String, required: true },
  expectedOutput: { type: String, required: true },
  isHidden: { type: Boolean, default: false },
  explanation: { type: String }
}, { _id: false });

export const ProblemSchema: Schema = new Schema(
  {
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
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc: any, ret: any) => {
        ret.id = ret._id ? ret._id.toString() : ret.id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// ==========================================
// 2. INTERNSHIP OPPORTUNITY MONGOOSE SCHEMA
// ==========================================
export interface IInternshipDocument extends Omit<InternshipType, 'id'>, Document {}

export const InternshipOpportunitySchema: Schema = new Schema(
  {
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
    isFeatured: { type: Boolean, default: false }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc: any, ret: any) => {
        ret.id = ret._id ? ret._id.toString() : ret.id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// ==========================================
// 3. USER APPLICATION TRACKER MONGOOSE SCHEMA
// ==========================================
export interface IUserApplicationDocument extends Omit<ApplicationType, 'id'>, Document {}

export const ApplicationRoundSchema = new Schema({
  name: { type: String, required: true },
  date: { type: String },
  completed: { type: Boolean, default: false },
  feedback: { type: String }
}, { _id: false });

export const UserApplicationSchema: Schema = new Schema(
  {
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
      enum: ['Applied', 'Interviewing', 'Accepted', 'Rejected'], 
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
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc: any, ret: any) => {
        ret.id = ret._id ? ret._id.toString() : ret.id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Prevent mongoose compilation errors in HMR environments
export const ProblemModel: Model<IProblemDocument> = 
  mongoose.models.Problem || mongoose.model<IProblemDocument>('Problem', ProblemSchema);

export const InternshipOpportunityModel: Model<IInternshipDocument> = 
  mongoose.models.InternshipOpportunity || mongoose.model<IInternshipDocument>('InternshipOpportunity', InternshipOpportunitySchema);

export const UserApplicationModel: Model<IUserApplicationDocument> = 
  mongoose.models.UserApplication || mongoose.model<IUserApplicationDocument>('UserApplication', UserApplicationSchema);

export const PdfNoteModel: Model<IPdfNoteDocument> =
  mongoose.models.PdfNote || mongoose.model<IPdfNoteDocument>('PdfNote', PdfNoteSchema);
