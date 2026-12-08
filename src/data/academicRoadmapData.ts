import { AcademicInternshipRoadmap, SubjectCompetencyMapping } from '../types';
import { ALL_SUBJECTS } from './curriculumData';

/**
 * Academic syllabus mapping to industry internship competencies
 */
export const getAcademicRoadmapForContext = (
  degreeId: string,
  specialization: string,
  semester: number
): AcademicInternshipRoadmap => {
  const normDegree = (degreeId || 'btech').toLowerCase();
  const sem = Math.min(Math.max(1, Number(semester) || 1), 8);

  // Filter relevant subjects from catalog
  const semSubjects = ALL_SUBJECTS.filter((s) => {
    if (s.degreeId && s.degreeId !== normDegree) return false;
    if (s.semester !== sem) return false;
    if (s.specializationId && s.specializationId !== 'all' && specialization && specialization !== 'all') {
      return s.specializationId.toLowerCase().includes(specialization.toLowerCase()) ||
             specialization.toLowerCase().includes(s.specializationId.toLowerCase());
    }
    return true;
  });

  // Map subjects to competencies
  const subjectMappings: SubjectCompetencyMapping[] = semSubjects.map((sub) => {
    const subNameLower = sub.name.toLowerCase();
    const code = sub.code;

    if (subNameLower.includes('algorithm') || subNameLower.includes('data structure') || subNameLower.includes('daa')) {
      return {
        subjectCode: code,
        subjectName: sub.name,
        academicConcept: 'Asymptotic Analysis, Dynamic Programming, Greedy Paradigms, Graph Traversal',
        industryCompetency: 'Algorithmic Problem Solving & Technical Screening Mastery',
        practicalApplication: 'Writing space/time optimal business logic, designing search indices, tackling LeetCode/HackerRank coding rounds.',
        interviewRelevance: 'Primary filter in 90% of Tech SDE & Quant Internship live coding interviews.',
        portfolioAssetSuggestion: 'A visualized Pathfinding & Graph Routing simulator or benchmark suite on GitHub.'
      };
    } else if (subNameLower.includes('artificial intelligence') || subNameLower.includes('search') || subNameLower.includes('machine learning') || subNameLower.includes('neural')) {
      return {
        subjectCode: code,
        subjectName: sub.name,
        academicConcept: 'Heuristic Search (A*, IDA*), Adversarial Minimax, Knowledge Representation, Agent Decision Models',
        industryCompetency: 'Applied AI & Autonomous Agent Architecture',
        practicalApplication: 'Building autonomous workflow agents, custom retrieval scoring, game AI state engines, and heuristic planners.',
        interviewRelevance: 'Core topic for Applied AI Interns, ML Engineers, and Data Science internship technical discussions.',
        portfolioAssetSuggestion: 'An automated Game-Playing AI agent or Constraint-Satisfaction scheduling engine with interactive UI.'
      };
    } else if (subNameLower.includes('database') || subNameLower.includes('dbms') || subNameLower.includes('sql')) {
      return {
        subjectCode: code,
        subjectName: sub.name,
        academicConcept: 'Relational Schema Normalization, ACID Transactions, B-Tree Indexing, Query Execution Plans',
        industryCompetency: 'Production Data Modeling & High-Performance Persistence',
        practicalApplication: 'Designing resilient transactional database layers, writing analytical SQL joins, and tuning slow ORM queries.',
        interviewRelevance: 'Heavily quizzed in backend engineering & database admin internship rounds.',
        portfolioAssetSuggestion: 'An e-commerce backend with ACID compliance, custom indexing benchmarks, and query profiling.'
      };
    } else if (subNameLower.includes('operating system') || subNameLower.includes('linux') || subNameLower.includes('architecture')) {
      return {
        subjectCode: code,
        subjectName: sub.name,
        academicConcept: 'Process Scheduling, Mutex/Semaphores, Memory Virtualization, IPC Pipelines',
        industryCompetency: 'Systems-Level Thinking & Concurrent Engineering',
        practicalApplication: 'Debugging race conditions, optimizing thread pools, managing containerized Linux daemon processes.',
        interviewRelevance: 'Standard question bank for Core Software, Cloud, and Embedded Systems internships.',
        portfolioAssetSuggestion: 'A custom multithreaded web server or IPC messaging queue built in C++/Go.'
      };
    } else if (subNameLower.includes('contract') || subNameLower.includes('jurisprudence') || subNameLower.includes('constitutional') || subNameLower.includes('corporate')) {
      return {
        subjectCode: code,
        subjectName: sub.name,
        academicConcept: 'Statutory Interpretation, Contractual Indemnity & Breach, Precedent Case Synthesis',
        industryCompetency: 'Legal Drafting, Due Diligence & Statutory Advisory',
        practicalApplication: 'Reviewing SaaS vendor contracts, drafting non-disclosure agreements, drafting court memos and case briefs.',
        interviewRelevance: 'Essential for Tier-1 Law Firm, In-House Counsel, and Judicial Clerkship interviews.',
        portfolioAssetSuggestion: 'A comprehensive Moot Court memorial or published Legal Commentary on contemporary statutory changes.'
      };
    } else if (subNameLower.includes('full stack') || subNameLower.includes('react') || subNameLower.includes('web')) {
      return {
        subjectCode: code,
        subjectName: sub.name,
        academicConcept: 'React Components, Hooks (useState/useEffect), Virtual DOM, SPA Routing, Global State & REST API integration',
        industryCompetency: 'Modern Full Stack Frontend Architecture & Single Page Application (SPA) Engineering',
        practicalApplication: 'Building reactive user interfaces, consuming RESTful/GraphQL APIs, managing asynchronous state, and building production SPAs.',
        interviewRelevance: 'Primary filter for Frontend, Full-Stack, and UI/UX Software Engineering internships and coding assessments.',
        portfolioAssetSuggestion: 'A full-stack React dashboard with authentication, dynamic routing, REST API integration, and clean Tailwind UI.'
      };
    } else if (subNameLower.includes('software development') || subNameLower.includes('software engineering') || subNameLower.includes('sdlc')) {
      return {
        subjectCode: code,
        subjectName: sub.name,
        academicConcept: 'SDLC Methodologies (Agile/Scrum), UML Modeling, System Architecture, GoF Design Patterns, QA & CI/CD',
        industryCompetency: 'Enterprise Software Architecture, Agile Delivery & Quality Assurance',
        practicalApplication: 'Drafting professional SRS documents, architecting maintainable modular systems with design patterns, writing automated tests, and managing Git/CI/CD pipelines.',
        interviewRelevance: 'Essential for Software Engineering Intern, QA Automation, and Product Engineering interviews.',
        portfolioAssetSuggestion: 'A well-documented project with detailed SRS, UML diagrams, unit tests, and GitHub Actions CI/CD pipeline.'
      };
    } else if (subNameLower.includes('aptitude') || subNameLower.includes('reasoning') || subNameLower.includes('soft skills')) {
      return {
        subjectCode: code,
        subjectName: sub.name,
        academicConcept: 'Quantitative Problem Solving, Speed Math, Logical Deduction, Data Interpretation, Verbal Ability & Interview Prep',
        industryCompetency: 'Aptitude Test Mastery, Analytical Speed & Corporate Communication Readiness',
        practicalApplication: 'Clearing Tier-1/Tier-2 company placement aptitude rounds, solving business case studies, and communicating confidently in interviews.',
        interviewRelevance: 'The mandatory Round-1 screening filter in 95%+ of campus recruitment drives and internship placement tests.',
        portfolioAssetSuggestion: 'A polished ATS-formatted resume, verified LinkedIn profile, and active mock interview score logs.'
      };
    } else if (subNameLower.includes('animation') || subNameLower.includes('3d') || subNameLower.includes('vfx') || subNameLower.includes('motion')) {
      return {
        subjectCode: code,
        subjectName: sub.name,
        academicConcept: 'Mesh Topology, Quad Modeling, UV Unwrapping, PBR Shading & Keyframe Rigging',
        industryCompetency: 'Production-Ready Asset Pipeline & Visual Storytelling',
        practicalApplication: 'Exporting optimized game engine models (FBX/glTF), rigging characters for animators, configuring real-time lights.',
        interviewRelevance: 'Crucial for 3D Game Artist, Motion Designer, and VFX Studio internships (ArtStation/Showreel review).',
        portfolioAssetSuggestion: 'A 45-second high-polish 3D Showreel showcasing topology wireframes, texturing breakdown, and lighting passes.'
      };
    } else {
      return {
        subjectCode: code,
        subjectName: sub.name,
        academicConcept: sub.topics.slice(0, 3).join(', '),
        industryCompetency: `Applied Professional Domain Execution in ${sub.name}`,
        practicalApplication: `Translating theoretical ${sub.name} curriculum tenets into production deliverables and case evaluations.`,
        interviewRelevance: 'Foundational domain knowledge tested during university campus placement and internship screening.',
        portfolioAssetSuggestion: `A verified technical case study or open-source module demonstrating applied ${sub.name} principles.`
      };
    }
  });

  // Degree details
  const degreeTitles: Record<string, string> = {
    btech: 'Bachelor of Technology (B.Tech)',
    bca: 'Bachelor of Computer Applications (BCA)',
    law: 'Integrated Law (BA LLB / BBA LLB)',
    multimedia: 'B.Sc Multimedia & Animation'
  };

  const degreeName = degreeTitles[normDegree] || 'Undergraduate Degree';

  return {
    degreeId: normDegree,
    degreeName,
    specialization: specialization || 'Core Track',
    semester: sem,
    semesterFocus: `Semester ${sem}: Translating Core Theory (${semSubjects.map(s => s.code).join(', ')}) into Tangible Proof-of-Work`,
    subjectMappings: subjectMappings.length > 0 ? subjectMappings : [
      {
        subjectCode: 'CORE-01',
        subjectName: 'Core Semester Foundations',
        academicConcept: 'Foundational Principles & Methodologies',
        industryCompetency: 'Domain Problem Solving & Architectural Awareness',
        practicalApplication: 'Applying semester theories to solve real-world industry case studies.',
        interviewRelevance: 'Directly evaluated in technical & subject viva interview stages.',
        portfolioAssetSuggestion: 'An end-to-end portfolio case study documenting problem breakdown and solution metrics.'
      }
    ],
    milestones: [
      {
        stage: 1,
        title: 'Milestone 1: Subject Mastery & Capstone Portfolio Project',
        duration: 'Months 1 – 2 (Academic Weeks 1–8)',
        summary: 'Extract maximum practical value from your active semester subjects by building 1–2 production-grade artifacts instead of rote-memorizing textbook theory.',
        deliverables: [
          'Translate top 2 semester subjects into an open-source GitHub repository, verified case study, or ArtStation showreel.',
          'Complete 30–40 domain-specific problem sets (LeetCode/Moot Memorials/Design Challenges).',
          'Write a detailed README or technical blog explaining architectural trade-offs, benchmarks, and learnings.'
        ],
        recommendedTools: ['GitHub', 'Notion', 'VS Code / Figma / Overleaf', 'Excalidraw'],
        checklist: [
          { id: 'm1-1', task: 'Identify 2 course topics with direct industry mapping' },
          { id: 'm1-2', task: 'Architect a standalone project solving a realistic industry problem' },
          { id: 'm1-3', task: 'Implement robust test coverage / documentation / interactive demo' },
          { id: 'm1-4', task: 'Publish codebase or case study with public live URL' }
        ]
      },
      {
        stage: 2,
        title: 'Milestone 2: High-Impact Resume & Digital Proof-of-Work Optimization',
        duration: 'Month 3 (Academic Weeks 9–12)',
        summary: 'Package your academic achievements, semester projects, and skill proficiencies into an ATS-optimized resume and compelling LinkedIn profile.',
        deliverables: [
          '1-Page ATS-compliant resume utilizing the Google XYZ formula ("Accomplished [X], as measured by [Y], by doing [Z]").',
          'LinkedIn profile headline optimized with role keywords (e.g., "B.Tech Sem 3 | Built High-Perf Search Engine | Aspiring AI Intern").',
          'Featured project cards pinned to GitHub profile and LinkedIn media attachments.'
        ],
        recommendedTools: ['Overleaf (LaTeX)', 'Reactive Resume', 'LinkedIn', 'Grammarly'],
        checklist: [
          { id: 'm2-1', task: 'Quantify metrics across all portfolio bullet points' },
          { id: 'm2-2', task: 'Align technical skill list with semester competencies' },
          { id: 'm2-3', task: 'Run resume through ATS keyword scanners' },
          { id: 'm2-4', task: 'Get peer review from seniors or faculty mentors' }
        ]
      },
      {
        stage: 3,
        title: 'Milestone 3: Targeted Outreach, Cold-Emailing & Interview Prep',
        duration: 'Month 4 (Academic Weeks 13–16)',
        summary: 'Initiate targeted outreach to alumni, startup founders, team leads, and law firms with hyper-tailored proof-of-work pitches.',
        deliverables: [
          'Curated list of 30–40 target organizations matching your semester skill tier.',
          'Customized cold-email templates referencing specific company engineering blogs or case filings.',
          'Weekly cadence of 5–8 thoughtful outreach messages and mock interview practice.'
        ],
        recommendedTools: ['Apollo.io / Hunter.io', 'LinkedIn Sales Nav / Search', 'Gmail / Mailbrew', 'Pramp / PeerMocks'],
        checklist: [
          { id: 'm3-1', task: 'Build target list of startups and growth-stage companies' },
          { id: 'm3-2', task: 'Draft personalized cold email pitches featuring project links' },
          { id: 'm3-3', task: 'Practice 5 full-length mock technical / case interviews' },
          { id: 'm3-4', task: 'Track responses, follow up politely every 5 business days' }
        ]
      }
    ],
    readinessChecklist: [
      'Strong grasp of active semester core fundamentals',
      'At least 1 live, interactive portfolio project deployed publicly',
      'Clean GitHub / ArtStation / Behance portfolio showcasing active commits or works',
      'Single-page ATS-formatted resume ready in PDF format',
      'Prepared answers for common behavioral ("Tell me about a time...") and technical questions'
    ]
  };
};
