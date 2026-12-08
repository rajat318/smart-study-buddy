import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { ALL_SUBJECTS, SUPPORTED_DEGREES } from './src/data/curriculumData';
import type { Degree, Subject } from './src/types';

dotenv.config({ path: '.env.local' });

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) throw new Error('MONGODB_URI is not configured.');

const root = process.cwd();
const notesDirectory = path.join(root, 'uploads', 'notes');
const seedPdfNames = Array.from({ length: 19 }, (_, index) => `seed-${index}.pdf`);

const degreeDocuments = SUPPORTED_DEGREES.map((degree: Degree) => ({
  degreeId: degree.id,
  name: degree.name,
  shortName: degree.shortName,
  category: degree.category,
  description: degree.description,
  totalSemesters: degree.totalSemesters,
  specializations: degree.specializations,
  seededAt: new Date()
}));

const subjectDocuments = ALL_SUBJECTS
  .filter((subject: Subject) => subject.semester >= 1 && subject.semester <= 3)
  .map((subject: Subject) => ({
    subjectId: subject.id,
    code: subject.code,
    name: subject.name,
    degreeId: subject.degreeId,
    specializationId: subject.specializationId || 'all',
    semester: subject.semester,
    description: subject.description,
    credits: subject.credits,
    topics: subject.topics,
    notesCount: subject.notesCount,
    pyqCount: subject.pyqCount,
    seededAt: new Date()
  }));

const resourceDocuments = subjectDocuments.map((subject) => ({
  resourceId: `seed-resource-${subject.subjectId}`,
  title: `${subject.name} Verified Learning Collection`,
  category: 'Video Tutorial',
  subjectId: subject.subjectId,
  subjectName: subject.name,
  degreeId: subject.degreeId,
  specializationId: subject.specializationId,
  semester: subject.semester,
  link: `https://www.youtube.com/results?search_query=${encodeURIComponent(subject.name)}`,
  description: `Verified learning resources for ${subject.name}, including syllabus guidance and practical study material.`,
  uploadedBy: 'Smart Study Buddy Faculty',
  verified: true,
  seededAt: new Date()
}));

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
  const subject = subjectDocuments.find((item) => template.match.test(`${item.name} ${item.code} ${item.description}`)) || subjectDocuments[index % subjectDocuments.length];
  return {
    resourceId: `hindi-playlist-${index}`,
    title: template.title,
    category: 'Video Tutorial',
    subjectId: subject.subjectId,
    subjectName: subject.name,
    degreeId: subject.degreeId,
    specializationId: subject.specializationId,
    semester: subject.semester,
    link: template.playlistUrl,
    playlistUrl: template.playlistUrl,
    embedUrl: template.playlistUrl.replace('/playlist?', '/embed/videoseries?'),
    channelName: template.channelName,
    type: 'youtube_playlist',
    language: 'Hindi',
    tags: template.tags,
    description: `Curated Hindi playlist by ${template.channelName} for ${subject.name}.`,
    uploadedBy: 'Smart Study Buddy Faculty',
    verified: true,
    seededAt: new Date()
  };
});

function buildNoteDocuments() {
  if (!fs.existsSync(notesDirectory)) throw new Error(`Missing notes directory: ${notesDirectory}`);
  if (subjectDocuments.length === 0) throw new Error('No semester 1-3 subjects are available for note links.');

  return seedPdfNames.map((filename, index) => {
    const filePath = path.join(notesDirectory, filename);
    if (!fs.existsSync(filePath)) throw new Error(`Missing required PDF: ${path.join('uploads', 'notes', filename)}`);
    const subject = subjectDocuments[index % subjectDocuments.length];
    const stats = fs.statSync(filePath);
    return {
      noteId: `seed-pdf-note-${index}`,
      title: `${subject.name} Mock PDF Notes ${index + 1}`,
      subjectId: subject.subjectId,
      subjectName: subject.name,
      degreeId: subject.degreeId,
      specializationId: subject.specializationId,
      semester: subject.semester,
      topic: subject.topics[0] || 'Core syllabus topics',
      fileType: 'pdf',
      fileUrl: `/uploads/notes/${filename}`,
      relativePath: `uploads/notes/${filename}`,
      fileSize: `${(stats.size / 1024).toFixed(1)} KB`,
      uploadedBy: 'Smart Study Buddy Faculty',
      verified: true,
      uploadedAt: new Date(),
      seededAt: new Date()
    };
  });
}

async function upsertCollection(collectionName: string, idField: string, documents: Array<Record<string, unknown>>) {
  const collection = mongoose.connection.db!.collection(collectionName);
  await Promise.all(documents.map((document) => collection.replaceOne(
    { [idField]: document[idField] },
    document,
    { upsert: true }
  )));
  return collection.countDocuments();
}

async function seed() {
  await mongoose.connect(mongoUri);
  const noteDocuments = buildNoteDocuments();
  const [degrees, subjects, resources, notes] = await Promise.all([
    upsertCollection('degrees', 'degreeId', degreeDocuments),
    upsertCollection('subjects', 'subjectId', subjectDocuments),
    upsertCollection('resources', 'resourceId', [...resourceDocuments, ...hindiResources]),
    upsertCollection('notes', 'noteId', noteDocuments)
  ]);

  console.log(JSON.stringify({
    database: mongoose.connection.name,
    seeded: {
      degrees: degreeDocuments.length,
      subjects: subjectDocuments.length,
      resources: resourceDocuments.length,
      notes: noteDocuments.length,
      pdfFiles: seedPdfNames.length
    },
    collectionTotals: { degrees, subjects, resources, notes }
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
