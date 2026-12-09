export type UserRole = 'student' | 'admin';
export type DegreeId = 'btech' | 'bca' | 'law' | 'multimedia' | (string & {});

export interface Specialization {
  id: string; // e.g. 'aiml', 'core-cse', 'ai-robotics', 'mech-core', 'bca-honours', 'ba-llb', 'bba-llb', 'llb-core', 'anim-vfx', 'game-design', 'ui-ux'
  name: string;
  shortName: string;
  description: string;
  badge?: string;
}

export interface Degree {
  id: DegreeId;
  name: string;
  shortName: string;
  category: string;
  description: string;
  totalSemesters: number;
  iconName: string;
  specializations: Specialization[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  degreeId: DegreeId;
  specializationId?: string;
  semester: number; // 1 - 8 (or 10)
  bcaSemester?: number; // legacy compatibility
  degreeTrack?: string;
  college?: string;
  targetCareer?: string;
  streakDays?: number;
  status?: 'active' | 'suspended';
  token?: string;
  createdAt: string;
}

export interface Semester {
  number: number; // 1 - 8
  title: string;
  description: string;
  subjectCount: number;
  badge: string;
  degreeId?: DegreeId;
  specializationId?: string;
  track?: 'common' | '3-year' | '4-year-honours';
}

export interface Subject {
  id: string;
  code: string; // e.g. CS301, BCA701, LAW201, MM401
  name: string;
  degreeId: DegreeId;
  specializationId?: string; // 'all' or specific specialization id
  semester: number; // 1 - 8
  track?: 'common' | '3-year' | '4-year-honours';
  description: string;
  credits: number;
  topics: string[];
  notesCount: number;
  pyqCount: number;
  iconName?: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  mastered?: boolean;
}

export interface Note {
  id: string;
  title: string;
  subjectId: string;
  subjectName: string;
  subjectCode?: string;
  provider?: string;
  degreeId?: DegreeId;
  specializationId?: string;
  semester: number;
  module?: string;
  topic: string;
  content: string;
  fileType: 'pdf' | 'text' | 'markdown';
  fileSize?: string;
  summary?: string;
  flashcards?: Flashcard[];
  likes: number;
  likedByMe?: boolean;
  downloadUrl?: string;
  authorName: string;
  isVerified?: boolean;
  createdAt: string;
}

export type PyqExamType = 'End-Sem' | 'Mid-Sem' | 'Supplementary' | 'Internal' | 'Practical';

export type PyqSourceType =
  | 'Faculty Uploaded'
  | 'Community Contributed · AI Screened'
  | 'Admin Reviewed';

export type PyqContributionStatus =
  | 'Pending Verification'
  | 'AI Verifying'
  | 'AI Verified'
  | 'Under Admin Review'
  | 'Published'
  | 'Rejected'
  | 'Verification Failed';

export interface PyqAiVerificationResult {
  isQuestionPaper: boolean;
  isScanned: boolean;
  extractedMetadata: {
    universityName: string | null;
    degree: string | null;
    semester: number | null;
    subjectName: string | null;
    subjectCode: string | null;
    examYear: number | null;
    examType: string | null;
    totalMarks: number | null;
    examDuration: string | null;
    questionCount: number | null;
    structureSummary: string;
  };
  metadataMatches: {
    subjectMatch: boolean;
    semesterMatch: boolean;
    degreeMatch: boolean;
    examYearMatch: boolean;
    examTypeMatch: boolean;
    mismatchDetails: string[];
  };
  readability: 'clear' | 'partial' | 'unreadable';
  completeness: 'complete' | 'partial' | 'incomplete';
  duplicateRisk: 'none' | 'low' | 'medium' | 'high';
  privacyRisk: {
    detected: boolean;
    findings: string[];
  };
  suspiciousSignals: string[];
  verificationDecision: 'approve_candidate' | 'manual_review' | 'reject';
  reasons: string[];
  requiresManualReview: boolean;
}

export interface PyqModerationEvent {
  action: string;
  actorRole: 'system' | 'student' | 'admin';
  actorLabel: string;
  reason?: string;
  timestamp: string;
}

export interface PyqContribution {
  id: string;
  contributorId: string;
  contributorName: string;
  shareAttributionConsent: boolean;
  universityName: string;
  degreeId: DegreeId;
  specializationId?: string;
  semester: number;
  subjectId: string;
  subjectName: string;
  subjectCode?: string;
  examYear: number;
  examType: PyqExamType;
  title: string;
  description?: string;
  permissionConfirmed: boolean;
  fileHash: string;
  originalFileName: string;
  fileSize: string;
  pageCount: number;
  status: PyqContributionStatus;
  aiFindings?: PyqAiVerificationResult | null;
  duplicateMatch?: {
    matchedId?: string;
    matchedTitle?: string;
    reason?: string;
  } | null;
  rejectionReason?: string;
  requestedCorrections?: string;
  retryable?: boolean;
  publishedPyqId?: string;
  submittedAt: string;
  verifiedAt?: string;
  publishedAt?: string;
  moderationHistory: PyqModerationEvent[];
}

export interface PyqReport {
  id: string;
  pyqId: string;
  pyqTitle: string;
  reporterId: string;
  reason: string;
  details?: string;
  status: 'Open' | 'Resolved' | 'Dismissed';
  resolutionNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface PyqPaper {
  id: string;
  title: string;
  universityName?: string;
  degreeId: DegreeId;
  specializationId?: string;
  semester: number;
  subjectId: string;
  subjectName: string;
  subjectCode?: string;
  examYear: number;
  examType: PyqExamType;
  sourceType?: PyqSourceType;
  contributorName?: string;
  description?: string;
  fileUrl: string;
  fileName: string;
  fileSize: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Quiz {
  id: string;
  title: string;
  subjectId: string;
  subjectName: string;
  subjectCode?: string;
  provider?: string;
  degreeId?: DegreeId;
  specializationId?: string;
  semester: number;
  topic: string;
  questions: QuizQuestion[];
  timeLimitMinutes: number;
  createdBy: string;
  createdAt: string;
}

export interface QuizResult {
  id: string;
  quizId: string;
  quizTitle: string;
  userId: string;
  attemptId?: string;
  score: number;
  totalQuestions: number;
  correctCount?: number;
  incorrectCount?: number;
  unansweredCount?: number;
  percentage: number;
  timeTakenSeconds: number;
  answers: { questionId: string; selectedOption: number; isCorrect: boolean }[];
  completedAt: string;
}

export interface TodoItem {
  id: string;
  userId: string;
  title: string;
  subject?: string;
  category?: 'Assignment' | 'Revision' | 'Lab' | 'Exam' | 'Study Plan' | 'General';
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  completedAt?: string;
  sourcePlanId?: string;
  sourcePlanTaskKey?: string;
}

export type TutorMode = 'academic' | 'practical' | 'industry';

export interface TutorCitation {
  title: string;
  url: string;
}

export interface CareerRoadmapMilestone {
  id: string;
  title: string;
  stage?: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  resources: string[];
  projectTask?: string;
  estimatedHours?: string;
  learningObjectives?: string[];
  completed?: boolean;
}

export interface CareerRoadmap {
  id: string;
  title: string;
  role: string;
  icon: string;
  summary: string;
  degreeId?: DegreeId;
  estimatedMonths: number;
  durationAssumptions?: string;
  salaryRange?: string;
  demandLevel?: 'High' | 'Very High' | 'Explosive';
  prerequisites?: string[];
  keySkills: string[];
  toolsAndTechnologies?: string[];
  practicalProjects?: { title: string; summary: string; deliverables: string[] }[];
  interviewPreparation?: string[];
  portfolioRecommendations?: string[];
  realWorldApplications?: string[];
  milestones: CareerRoadmapMilestone[];
}

export interface StudyPlanWeek {
  weekNumber: number;
  focusArea: string;
  dailyGoal: string;
  topicsToCover: string[];
  completed?: boolean;
}

export interface StudyPlan {
  id: string;
  userId: string;
  degreeId?: DegreeId;
  specializationId?: string;
  goal: string;
  semester: number;
  dailyHours: number;
  weeks: StudyPlanWeek[];
  completedTaskKeys?: string[];
  createdAt: string;
}

export interface Resource {
  id: string;
  title: string;
  category: 'PDF Note' | 'Book' | 'Lab Manual' | 'PYQ' | 'Video Tutorial' | 'Project Code' | 'Documentation';
  subjectId: string;
  subjectName: string;
  subjectCode?: string;
  provider?: string;
  degreeId?: DegreeId;
  specializationId?: string;
  semester: number; // 1 to 8
  link: string;
  description: string;
  fileSize?: string;
  uploadedBy?: string;
  channelName?: string;
  type?: 'youtube_playlist' | 'youtube_video' | 'reference_book' | 'documentation';
  language?: string;
  playlistUrl?: string;
  embedUrl?: string;
  tags?: string[];
  module?: string;
  topics?: string[];
  skillLevel?: 'Beginner' | 'Intermediate' | 'Advanced';
  relevanceReason?: string;
  isExternal?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  mode?: TutorMode;
  grounded?: boolean;
  groundingNote?: string;
  citations?: TutorCitation[];
  codeSnippet?: {
    language: string;
    code: string;
  };
}

// ==========================================
// CODING ARENA TYPES
// ==========================================
export type CodeLanguage = 'c' | 'cpp' | 'java' | 'python' | 'javascript';

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
  explanation?: string;
}

export type StarterCodeMap = Record<CodeLanguage, string>;

export interface Problem {
  id: string;
  title: string;
  slug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  degreeTrack: 'all' | 'btech' | 'bca';
  description: string;
  sampleInput: string;
  sampleOutput: string;
  constraints: string[];
  hints: string[];
  starterCode: StarterCodeMap;
  testCases: TestCase[];
  hiddenTestCount?: number;
  acceptanceRate?: string;
  tags?: string[];
}

export interface TestCaseRunResult {
  testCaseId: string;
  input: string;
  expectedOutput: string;
  actualOutput?: string;
  passed: boolean;
  executionTimeMs?: number;
  error?: string;
  isHidden?: boolean;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  executionTimeMs: number;
  memoryKb: number;
  status: 'Accepted' | 'Wrong Answer' | 'Time Limit Exceeded' | 'Runtime Error' | 'Compilation Error' | 'Internal Error' | 'Service Unavailable';
  totalTestCases?: number;
  passedTestCases?: number;
  testCaseResults?: TestCaseRunResult[];
  serviceUnavailable?: boolean;
  providerMessage?: string;
}

export interface CodeExecutionStatusResponse {
  available: boolean;
  provider: string;
  statusMessage: string;
  supportedLanguages: CodeLanguage[];
  maxSourceBytes: number;
  runTimeoutMs: number;
}

export interface CodingProgressSummary {
  solvedProblemIds: string[];
  attemptedProblemIds: string[];
  totalSubmissions: number;
  acceptedSubmissions: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
}

export type AiCodeHelpAction = 'debug' | 'complexity' | 'hint' | 'optimize';

export interface AiCodeHelpResponse {
  action: AiCodeHelpAction;
  analysis: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  hints?: string[];
  suggestedFixConcept?: string;
}

// ==========================================
// UNIVERSAL INTERNSHIP & CAREER HUB TYPES
// ==========================================
export type InternshipCategory = 'btech' | 'bca' | 'law' | 'multimedia' | 'all';
export type InternshipSourcePlatform = 'AICTE' | 'Internshala' | 'LinkedIn' | 'Lawctopus' | 'AngelList' | 'Direct Portal';

export interface InternshipOpportunity {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  degreeCategory: InternshipCategory;
  location: string;
  type: string;
  stipend: string;
  duration: string;
  deadline: string;
  applyUrl: string;
  sourcePlatform: InternshipSourcePlatform;
  workMode?: 'Remote' | 'Hybrid' | 'On-site';
  isPaid?: boolean;
  eligibility?: string;
  isSample?: boolean;
  tags: string[];
  description: string;
  requirements: string[];
  perks: string[];
  isFeatured?: boolean;
}

export type ApplicationStatus =
  | 'Saved'
  | 'Applied'
  | 'Interview'
  | 'Selected'
  | 'Rejected'
  | 'Interviewing'
  | 'Accepted';

export interface ApplicationRound {
  name: string;
  date?: string;
  completed: boolean;
  feedback?: string;
}

export interface UserApplication {
  id: string;
  userId: string;
  internshipId?: string;
  jobTitle: string;
  company: string;
  degreeCategory: InternshipCategory;
  appliedDate: string;
  status: ApplicationStatus;
  stipend?: string;
  location?: string;
  notes?: string;
  rounds?: ApplicationRound[];
  interviewDate?: string;
  resumeLink?: string;
  coverLetterSnippet?: string;
}

export interface CoverLetterRequest {
  degreeName: string;
  specialization?: string;
  targetCompany: string;
  targetRole: string;
  studentSkills: string[];
  experienceOrProjects: string;
  tone: 'confident' | 'enthusiastic' | 'formal-legal' | 'creative';
}

export interface CoverLetterResponse {
  coldEmailSubject: string;
  coldEmailBody: string;
  coverLetter: string;
  keyHighlights: string[];
}

// ==========================================
// AI-POWERED INTERNSHIP GUIDANCE & ROADMAP TYPES
// ==========================================

export interface CareerGuidanceRequest {
  degreeId: string;
  degreeName: string;
  specialization?: string;
  semester: number;
  currentSkills: string[];
  targetRole: string;
}

export interface SkillGapItem {
  skill: string;
  whyImportant: string;
  learningPriority: 'Critical' | 'High' | 'Medium';
  estimatedTimeToAcquire: string;
}

export interface OutreachBlueprintItem {
  channel: string;
  headline: string;
  steps: string[];
  proTip: string;
}

export interface ProjectBlueprintItem {
  title: string;
  overview: string;
  techStackOrTools: string[];
  problemStatement: string;
  keyFeatures: string[];
  resumeBulletTemplate: string;
}

export interface CareerGuidanceReport {
  id?: string;
  targetRole: string;
  degreeName: string;
  semester: number;
  specialization?: string;
  generatedAt?: string;
  careerValueProposition: {
    summary: string;
    stageAdvantage: string;
    placementImpact: string;
    portfolioMultiplier: string;
  };
  skillGapBreakdown: {
    verifiedStudentSkills: string[];
    industryExpectationsForSemester: string[];
    criticalMissingSkills: SkillGapItem[];
    niceToHaveSkills: string[];
  };
  actionableApplicationStrategy: {
    profileOptimization: string[];
    outreachBlueprint: OutreachBlueprintItem[];
    weeklyActionPlan: {
      phase: string;
      timeline: string;
      actions: string[];
    }[];
  };
  highImpactProjectIdeas: ProjectBlueprintItem[];
}

export interface SubjectCompetencyMapping {
  subjectCode: string;
  subjectName: string;
  academicConcept: string;
  industryCompetency: string;
  practicalApplication: string;
  interviewRelevance: string;
  portfolioAssetSuggestion: string;
}

export interface SemesterRoadmapMilestone {
  stage: number;
  title: string;
  duration: string;
  summary: string;
  deliverables: string[];
  recommendedTools: string[];
  checklist: {
    id: string;
    task: string;
  }[];
}

export interface AcademicInternshipRoadmap {
  degreeId: string;
  degreeName: string;
  specialization: string;
  semester: number;
  semesterFocus: string;
  subjectMappings: SubjectCompetencyMapping[];
  milestones: SemesterRoadmapMilestone[];
  readinessChecklist: string[];
}

export interface CodeSubmission {
  id: string;
  userId: string;
  problemId: string;
  problemTitle: string;
  language: CodeLanguage;
  sourceCode: string;
  status: ExecutionResult['status'];
  passedTestCases: number;
  totalTestCases: number;
  executionTimeMs: number;
  memoryKb: number;
  createdAt: string;
}

export interface AdminAuditLog {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  entityType:
    | 'auth'
    | 'degree'
    | 'specialization'
    | 'semester'
    | 'subject'
    | 'note'
    | 'pyq'
    | 'resource'
    | 'problem'
    | 'internship'
    | 'roadmap'
    | 'student';
  entityId: string;
  targetLabel: string;
  details?: string;
  createdAt: string;
}

export interface AiUsageSummary {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  rateLimitedRequests: number;
  cachedHits: number;
  avgLatencyMs: number;
  byFeature: {
    feature: string;
    total: number;
    success: number;
    failed: number;
    rateLimited: number;
    avgLatencyMs: number;
  }[];
  recentEvents: {
    id: string;
    feature: string;
    status: 'success' | 'error' | 'rate_limited';
    statusCode: number;
    latencyMs: number;
    cached: boolean;
    errorCode?: string;
    createdAt: string;
  }[];
}

export interface FocusSessionRecord {
  id: string;
  userId: string;
  sessionKey: string;
  mode: 'focus' | 'shortBreak' | 'longBreak';
  durationMinutes: number;
  subject?: string;
  completedAt: string;
}

export interface PomodoroStatsResponse {
  todayFocusMinutes: number;
  weeklyFocusMinutes: number;
  totalFocusMinutes: number;
  todaySessions: number;
  weeklySessions: number;
  totalSessions: number;
  recentSessions: FocusSessionRecord[];
}

export interface DailyActivityPoint {
  date: string;
  label: string;
  focusMinutes: number;
  focusSessions: number;
  tasksCompleted: number;
  quizzesCompleted: number;
  codingSubmissions: number;
  totalActions: number;
}

export interface StudentProgressOverview {
  todos: {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
  };
  focus: {
    todayMinutes: number;
    weeklyMinutes: number;
    totalMinutes: number;
    completedSessions: number;
  };
  quizzes: {
    attempts: number;
    avgPercentage: number;
    bestPercentage: number;
  };
  coding: {
    solved: number;
    totalProblems: number;
    totalSubmissions: number;
    acceptedSubmissions: number;
  };
  roadmaps: {
    trackedCount: number;
    completedMilestones: number;
  };
  studyPlans: {
    totalPlans: number;
    completedTasks: number;
    totalTasks: number;
    completionPercent: number;
  };
  streak: {
    currentStreak: number;
    longestStreak: number;
    activeToday: boolean;
    totalActiveDays: number;
    lastActiveDate: string | null;
  };
  weeklyActivity: DailyActivityPoint[];
}

// ==========================================
// STUDENT HELP, SUPPORT, FEEDBACK & NOTIFICATIONS
// ==========================================

export type SupportTicketCategory =
  | 'Technical issue'
  | 'Login or account issue'
  | 'Academic content issue'
  | 'AI-related issue'
  | 'PDF or PYQ issue'
  | 'Feature request'
  | 'General support';

export type SupportTicketStatus =
  | 'Open'
  | 'In Progress'
  | 'Awaiting Student Response'
  | 'Resolved'
  | 'Closed';

export type SupportTicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface SupportAttachmentMeta {
  fileKey: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  userId: string;
  userName: string;
  userEmail?: string;
  degreeId?: string;
  semester?: number;
  subject: string;
  category: SupportTicketCategory;
  relatedModule: string;
  description: string;
  status: SupportTicketStatus;
  priority: SupportTicketPriority;
  attachment?: SupportAttachmentMeta;
  messageCount: number;
  lastMessageAt: string;
  lastReplyByRole?: 'student' | 'admin';
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupportMessage {
  id: string;
  ticketId: string;
  senderId: string;
  senderName: string;
  senderRole: 'student' | 'admin';
  message: string;
  attachment?: SupportAttachmentMeta;
  createdAt: string;
}

export type FeedbackType = 'overall_review' | 'module_feedback' | 'feature_request';

export interface StudentFeedback {
  id: string;
  userId: string;
  userName: string;
  degreeId?: string;
  semester?: number;
  feedbackType: FeedbackType;
  rating?: number;
  title?: string;
  relatedModule: string;
  comment: string;
  allowPublicShowcase: boolean;
  attachment?: SupportAttachmentMeta;
  adminStatus?: 'New' | 'Reviewed' | 'Planned' | 'Completed';
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type StudentNotificationType =
  | 'ticket_reply'
  | 'ticket_status'
  | 'ticket_resolved'
  | 'ticket_followup';

export interface StudentNotification {
  id: string;
  userId: string;
  type: StudentNotificationType;
  title: string;
  message: string;
  ticketId?: string;
  ticketNumber?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}


