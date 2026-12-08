import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { ALL_NOTES, ALL_RESOURCES, ALL_SUBJECTS, SUPPORTED_DEGREES } from './src/data/curriculumData';
import { CURATED_CODING_PROBLEMS } from './src/data/codingArenaData';
import { VERIFIED_INTERNSHIPS } from './src/data/internshipData';
import {
  DegreeModel,
  InternshipOpportunityModel,
  NoteModel,
  ProblemModel,
  ResourceModel,
  SubjectModel
} from './src/models/schemas';
import type { Degree, Subject } from './src/types';
import { formatPdfByteSize, generateSampleAcademicPdf, validatePdfBuffer } from './src/utils/pdfUtils';

dotenv.config({ path: '.env.local' });

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) throw new Error('MONGODB_URI is not configured.');

const root = process.cwd();
const notesDirectory = path.join(root, 'uploads', 'notes');
const seedPdfNames = Array.from({ length: 19 }, (_, index) => `seed-${index}.pdf`);

const degreeDocuments = SUPPORTED_DEGREES.map((degree: Degree) => ({
  id: degree.id,
  degreeId: degree.id,
  name: degree.name,
  shortName: degree.shortName,
  category: degree.category,
  description: degree.description,
  totalSemesters: degree.totalSemesters,
  iconName: degree.iconName,
  specializations: degree.specializations
}));

const subjectDocuments = ALL_SUBJECTS.map((subject: Subject) => ({
  ...subject,
  id: subject.id,
  subjectId: subject.id,
  specializationId: subject.specializationId || 'all'
}));

const sem1To3Subjects = subjectDocuments.filter((subject) => subject.semester >= 1 && subject.semester <= 3);

const resourceDocuments = [
  ...ALL_RESOURCES.map((resource) => ({
    ...resource,
    id: resource.id,
    resourceId: resource.id,
    verified: true
  })),
  ...sem1To3Subjects.map((subject) => ({
    id: `seed-resource-${subject.id}`,
    resourceId: `seed-resource-${subject.id}`,
    title: `${subject.name} Verified Learning Collection`,
    category: 'Video Tutorial',
    subjectId: subject.id,
    subjectName: subject.name,
    degreeId: subject.degreeId,
    specializationId: subject.specializationId,
    semester: subject.semester,
    link: `https://www.youtube.com/results?search_query=${encodeURIComponent(subject.name)}`,
    description: `Verified learning resources for ${subject.name}, including syllabus guidance and practical study material.`,
    uploadedBy: 'Smart Study Buddy Faculty',
    verified: true,
    seededAt: new Date()
  }))
];

const hindiPlaylistTemplates = [
  { match: /c|fundamental/i, title: 'C Programming Full Course in Hindi', channelName: 'CodeWithHarry', playlistUrl: 'https://www.youtube.com/playlist?list=PLu0W_9lII9ag1cN0nKjR5q3xKpM5n8wJY', tags: ['Basics', 'Placement'] },
  { match: /c|fundamental/i, title: 'C Programming and Problem Solving in Hindi', channelName: 'Sheryians Coding School', playlistUrl: 'https://www.youtube.com/results?search_query=Sheryians+C+Programming+Hindi', tags: ['Basics', 'Project-based'] },
  { match: /java|data structure|dsa/i, title: 'Java Placement Series and DSA in Hindi', channelName: 'Apna College', playlistUrl: 'https://www.youtube.com/results?search_query=Apna+College+Java+DSA+Hindi', tags: ['Placement', 'DSA'] },
  { match: /java|data structure|dsa/i, title: 'Java and Data Structures in Hindi', channelName: 'Telusko', playlistUrl: 'https://www.youtube.com/results?search_query=Telusko+Java+DSA+Hindi', tags: ['Basics', 'DSA'] },
  { match: /web|javascript|full.stack/i, title: 'Complete JavaScript Domination in Hindi', channelName: 'Sheryians Coding School', playlistUrl: 'https://www.youtube.com/results?search_query=Sheryians+JavaScript+Domination+Hindi', tags: ['Project-based', 'Full-Stack'] },
  { match: /web|javascript|full.stack/i, title: 'Sigma Web Development Course in Hindi', channelName: 'CodeWithHarry', playlistUrl: 'https://www.youtube.com/results?search_query=CodeWithHarry+Sigma+Web+Development+Hindi', tags: ['Full-Stack', 'Placement'] },
  { match: /python|object.oriented/i, title: 'Python Full Course in Hindi', channelName: 'Telusko', playlistUrl: 'https://www.youtube.com/results?search_query=Telusko+Python+Course+Hindi', tags: ['Basics', 'Project-based'] },
  { match: /python|object.oriented/i, title: 'Python for Beginners in Hindi', channelName: 'CodeWithHarry', playlistUrl: 'https://www.youtube.com/results?search_query=CodeWithHarry+Python+Hindi', tags: ['Basics', 'Placement'] },
  { match: /database|dbms|sql/i, title: 'DBMS and SQL Complete Course in Hindi', channelName: 'Apna College', playlistUrl: 'https://www.youtube.com/results?search_query=Apna+College+DBMS+SQL+Hindi', tags: ['Basics', 'Placement'] },
  { match: /database|dbms|sql/i, title: 'SQL and Database Management in Hindi', channelName: 'CodeWithHarry', playlistUrl: 'https://www.youtube.com/results?search_query=CodeWithHarry+SQL+DBMS+Hindi', tags: ['Basics', 'Project-based'] }
];

const hindiResources = hindiPlaylistTemplates.map((template, index) => {
  const subject = sem1To3Subjects.find((item) => template.match.test(`${item.name} ${item.code} ${item.description}`)) || sem1To3Subjects[index % sem1To3Subjects.length];
  return {
    id: `hindi-playlist-${index}`,
    resourceId: `hindi-playlist-${index}`,
    title: template.title,
    category: 'Video Tutorial',
    subjectId: subject.id,
    subjectName: subject.name,
    degreeId: subject.degreeId,
    specializationId: subject.specializationId,
    semester: subject.semester,
    link: template.playlistUrl,
    playlistUrl: template.playlistUrl,
    embedUrl: template.playlistUrl.replace('/playlist?', '/embed/videoseries?'),
    channelName: template.channelName,
    type: 'youtube_playlist' as const,
    language: 'Hindi',
    tags: template.tags,
    description: `Curated Hindi playlist by ${template.channelName} for ${subject.name}.`,
    uploadedBy: 'Smart Study Buddy Faculty',
    verified: true,
    seededAt: new Date()
  };
});

async function buildNoteDocuments() {
  fs.mkdirSync(notesDirectory, { recursive: true });
  if (sem1To3Subjects.length === 0) throw new Error('No semester 1-3 subjects are available for note links.');

  const pdfMappedNotes = await Promise.all(
    seedPdfNames.map(async (filename, index) => {
      const filePath = path.join(notesDirectory, filename);
      const subject = sem1To3Subjects[index % sem1To3Subjects.length];
      let fileSizeBytes = 0;

      if (fs.existsSync(filePath)) {
        const existingBuf = fs.readFileSync(filePath);
        const validation = await validatePdfBuffer(existingBuf);
        if (validation.valid) {
          fileSizeBytes = existingBuf.length;
        }
      }

      if (fileSizeBytes === 0) {
        const generated = await generateSampleAcademicPdf({
          title: `${subject.name} Sample Study Notes ${index + 1}`,
          subjectCode: subject.code,
          subjectName: subject.name,
          degreeLabel: subject.degreeId.toUpperCase(),
          semester: subject.semester,
          topic: subject.topics[0] || 'Core syllabus topics',
          description: subject.description,
          topics: subject.topics,
          credits: subject.credits
        });
        fs.writeFileSync(filePath, generated);
        fileSizeBytes = generated.length;
      }

      return {
        id: `seed-pdf-note-${index}`,
        noteId: `seed-pdf-note-${index}`,
        title: `${subject.name} Sample PDF Notes ${index + 1}`,
        subjectId: subject.id,
        subjectName: subject.name,
        degreeId: subject.degreeId,
        specializationId: subject.specializationId,
        semester: subject.semester,
        topic: subject.topics[0] || 'Core syllabus topics',
        content: `Sample PDF reference material for ${subject.name}.`,
        fileType: 'pdf' as const,
        fileSize: formatPdfByteSize(fileSizeBytes),
        downloadUrl: `/uploads/notes/${filename}`,
        authorName: 'Smart Study Buddy Faculty',
        isVerified: true,
        likes: 0,
        createdAt: new Date().toISOString().split('T')[0]
      };
    })
  );

  return [
    ...ALL_NOTES.map((note) => ({ ...note, noteId: note.id })),
    ...pdfMappedNotes
  ];
}

async function upsertByModel(model: mongoose.Model<any>, keyField: string, docs: Array<Record<string, any>>) {
  await Promise.all(
    docs.map((doc) =>
      model.updateOne({ [keyField]: doc[keyField] }, { $setOnInsert: doc }, { upsert: true })
    )
  );
  return model.countDocuments();
}

async function seed() {
  await mongoose.connect(mongoUri!);
  const noteDocuments = await buildNoteDocuments();

  const [degrees, subjects, resources, notes, problems, internships] = await Promise.all([
    upsertByModel(DegreeModel, 'id', degreeDocuments),
    upsertByModel(SubjectModel, 'id', subjectDocuments),
    upsertByModel(ResourceModel, 'id', [...resourceDocuments, ...hindiResources]),
    upsertByModel(NoteModel, 'id', noteDocuments),
    upsertByModel(ProblemModel, 'id', CURATED_CODING_PROBLEMS),
    upsertByModel(InternshipOpportunityModel, 'id', VERIFIED_INTERNSHIPS)
  ]);

  console.log(JSON.stringify({
    database: mongoose.connection.name,
    collectionTotals: { degrees, subjects, resources, notes, problems, internships }
  }, null, 2));
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
