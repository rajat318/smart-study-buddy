import { InternshipOpportunity, UserApplication } from '../types';

export const VERIFIED_INTERNSHIPS: InternshipOpportunity[] = [
  // B.Tech / CS / AI Internships
  {
    id: 'int-1',
    title: 'AI & Robotics Research Intern',
    company: 'Bharat Robotics & Autonomous Systems (AICTE Initiative)',
    companyLogo: '🤖',
    degreeCategory: 'btech',
    location: 'Bengaluru / Hybrid',
    type: 'Full-time Internship',
    stipend: '₹35,000 / month',
    duration: '3 Months',
    deadline: '2026-09-30',
    applyUrl: 'https://internship.aicte-india.org',
    sourcePlatform: 'AICTE',
    workMode: 'Hybrid',
    isPaid: true,
    eligibility: 'B.Tech CSE / AI & ML / Robotics (Sem 3-8) with Linux, Python & C++ foundations.',
    isSample: true,
    isFeatured: true,
    tags: ['ROS 2', 'PyTorch', 'SLAM', 'C++', 'Computer Vision'],
    description: 'Work alongside senior scientists on autonomous mobile robot navigation, lidar point cloud processing, and ROS 2 middleware integration.',
    requirements: [
      'Pursuing B.Tech CSE / AI & ML / Robotics (Sem 3-8)',
      'Solid command of Python and modern C++',
      'Understanding of Linear Algebra and Kinematics'
    ],
    perks: ['AICTE Certificate of Merit', 'Pre-Placement Interview (PPI) Fast-track', 'Hardware lab access']
  },
  {
    id: 'int-2',
    title: 'Full-Stack Software Engineering Intern',
    company: 'Nexus Cloud Platforms',
    companyLogo: '⚡',
    degreeCategory: 'btech',
    location: 'Remote (Pan-India)',
    type: 'Summer Internship',
    stipend: '₹45,000 / month',
    duration: '6 Months',
    deadline: '2026-09-15',
    applyUrl: 'https://wellfound.com/jobs',
    sourcePlatform: 'AngelList',
    workMode: 'Remote',
    isPaid: true,
    eligibility: 'B.Tech / BCA (Sem 4-8) with full-stack TypeScript & GitHub projects.',
    isSample: true,
    isFeatured: true,
    tags: ['React', 'Node.js', 'PostgreSQL', 'TypeScript', 'Docker'],
    description: 'Build high-throughput microservices, real-time collaboration dashboards, and scalable REST/GraphQL APIs for enterprise SaaS customers.',
    requirements: [
      'B.Tech / BCA (Sem 4-8)',
      'Experience with TypeScript, React, and Node.js backend architecture',
      'Familiarity with Git branching and CI/CD pipelines'
    ],
    perks: ['MacBook Pro M3 provided', 'Flexible work hours', 'Stock option grant for top performers']
  },
  {
    id: 'int-3',
    title: 'Data Science & Machine Learning Intern',
    company: 'Cognitive Analytics Labs',
    companyLogo: '📊',
    degreeCategory: 'bca',
    location: 'Hyderabad / Hybrid',
    type: 'Full-time Internship',
    stipend: '₹28,000 / month',
    duration: '4 Months',
    deadline: '2026-10-05',
    applyUrl: 'https://internshala.com',
    sourcePlatform: 'Internshala',
    workMode: 'Hybrid',
    isPaid: true,
    eligibility: 'BCA Honours / B.Tech (Sem 3-8) with SQL & ML portfolio.',
    isSample: true,
    tags: ['Python', 'Pandas', 'Scikit-learn', 'SQL', 'Tableau'],
    description: 'Clean high-volume tabular datasets, build feature engineering pipelines, and train regression and tree-based predictive models.',
    requirements: [
      'BCA Honours / B.Tech (Sem 3-8)',
      'Proficiency in SQL query optimization and Pandas',
      'Basic knowledge of supervised machine learning'
    ],
    perks: ['Official Internship Certificate', 'Direct 1-on-1 mentorship with Lead Data Scientist']
  },

  // Law Internships
  {
    id: 'int-4',
    title: 'Corporate & M&A Legal Intern',
    company: 'Shardul Amarchand Mangaldas & Co.',
    companyLogo: '⚖️',
    degreeCategory: 'law',
    location: 'New Delhi / Mumbai',
    type: 'Winter Clerkship',
    stipend: '₹25,000 / month',
    duration: '2 Months',
    deadline: '2026-09-20',
    applyUrl: 'https://www.lawctopus.com',
    sourcePlatform: 'Lawctopus',
    workMode: 'On-site',
    isPaid: true,
    eligibility: '3rd-5th year BA LLB / BBA LLB / LLB students.',
    isSample: true,
    isFeatured: true,
    tags: ['Corporate Law', 'Due Diligence', 'Companies Act', 'Contract Drafting'],
    description: 'Assist Senior Associates with due diligence reports, corporate filing compliance, drafting commercial agreements, and statutory legal research.',
    requirements: [
      'Enrolled in 3rd/4th/5th year of BA LLB / BBA LLB / LLB',
      'Strong proficiency in Companies Act 2013 and SEBI regulations',
      'Prior published research papers or moot court experience is a plus'
    ],
    perks: ['Tier-1 Law Firm Recommendation', 'Hands-on exposure to landmark deal structuring']
  },
  {
    id: 'int-5',
    title: 'Judicial Research & Litigation Clerkship',
    company: 'Chambers of Senior Advocate (High Court of Delhi)',
    companyLogo: '🏛️',
    degreeCategory: 'law',
    location: 'New Delhi',
    type: 'Chamber Apprenticeship',
    stipend: '₹18,000 / month',
    duration: '3 Months',
    deadline: '2026-10-15',
    applyUrl: 'https://www.lawctopus.com',
    sourcePlatform: 'Lawctopus',
    workMode: 'On-site',
    isPaid: true,
    eligibility: 'BA LLB / LLB (Sem 5-10) with Strong Statutory & Brief Drafting Skills.',
    isSample: true,
    tags: ['Constitutional Law', 'IPC / BNS', 'Civil Procedure Code', 'Brief Drafting'],
    description: 'Assist in drafting Special Leave Petitions (SLPs), preparing case summaries for daily court hearings, and analyzing precedent case law.',
    requirements: [
      'BA LLB / LLB students (Sem 5-10)',
      'Knowledge of CrPC, CPC, and Constitutional remedies',
      'Exceptional legal drafting and citation skills (Bluebook/SCC)'
    ],
    perks: ['Daily court appearance passes', 'Direct litigation mentorship from Senior Counsel']
  },

  // Multimedia / Design Internships
  {
    id: 'int-6',
    title: '3D Character Animation & Rigging Intern',
    company: 'Prime Focus / DNEG Creative Studios',
    companyLogo: '🎨',
    degreeCategory: 'multimedia',
    location: 'Mumbai / Bengaluru',
    type: 'Studio Apprenticeship',
    stipend: '₹30,000 / month',
    duration: '6 Months',
    deadline: '2026-09-28',
    applyUrl: 'https://www.linkedin.com/jobs',
    sourcePlatform: 'LinkedIn',
    workMode: 'On-site',
    isPaid: true,
    eligibility: 'B.Sc Multimedia / Animation & VFX student with active Behance/ArtStation reel.',
    isSample: true,
    isFeatured: true,
    tags: ['Autodesk Maya', 'Blender', 'Character Rigging', 'ZBrush', 'VFX Pipeline'],
    description: 'Work on keyframe animation passes, skin weighting, facial blendshapes, and realistic creature motion for upcoming animated web series and gaming assets.',
    requirements: [
      'B.Sc Multimedia / Animation & VFX student',
      'ArtStation or Behance showreel link required with application',
      'Sound understanding of the 12 Principles of Animation'
    ],
    perks: ['Production screen credits', 'High-end workstation & Wacom Cintiq setup']
  },
  {
    id: 'int-7',
    title: 'UI/UX Product Design Intern',
    company: 'Zomato Design Systems Lab',
    companyLogo: '📱',
    degreeCategory: 'multimedia',
    location: 'Gurugram / Hybrid',
    type: 'Product Design Fellowship',
    stipend: '₹40,000 / month',
    duration: '3 Months',
    deadline: '2026-10-10',
    applyUrl: 'https://www.linkedin.com/jobs',
    sourcePlatform: 'LinkedIn',
    workMode: 'Hybrid',
    isPaid: true,
    eligibility: 'BCA / Multimedia / B.Tech UI-UX enthusiasts with 2+ Figma case studies.',
    isSample: true,
    tags: ['Figma', 'Design Systems', 'Micro-Interactions', 'User Testing', 'Wireframing'],
    description: 'Conduct user heuristic evaluations, create interactive Figma components with auto-layout variables, and test micro-interactions for millions of daily active users.',
    requirements: [
      'BCA / Multimedia / B.Tech design enthusiasts',
      'Strong portfolio demonstrating at least 2 end-to-end case studies',
      'Deep appreciation for accessibility (WCAG AA) and typography'
    ],
    perks: ['Opportunity for PPO as Associate Product Designer', 'Mentorship from Design VP']
  },
  {
    id: 'int-8',
    title: 'Open-Source & Digital Policy Research Fellowship',
    company: 'Centre for Public Digital Infrastructure (Illustrative Sample)',
    companyLogo: '🌐',
    degreeCategory: 'all',
    location: 'Remote',
    type: 'Part-time Research',
    stipend: 'Unpaid / Academic Credit',
    duration: '8 Weeks',
    deadline: '2026-06-01',
    applyUrl: 'https://internship.aicte-india.org',
    sourcePlatform: 'Direct Portal',
    workMode: 'Remote',
    isPaid: false,
    eligibility: 'Open to B.Tech, BCA, Law, and Multimedia students seeking research/policy credit.',
    isSample: true,
    tags: ['Digital Public Goods', 'Technical Writing', 'Policy Research', 'Open Source'],
    description: 'Sample archived research listing illustrating unpaid credit-bearing fellowships and deadline-expired badge handling.',
    requirements: [
      'Undergraduate student from any recognized degree track',
      'Clear analytical writing sample'
    ],
    perks: ['Letter of Completion', 'Academic Credit Endorsement']
  }
];

export const INITIAL_USER_APPLICATIONS: UserApplication[] = [
  {
    id: 'app-1',
    userId: 'u-student-1',
    internshipId: 'int-1',
    jobTitle: 'AI & Robotics Research Intern',
    company: 'Bharat Robotics (AICTE)',
    degreeCategory: 'btech',
    appliedDate: '2026-08-14',
    status: 'Interviewing',
    stipend: '₹35,000 / mo',
    location: 'Bengaluru',
    interviewDate: '2026-08-26',
    notes: 'Round 1 technical screening cleared! Round 2 ROS 2 & C++ live coding scheduled.',
    rounds: [
      { name: 'Resume Screening & Portfolio Review', completed: true, feedback: 'Selected based on GitHub robotics repo.' },
      { name: 'Technical Coding Round (C++ & Data Structures)', completed: false, date: '2026-08-26' },
      { name: 'Director Fit Round', completed: false }
    ]
  },
  {
    id: 'app-2',
    userId: 'u-student-1',
    internshipId: 'int-2',
    jobTitle: 'Full-Stack Software Engineering Intern',
    company: 'Nexus Cloud Platforms',
    degreeCategory: 'btech',
    appliedDate: '2026-08-18',
    status: 'Applied',
    stipend: '₹45,000 / mo',
    location: 'Remote',
    notes: 'Submitted customized cover letter emphasizing TypeScript & Node microservices experience.'
  },
  {
    id: 'app-3',
    userId: 'u-student-1',
    jobTitle: 'Machine Learning Associate Fellow',
    company: 'Indus AI Foundation',
    degreeCategory: 'btech',
    appliedDate: '2026-07-28',
    status: 'Accepted',
    stipend: '₹30,000 / mo',
    location: 'Remote',
    notes: 'Offer letter received! Stipend ₹30,000/mo. Can be joined starting winter break.'
  }
];

export interface DegreePreparationGuide {
  id: 'btech' | 'bca' | 'law' | 'multimedia';
  label: string;
  tagline: string;
  targetRoles: string[];
  technicalSkills: string[];
  softSkills: string[];
  projectRecommendations: { title: string; focus: string }[];
  portfolioChecklist: string[];
  resumeGuidance: string[];
  interviewPreparation: string[];
  searchStrategies: string[];
  communicationTips: string[];
}

export const INTERNSHIP_SCAM_AWARENESS: string[] = [
  'Never pay registration, training, laptop deposit, or certificate fees for an internship.',
  'Be cautious of recruiters reaching out from unverified free webmail domains when claiming to represent large enterprises.',
  'Avoid "unpaid full-time production work for 6 months" with vague role expectations or no mentorship structure.',
  'Confirm written offer terms covering duration, deliverables, reporting manager, and working hours before onboarding.',
  'Never share banking OTPs, Aadhaar/PAN scans over chat apps before formal HR verification.'
];

export const INTERNSHIP_PREPARATION_GUIDES: Record<'btech' | 'bca' | 'law' | 'multimedia', DegreePreparationGuide> = {
  btech: {
    id: 'btech',
    label: 'B.Tech Engineering',
    tagline: 'Bridge core CS, AI/ML, and engineering fundamentals into verifiable technical proof-of-work.',
    targetRoles: ['Software Engineering Intern', 'AI & Machine Learning Intern', 'Backend / Systems Intern', 'Robotics & Embedded Intern'],
    technicalSkills: ['Data Structures & Algorithms', 'One strong language (C++, Python, Java, or TypeScript)', 'SQL & Data Modeling', 'Git version control & Linux CLI', 'REST APIs & Testing'],
    softSkills: ['Structured debugging walkthroughs', 'Clear technical documentation', 'Concise status reporting', 'Receiving code review feedback'],
    projectRecommendations: [
      { title: 'Full-Stack Academic Management App', focus: 'Authentication, database indexing, input validation, and clean error handling.' },
      { title: 'Applied ML / Simulation Pipeline', focus: 'Reproducible dataset evaluation, baseline comparisons, and latency profiling.' },
      { title: 'Systems or CLI Automation Tool', focus: 'Unit-tested file/network utilities demonstrating strong OS fundamentals.' }
    ],
    portfolioChecklist: [
      'Pin 3 repositories with architecture diagrams, setup commands, and clear problem statements.',
      'Include real measurements (response latency, accuracy, test coverage) instead of vague adjectives.',
      'Verify every hosted demo link opens without setup friction.'
    ],
    resumeGuidance: [
      'Keep to a strict single-page, single-column layout without multi-column tables or skill bars.',
      'Write project bullets using Action + Metric + Technical Stack ("Reduced API latency by 35% by indexing MongoDB queries").',
      'Group Skills cleanly into Languages, Frameworks/Tools, and Core CS Foundations.'
    ],
    interviewPreparation: [
      'Practice talking through brute-force first, then optimizing time and space complexity aloud.',
      'Prepare a 3-minute deep-dive on one flagship project covering architecture trade-offs and edge cases.',
      'Revise OS processes/threads, DBMS normalization/ACID, and HTTP request lifecycle.'
    ],
    searchStrategies: [
      'Coordinate early with your college Training & Placement (T&P) cell and faculty research labs.',
      'Research target engineering teams directly via official company career pages during summer/winter windows.',
      'Reach out respectfully to alumni engineers for technical informational chats before hiring cycles begin.',
      'Participate in campus hackathons and national student innovation challenges for direct talent visibility.'
    ],
    communicationTips: [
      'Send concise 4-line emails stating degree, semester, relevant project link, and availability window.',
      'Attach a single PDF resume (under 2 MB) named clearly as `FirstName_LastName_Resume.pdf`.',
      'Follow up politely once after 5-7 business days without sending repeated messages.'
    ]
  },
  bca: {
    id: 'bca',
    label: 'BCA Honours',
    tagline: 'Stand out as an application developer through shipped software, clean UI craft, and strong database foundations.',
    targetRoles: ['Full-Stack Web Developer Intern', 'Frontend React / TypeScript Intern', 'Database & Backend API Intern', 'QA Automation Intern'],
    technicalSkills: ['JavaScript / TypeScript & React', 'Node.js / Express REST APIs', 'MongoDB & SQL Queries', 'Responsive CSS & Accessibility', 'Git Collaboration Workflows'],
    softSkills: ['Translating requirements into screens', 'Proactive deadline communication', 'Collaborative PR reviews', 'User empathy'],
    projectRecommendations: [
      { title: 'Responsive SaaS Dashboard Clone', focus: 'Role-based UI, dark/light theme support, and clean API state management.' },
      { title: 'Inventory or Campus Service API', focus: 'Pagination, validation schemas, auth guards, and API docs.' },
      { title: 'Automated End-to-End Test Suite', focus: 'Regression checks for core user flows and edge cases.' }
    ],
    portfolioChecklist: [
      'Showcase live working projects with clean README screenshots and clear feature notes.',
      'Highlight problem-solving beyond UI polish: auth security, form validation, and error states.',
      'Maintain a tidy technical summary linking each project to core BCA subjects.'
    ],
    resumeGuidance: [
      'Lead with Projects and Technical Skills right below Education to emphasize hands-on execution.',
      'Avoid listing tutorials as projects—highlight original features you designed and tested.',
      'Include expected graduation year and semester availability upfront.'
    ],
    interviewPreparation: [
      'Be ready to trace asynchronous JavaScript, React state updates, and SQL joins on a whiteboard.',
      'Practice explaining how authentication tokens, CORS, and REST status codes work end-to-end.',
      'Revisit foundational C/C++/Java OOP concepts covered in early semesters.'
    ],
    searchStrategies: [
      'Start targeting software studios and product startups directly through campus placement drives in Semesters 3–5.',
      'Connect with senior BCA/MCA alumni via department mentorship networks.',
      'Look for university-industry project incubations and local tech community meetups.'
    ],
    communicationTips: [
      'Lead outreach messages with a working project highlight tailored to the team’s tech stack.',
      'Respond promptly to technical take-home assignments and document setup instructions carefully.'
    ]
  },
  law: {
    id: 'law',
    label: 'Law (BA/BBA LLB)',
    tagline: 'Build credible legal research, statutory drafting, and advocacy readiness for chambers and corporate firms.',
    targetRoles: ['Corporate Legal Intern', 'Litigation & Chambers Intern', 'IPR & Technology Law Intern', 'Judicial Research Intern'],
    technicalSkills: ['Legal Research & Case Digesting', 'Contract & Petition Drafting', 'Statutory Interpretation', 'Uniform Legal Citation (Bluebook/OSCOLA)', 'Due Diligence Structuring'],
    softSkills: ['Precise written argumentation', 'Courtroom & client confidentiality', 'Concise oral case summarization', 'Time-sensitive filing discipline'],
    projectRecommendations: [
      { title: 'Annotated Case Brief Portfolio', focus: 'Structured issue-rule-application-conclusion (IRAC) notes on landmark judgments.' },
      { title: 'Sample Commercial Agreement Checklist', focus: 'Indemnity, termination, confidentiality, and dispute resolution clause analysis.' },
      { title: 'Moot Court Memorial Excerpt', focus: 'Jurisdiction, framed issues, and statutory citations formatted cleanly.' }
    ],
    portfolioChecklist: [
      'Prepare two crisp writing samples (under 1,500 words each) scrubbed of confidential client data.',
      'Organize moot court awards, journal publications, and clinic participation chronologically.',
      'Verify citation consistency before sharing any legal research note.'
    ],
    resumeGuidance: [
      'Maintain a formal, clean two-column-free legal CV limited to 1 page (max 2 for senior years).',
      'List relevant coursework (Contract Law, Company Law, Constitutional Law, CrPC/BNSS, IPR).',
      'Highlight tangible outputs: memorials drafted, research briefs authored, legal aid clinics attended.'
    ],
    interviewPreparation: [
      'Know every matter, publication, or moot proposition mentioned on your CV in depth.',
      'Practice summarizing a recent High Court or Supreme Court ruling clearly in under 2 minutes.',
      'Revise core statutory sections in Contracts, Torts, Constitutional Rights, and Corporate Governance.'
    ],
    searchStrategies: [
      'Apply 8–12 weeks prior to winter/summer court vacations through official law school internship committees.',
      'Write directly to advocate chambers, legal aid clinics, regulatory bodies, and firm HR desks.',
      'Leverage moot court judges, faculty advisors, and alumni associates for introductions.'
    ],
    communicationTips: [
      'Keep cover emails formal, concise, and strictly proofread with zero typographical errors.',
      'Never cold-email sensitive client speculations or unverified legal claims.'
    ]
  },
  multimedia: {
    id: 'multimedia',
    label: 'Multimedia & Design',
    tagline: 'Turn creative fundamentals into focused showreels, interactive UX case studies, and production-ready studio assets.',
    targetRoles: ['3D Animation & Modeling Intern', 'UI/UX Product Design Intern', 'VFX & Compositing Intern', 'Motion Graphics Intern'],
    technicalSkills: ['3D Modeling & Clean Topology (Maya / Blender)', 'UI Systems & Prototyping (Figma)', 'Color Theory, Lighting & Composition', 'Motion Timing & Storyboarding', 'Render Pipeline Optimization'],
    softSkills: ['Receiving iterative art critique calmly', 'Working within brief constraints', 'Organized asset naming & file hygiene', 'Cross-discipline handoff'],
    projectRecommendations: [
      { title: '60-Second Focused Demo Showreel', focus: 'Wireframe -> clay -> lighting pass breakdowns showcasing your strongest shots first.' },
      { title: 'End-to-End Product UX Case Study', focus: 'User problem, information architecture, component library, and usability testing insights.' },
      { title: 'Game-Ready Environment or Prop Pack', focus: 'Clean UV layout, PBR texturing, and real-time frame-rate budgets.' }
    ],
    portfolioChecklist: [
      'Curate ruthlessly: 4 strong finished pieces outperform 20 unfinished experiments.',
      'State your exact role on team projects (e.g., Rigging, Environment Lighting, UI Design System).',
      'Provide downloadable or offline-ready PDF case study decks alongside showreel video files.'
    ],
    resumeGuidance: [
      'Keep resume typography clean and readable so it passes studio coordinator screening quickly.',
      'List production tools accurately with context of deliverables created in each tool.',
      'Place your portfolio/showreel headline clearly in the contact header.'
    ],
    interviewPreparation: [
      'Prepare to walk through design decisions: why a layout, shader, or animation curve solved the brief.',
      'Expect live critique discussions—demonstrate curiosity and willingness to iterate.',
      'Know export specs, aspect ratios, polygon budgets, and accessibility contrast basics.'
    ],
    searchStrategies: [
      'Apply through design school critique showcases, game/animation studio graduate tracks, and studio career pages.',
      'Participate in design sprints, studio open-critique workshops, and academic creative exhibitions.',
      'Build relationships with senior studio alumni and art leads for portfolio feedback sessions.'
    ],
    communicationTips: [
      'Pitch studio leads with a respectful 3-sentence introduction plus your showreel highlight timestamp.',
      'Compress sample PDF decks cleanly without sacrificing image clarity.'
    ]
  }
};

export const DEGREE_CAREER_PLAYBOOKS = {
  btech: {
    title: 'B.Tech Engineering Preparation Playbook',
    sections: [
      {
        id: 'playbook-dsa',
        heading: 'Algorithmic Problem-Solving Strategy',
        badge: 'Technical Interviews',
        steps: [
          'Focus on core patterns: Sliding Window, Two Pointers, Binary Search, Monotonic Stacks, Trees, and Graph Traversals.',
          'Always articulate Big-O Time and Space Complexity before writing implementation code.',
          'Practice timed coding drills regularly in the Smart Study Buddy Coding Arena.'
        ]
      },
      {
        id: 'playbook-portfolio',
        heading: 'Engineering Proof-of-Work Portfolio',
        badge: 'Projects & Git',
        steps: [
          'Ship 2–3 well-tested full-stack or AI/systems repositories with architecture notes and setup guides.',
          'Write clean commit histories, automated checks, and clear API documentation.',
          'Avoid submitting unfinished tutorial clones on your resume.'
        ]
      },
      {
        id: 'playbook-resume',
        heading: 'ATS Engineering Resume Standards',
        badge: 'Resume Prep',
        steps: [
          'Use Action + Impact + Tech formula ("Built [X], improving [Y] using [Z]").',
          'Keep a single-column format free of complex tables or percentage bars.',
          'Tailor technical keywords cleanly to the target engineering track.'
        ]
      }
    ]
  },
  bca: {
    title: 'BCA Honours Preparation Playbook',
    sections: [
      {
        id: 'playbook-bca-stack',
        heading: 'Full-Stack & Database Fluency',
        badge: 'Core Stack',
        steps: [
          'Master React state flow, REST/JSON contracts, MongoDB queries, and relational SQL joins.',
          'Demonstrate complete CRUD apps covering validation, auth tokens, and error handling.',
          'Write clean TypeScript interfaces shared across client and server.'
        ]
      },
      {
        id: 'playbook-bca-showcase',
        heading: 'Project Presentation & Documentation',
        badge: 'Portfolio',
        steps: [
          'Include user flow walkthroughs, database schemas, and testing steps in project documentation.',
          'Focus on usability and responsive layouts across mobile and desktop viewports.',
          'Highlight capstone team projects alongside individual contributions.'
        ]
      },
      {
        id: 'playbook-bca-interview',
        heading: 'Technical & Behavioral Readiness',
        badge: 'Interviews',
        steps: [
          'Practice explaining how HTTP requests, JWT auth, and database indexes work in simple terms.',
          'Prepare concise STAR examples describing bugs resolved or team deadlines met.',
          'Ask thoughtful questions about code review culture and mentorship during interviews.'
        ]
      }
    ]
  },
  law: {
    title: 'Law Preparation & Clerkship Playbook',
    sections: [
      {
        id: 'playbook-lawfirms',
        heading: 'Corporate & Chambers Preparation Timeline',
        badge: 'Planning',
        steps: [
          'Prepare applications 2–4 months ahead of semester breaks via placement committees and chambers.',
          'Highlight strong coursework in Contracts, Company Law, Constitutional Law, and Procedure.',
          'Compile clean case digests and due diligence practice notes ahead of interview windows.'
        ]
      },
      {
        id: 'playbook-clerkship',
        heading: 'Judicial Clerkship & Research Readiness',
        badge: 'Judiciary & Research',
        steps: [
          'Monitor official court registry internship notices ahead of winter and summer sessions.',
          'Maintain concise writing samples analyzing landmark apex court constitutional rulings.',
          'Practice rapid ratio decidendi extraction and consistent legal citation formatting.'
        ]
      },
      {
        id: 'playbook-moot',
        heading: 'Moot Court & Drafting Excellence',
        badge: 'Advocacy Skills',
        steps: [
          'Master structured pleadings: Jurisdiction, Issues Raised, Arguments Advanced, and Prayer.',
          'Strengthen oral precision under questioning during timed internal moot rounds.',
          'Document every competition brief and legal aid clinic role clearly in your CV.'
        ]
      }
    ]
  },
  multimedia: {
    title: 'Multimedia, VFX & Design Playbook',
    sections: [
      {
        id: 'playbook-showreel',
        heading: '60-Second Showreel Blueprint',
        badge: 'Visual Portfolio',
        steps: [
          'Keep your showreel strictly under 60–90 seconds and lead with your strongest shot in the first 10 seconds.',
          'Show breakdowns clearly: Wireframe -> Clay -> Lighting Pass -> Final Composite.',
          'Label software used and your specific contribution cleanly on screen.'
        ]
      },
      {
        id: 'playbook-case-study',
        heading: 'UI/UX Case Study Architecture',
        badge: 'Product Design',
        steps: [
          'Follow Problem -> Research Insights -> Wireframes -> Design System -> Testing Iteration.',
          'Explain why design trade-offs improved accessibility or task speed instead of showing mockups alone.',
          'Demonstrate tidy Figma component naming and responsive breakpoints.'
        ]
      },
      {
        id: 'playbook-critique',
        heading: 'Studio Critique & Rights Awareness',
        badge: 'Studio Readiness',
        steps: [
          'Practice welcoming art-director feedback objectively and iterating quickly.',
          'Keep organized source project hierarchies and non-destructive layer workflows.',
          'Never submit unpaid commercial client deliverables presented as vague "test tasks."'
        ]
      }
    ]
  }
};
