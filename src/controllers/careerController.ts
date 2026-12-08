import { Request, Response } from 'express';
import { Type } from '@google/genai';
import { CareerGuidanceRequest, CareerGuidanceReport } from '../types';
import { getAcademicRoadmapForContext } from '../data/academicRoadmapData';
import {
  AiServiceError,
  PROMPT_INJECTION_GUARD,
  buildCacheKey,
  generateStructuredContent,
  handleAiErrorResponse,
  sanitizeAcademicText,
  wrapUntrustedAcademicContent
} from '../services/geminiService';

/**
 * Controller: AI-Powered Career Guidance & Skill-Gap Analysis
 * POST /api/career/guidance
 */
export const generateCareerGuidance = async (req: Request, res: Response) => {
  try {
    const { degreeId, degreeName, specialization, semester, currentSkills, targetRole } = req.body;

    const cleanRole = sanitizeAcademicText(targetRole, 120);
    if (!cleanRole) {
      return res.status(400).json({ error: 'Target role is required for career guidance analysis.' });
    }

    const skillsArray = Array.isArray(currentSkills)
      ? currentSkills.map((s) => sanitizeAcademicText(s, 60)).filter(Boolean)
      : typeof currentSkills === 'string'
      ? currentSkills.split(',').map((s: string) => sanitizeAcademicText(s, 60)).filter(Boolean)
      : [];

    const reqData: CareerGuidanceRequest = {
      degreeId: degreeId || 'btech',
      degreeName: sanitizeAcademicText(degreeName, 100) || 'Undergraduate Degree',
      specialization: sanitizeAcademicText(specialization, 100) || 'Core',
      semester: Math.min(Math.max(1, Number(semester) || 1), 10),
      currentSkills: skillsArray.length > 0 ? skillsArray.slice(0, 20) : ['Foundational Domain Skills', 'Problem Solving'],
      targetRole: cleanRole
    };

    const userProfileBlock = wrapUntrustedAcademicContent(
      `Degree: ${reqData.degreeName}\nSpecialization: ${reqData.specialization}\nSemester: ${reqData.semester}\nSkills: ${reqData.currentSkills.join(', ')}\nTarget Role: ${reqData.targetRole}`,
      'Student Profile'
    );

    const prompt = `You are a Principal Career Architect and University Placement Advisor.
Analyze the student profile below and generate a structured AI Career Advisory, Skill-Gap Analysis, and Learning Roadmap.
Support all disciplines accurately (Engineering/B.Tech, Computer Applications/BCA, Corporate/Litigation Law, Animation/VFX/Game Design).
Clearly base recommendations on the student's actual degree, semester, current skills, and target role—do not fabricate verified internship listings.

${userProfileBlock}`;

    const cacheKey = buildCacheKey('career-guidance', reqData);

    const parsed = await generateStructuredContent<any>({
      systemInstruction: PROMPT_INJECTION_GUARD,
      contents: prompt,
      cacheKey,
      cacheTtlMs: 5 * 60 * 1000,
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
      },
      validator: (raw) => {
        if (
          !raw?.careerValueProposition?.summary ||
          !raw?.skillGapBreakdown?.criticalMissingSkills ||
          !Array.isArray(raw?.highImpactProjectIdeas)
        ) {
          throw new AiServiceError(502, 'AI_INVALID_SCHEMA', 'Incomplete career guidance response from AI.');
        }
        return raw;
      }
    });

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

    return res.json({ report: finalReport, isAiGenerated: true });
  } catch (err: any) {
    console.error('Career Guidance Controller Error:', err?.message || err);
    return handleAiErrorResponse(res, err, 'Failed to generate AI career guidance report.');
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
