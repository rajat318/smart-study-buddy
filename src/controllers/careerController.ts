import { Request, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { CareerGuidanceRequest, CareerGuidanceReport } from '../types';
import { getAcademicRoadmapForContext } from '../data/academicRoadmapData';

/**
 * Initializes Gemini client safely with standard telemetry headers
 */
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not configured.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
};

/**
 * Intelligent Fallback Generator for Career Guidance Report
 */
const generateFallbackCareerGuidance = (reqData: CareerGuidanceRequest): CareerGuidanceReport => {
  const { degreeName, specialization, semester, currentSkills, targetRole } = reqData;
  const skillsList = Array.isArray(currentSkills) && currentSkills.length > 0
    ? currentSkills
    : ['Foundations', 'Problem Solving'];

  return {
    id: `guidance-${Date.now()}`,
    targetRole: targetRole || 'Software / Industry Intern',
    degreeName: degreeName || 'Undergraduate Degree',
    semester: Number(semester) || 1,
    specialization: specialization || 'General Specialization',
    generatedAt: new Date().toISOString(),
    careerValueProposition: {
      summary: `Securing an early internship during Semester ${semester} in ${degreeName} establishes an exponential advantage by bridging theoretical textbook modules with production-level business workflows.`,
      stageAdvantage: `At Semester ${semester}, hiring teams evaluate curiosity, foundational problem-solving velocity, and clean coding or drafting discipline rather than senior architecture mastery. This makes early internship rounds significantly higher-yield.`,
      placementImpact: `Students with 1–2 verified internship experiences by Semester 6 convert pre-placement offers (PPOs) at a 4.2x higher rate compared to students relying purely on academic GPA during final-year campus drives.`,
      portfolioMultiplier: `An early internship provides unforgeable proof-of-work: shipping features used by real customers, collaborating in Git/review workflows, and demonstrating accountability.`
    },
    skillGapBreakdown: {
      verifiedStudentSkills: skillsList,
      industryExpectationsForSemester: [
        ...skillsList.slice(0, 3),
        'Git Branching & Collaborative PRs',
        'Unit Testing & CI/CD Fundamentals',
        'API Contract Design / Schema Modeling',
        'Asynchronous Systems & Error Handling'
      ],
      criticalMissingSkills: [
        {
          skill: 'Collaborative Git & Production Workflows',
          whyImportant: 'Engineering and analytical teams require clean PR submissions, merge conflict resolution, and branching standards.',
          learningPriority: 'Critical',
          estimatedTimeToAcquire: '1–2 Weeks'
        },
        {
          skill: 'System Architecture & Database Indexing',
          whyImportant: 'Moving past toy scripts into production apps that handle concurrency, caching, and state persistence.',
          learningPriority: 'High',
          estimatedTimeToAcquire: '3–4 Weeks'
        },
        {
          skill: 'Automated Testing & Mocking',
          whyImportant: 'High-performing interns stand out by writing self-verifying test suites rather than manually clicking interfaces.',
          learningPriority: 'Medium',
          estimatedTimeToAcquire: '2 Weeks'
        }
      ],
      niceToHaveSkills: [
        'Docker & Containerization',
        'Cloud Deployment (AWS / GCP / Vercel / Render)',
        'Observability & Structured Logging'
      ]
    },
    actionableApplicationStrategy: {
      profileOptimization: [
        'Create a clean 1-page PDF resume highlighting GitHub links, live demo URLs, and quantified achievements.',
        'Optimize your LinkedIn headline: "[Degree] Sem ' + semester + ' | Building [Specific Tech/Domain] | Aspiring ' + targetRole + '".',
        'Pin your 2 best portfolio repositories with visual README GIFs, architecture diagrams, and quick-start instructions.'
      ],
      outreachBlueprint: [
        {
          channel: 'GitHub & Open Source Contributions',
          headline: 'Proof-of-Work Outreach to Engineering Team Leads',
          steps: [
            'Find 2–3 active open-source tools or libraries in your target domain with "good first issue" tags.',
            'Submit concise bug fixes or documentation improvements to build public contribution graph credibility.',
            'Include your PR links when reaching out directly to engineering team leads.'
          ],
          proTip: 'A merged PR in a recognized repository stands out far more than 50 generic certificate badges.'
        },
        {
          channel: 'Targeted LinkedIn & Cold Outreach',
          headline: 'Direct Hiring Manager & Alumni Networking',
          steps: [
            'Search for alumni from your university working in ' + targetRole + ' roles at target companies.',
            'Send a 60-word personalized InMail asking for a 10-minute critique of your latest semester project.',
            'Demonstrate that you have researched their recent product launches or engineering blog posts.'
          ],
          proTip: 'Never ask for an internship in the first message. Ask for feedback on a specific project first to build trust.'
        }
      ],
      weeklyActionPlan: [
        {
          phase: 'Phase 1: Foundation & Project Polish',
          timeline: 'Weeks 1 – 2',
          actions: [
            'Finalize 2 standout projects utilizing ' + skillsList.join(', '),
            'Write clean READMEs with architecture diagrams and live demo links',
            'Draft standard ATS resume and conduct peer reviews'
          ]
        },
        {
          phase: 'Phase 2: Targeted Outreach Cadence',
          timeline: 'Weeks 3 – 4',
          actions: [
            'Compile a curated spreadsheet of 30 target companies and startup leads',
            'Send 6–8 personalized outreach messages weekly with custom project demos',
            'Participate in domain hackathons, moot courts, or design sprints'
          ]
        }
      ]
    },
    highImpactProjectIdeas: [
      {
        title: `Full-Stack ${targetRole.replace(/Intern/i, '')} Telemetry & Analytics Dashboard`,
        overview: `A production-ready monitoring service that ingests real-time events, stores structured metrics, and renders low-latency interactive charts.`,
        techStackOrTools: [...skillsList.slice(0, 3), 'TypeScript', 'PostgreSQL', 'Tailwind CSS', 'Docker'],
        problemStatement: `Teams lack lightweight, self-hosted observability tools to monitor asynchronous event streams without expensive cloud vendor lock-in.`,
        keyFeatures: [
          'REST & WebSocket ingestion endpoints for telemetry payloads',
          'Indexed SQL time-series queries with sub-50ms response times',
          'Responsive dark/light dashboard with aggregated metric visualizers',
          'JWT authentication with role-based access control'
        ],
        resumeBulletTemplate: `Architected and deployed an open-source Telemetry Engine using ${skillsList[0] || 'Python'}, processing 5,000+ synthetic events/min with <45ms query latency and automated Dockerized CI/CD.`
      },
      {
        title: `Automated ${specialization || 'Domain'} Decision & Knowledge Assistant`,
        overview: `An intelligent contextual assistant that parses domain-specific documentation, extracts actionable entities, and executes validation checks.`,
        techStackOrTools: [...skillsList.slice(0, 2), 'Gemini API', 'Vector Embeddings', 'FastAPI / Express'],
        problemStatement: `Professionals lose 6+ hours weekly manually cross-referencing multi-page technical or legal documentation against compliance standards.`,
        keyFeatures: [
          'Document parser supporting PDF and Markdown with structured semantic extraction',
          'AI-powered compliance and discrepancy validation pipeline',
          'Audit trail logging with source document page references'
        ],
        resumeBulletTemplate: `Built an AI-assisted Domain Verification Tool with ${skillsList[0] || 'Python'} & Gemini API, cutting document review cycles by 70% and achieving 95% entity extraction precision.`
      }
    ]
  };
};

/**
 * Controller: AI-Powered Career Guidance & Skill-Gap Analysis
 * POST /api/career/guidance
 */
export const generateCareerGuidance = async (req: Request, res: Response) => {
  try {
    const { degreeId, degreeName, specialization, semester, currentSkills, targetRole } = req.body;

    if (!targetRole) {
      return res.status(400).json({ error: 'Target role is required for career guidance analysis.' });
    }

    const skillsArray = Array.isArray(currentSkills)
      ? currentSkills.filter(s => typeof s === 'string' && s.trim().length > 0)
      : typeof currentSkills === 'string'
      ? currentSkills.split(',').map((s: string) => s.trim()).filter(Boolean)
      : [];

    const reqData: CareerGuidanceRequest = {
      degreeId: degreeId || 'btech',
      degreeName: degreeName || 'Bachelor of Technology',
      specialization: specialization || 'Core',
      semester: Number(semester) || 1,
      currentSkills: skillsArray.length > 0 ? skillsArray : ['Python', 'Problem Solving', 'Data Structures'],
      targetRole: targetRole.trim()
    };

    // Attempt Gemini Generation
    try {
      const ai = getGeminiClient();

      const prompt = `You are a Principal Career Architect, Senior Staff Engineering Mentor, and University Placement Director.
Analyze this student's profile and generate an exhaustive, high-impact AI Career Advisory, Skill-Gap Analysis, and Actionable Internship Guidance Report.

CRITICAL CONTEXT:
- Student Degree: ${reqData.degreeName}
- Specialization: ${reqData.specialization}
- Current Academic Stage: Semester ${reqData.semester} (out of 8 or 10)
- Verified Current Skills: ${reqData.currentSkills.join(', ')}
- Target Desired Role: ${reqData.targetRole}

YOUR GOAL:
1. Career Value Proposition: Explain mathematically and strategically why landing an internship at Semester ${reqData.semester} compounds their career trajectory, placement multiplier, and portfolio value.
2. Skill Gap Breakdown: Compare what they already know vs what top tech/law/design companies require for Semester ${reqData.semester} interns. Identify critical missing skills, why they matter, and estimated time to acquire.
3. Actionable Application Strategy: Concrete step-by-step outreach blueprint (GitHub/LinkedIn/Cold-emailing/Open-Source/Moot Courts) with high-conversion pro-tips and weekly milestones.
4. High-Impact Project Ideas: 2–3 specific, novel, portfolio-worthy project blueprints directly tied to their current skills and target role, complete with problem statement, architecture features, and ready-to-use resume bullet points using the Google XYZ formula.

Provide insightful, actionable, highly professional guidance without generic fluff.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              careerValueProposition: {
                type: Type.OBJECT,
                properties: {
                  summary: { type: Type.STRING },
                  stageAdvantage: { type: Type.STRING },
                  placementImpact: { type: Type.STRING },
                  portfolioMultiplier: { type: Type.STRING }
                },
                required: ['summary', 'stageAdvantage', 'placementImpact', 'portfolioMultiplier']
              },
              skillGapBreakdown: {
                type: Type.OBJECT,
                properties: {
                  verifiedStudentSkills: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  industryExpectationsForSemester: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  criticalMissingSkills: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        skill: { type: Type.STRING },
                        whyImportant: { type: Type.STRING },
                        learningPriority: { type: Type.STRING },
                        estimatedTimeToAcquire: { type: Type.STRING }
                      },
                      required: ['skill', 'whyImportant', 'learningPriority', 'estimatedTimeToAcquire']
                    }
                  },
                  niceToHaveSkills: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ['verifiedStudentSkills', 'industryExpectationsForSemester', 'criticalMissingSkills', 'niceToHaveSkills']
              },
              actionableApplicationStrategy: {
                type: Type.OBJECT,
                properties: {
                  profileOptimization: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  outreachBlueprint: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        channel: { type: Type.STRING },
                        headline: { type: Type.STRING },
                        steps: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING }
                        },
                        proTip: { type: Type.STRING }
                      },
                      required: ['channel', 'headline', 'steps', 'proTip']
                    }
                  },
                  weeklyActionPlan: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        phase: { type: Type.STRING },
                        timeline: { type: Type.STRING },
                        actions: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING }
                        }
                      },
                      required: ['phase', 'timeline', 'actions']
                    }
                  }
                },
                required: ['profileOptimization', 'outreachBlueprint', 'weeklyActionPlan']
              },
              highImpactProjectIdeas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    overview: { type: Type.STRING },
                    techStackOrTools: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    problemStatement: { type: Type.STRING },
                    keyFeatures: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    resumeBulletTemplate: { type: Type.STRING }
                  },
                  required: ['title', 'overview', 'techStackOrTools', 'problemStatement', 'keyFeatures', 'resumeBulletTemplate']
                }
              }
            },
            required: [
              'careerValueProposition',
              'skillGapBreakdown',
              'actionableApplicationStrategy',
              'highImpactProjectIdeas'
            ]
          }
        }
      });

      const parsed = JSON.parse(response.text?.trim() || '{}');
      const finalReport: CareerGuidanceReport = {
        id: `guidance-${Date.now()}`,
        targetRole: reqData.targetRole,
        degreeName: reqData.degreeName,
        semester: reqData.semester,
        specialization: reqData.specialization,
        generatedAt: new Date().toISOString(),
        careerValueProposition: parsed.careerValueProposition,
        skillGapBreakdown: parsed.skillGapBreakdown,
        actionableApplicationStrategy: parsed.actionableApplicationStrategy,
        highImpactProjectIdeas: parsed.highImpactProjectIdeas
      };

      return res.json({ report: finalReport });
    } catch (aiErr: any) {
      console.warn('Gemini API call failed, falling back to structured template generator:', aiErr.message);
      const fallbackReport = generateFallbackCareerGuidance(reqData);
      return res.json({ report: fallbackReport, isFallback: true });
    }
  } catch (err: any) {
    console.error('Career Guidance Controller Error:', err);
    return res.status(500).json({ error: err.message || 'Failed to generate career guidance report.' });
  }
};

/**
 * Controller: Get Semester-Aligned Academic Internship Roadmap
 * GET /api/career/academic-roadmap
 */
export const getAcademicRoadmap = async (req: Request, res: Response) => {
  try {
    const degree = (req.query.degree as string) || 'btech';
    const specialization = (req.query.specialization as string) || 'all';
    const semester = req.query.semester ? Number(req.query.semester) : 3;

    const roadmap = getAcademicRoadmapForContext(degree, specialization, semester);
    return res.json({ roadmap });
  } catch (err: any) {
    console.error('Get Academic Roadmap Error:', err);
    return res.status(500).json({ error: err.message || 'Failed to fetch academic roadmap.' });
  }
};
