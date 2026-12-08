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

export const DEGREE_CAREER_PLAYBOOKS = {
  btech: {
    title: 'B.Tech & BCA Engineering Career Guide',
    sections: [
      {
        id: 'playbook-leetcode',
        heading: '🎯 LeetCode & Problem Solving Strategy (The 75-Pattern Guide)',
        badge: 'Technical Interviews',
        steps: [
          'Master Blind 75 / NeetCode 150 patterns: Focus on Sliding Window, Two Pointers, Monotonic Stacks, and Tree Traversals.',
          'Always state the Big-O Time & Space Complexity out loud before writing a single line of code.',
          'Practice in the Smart Study Buddy In-Browser Coding Arena to simulate strict timed assessments.'
        ]
      },
      {
        id: 'playbook-opensource',
        heading: '🌐 Open-Source Contribution & GitHub Portfolio',
        badge: 'Practical Edge',
        steps: [
          'Find repositories tagged "good-first-issue" or participate in Google Summer of Code (GSoC) & GirlScript Summer of Code (GSSoC).',
          'Document every repository with high-quality READMEs containing GIF architecture demos, installation commands, and system architecture charts.',
          'Maintain green contribution heatmaps by committing cleanly structured atomic PRs.'
        ]
      },
      {
        id: 'playbook-resume',
        heading: '📄 ATS Tech Resume Standards',
        badge: 'Recruiter Screening',
        steps: [
          'Use the Google X-Y-Z formula: "Accomplished [X] as measured by [Y], by doing [Z]".',
          'Keep single-column clean format without complex tables or skill percentage bars that confuse ATS scanners.',
          'List verified live deployment URLs and GitHub repositories for all featured capstone projects.'
        ]
      }
    ]
  },
  law: {
    title: 'Law Jurisprudence Career & Judicial Clerkship Guide',
    sections: [
      {
        id: 'playbook-lawfirms',
        heading: '⚖️ Tier-1 Law Firm Application Timelines (CAM, SAM, Trilegal, Khaitan)',
        badge: 'Corporate Law',
        steps: [
          'Apply 3-4 months in advance via formal internship portals and HR partner referrals.',
          'Highlight courses completed in Company Law, Mergers & Acquisitions, Competition Act, and Insolvency & Bankruptcy Code (IBC).',
          'Maintain a minimum CGPA of 7.5+ and include sample legal due diligence notes.'
        ]
      },
      {
        id: 'playbook-clerkship',
        heading: '🏛️ High Court & Supreme Court Research Clerkships',
        badge: 'Judiciary & Litigation',
        steps: [
          'Track official High Court Registry notifications published in August and January.',
          'Prepare writing samples on contemporary constitutional debates and landmark apex court rulings.',
          'Hone rapid case digest reading and Bluebook 21st Edition legal citations.'
        ]
      },
      {
        id: 'playbook-moot',
        heading: '📜 Moot Court Memorial & Drafting Mastery',
        badge: 'Advocacy Skills',
        steps: [
          'Master structural petition drafting: Statement of Jurisdiction, Issues Raised, Summary of Pleadings, and Prayer for Relief.',
          'Use SCC Online and Manupatra for authoritative legal ratio decidendi citations.',
          'Engage in national moot competitions like Philip C. Jessup, Bar Council of India, and Stetson International.'
        ]
      }
    ]
  },
  multimedia: {
    title: 'Multimedia, Animation, VFX & UI/UX Product Design Guide',
    sections: [
      {
        id: 'playbook-showreel',
        heading: '🎬 3D Animation & VFX Showreel Blueprint',
        badge: 'Visual Portfolio',
        steps: [
          'Keep your demo showreel strictly under 60–90 seconds: Place your absolute best work in the first 10 seconds.',
          'Show the complete breakdown: Wireframe -> Clay render -> Lighting passes -> Final composite.',
          'Host on ArtStation, Vimeo (high bitrate), and Behance with breakdown descriptions.'
        ]
      },
      {
        id: 'playbook-case-study',
        heading: '📱 UI/UX Case Study Architecture (Figma to Production)',
        badge: 'Product Design',
        steps: [
          'Structure case studies with: Problem Statement -> User Persona & Insights -> Heuristic Analysis -> Wireframes -> Design System -> Usability Metrics.',
          'Explain the "Why" behind UX decisions, rather than just displaying pretty mockups.',
          'Demonstrate proficiency in Figma auto-layout, component variables, and interactive prototyping.'
        ]
      },
      {
        id: 'playbook-freelance',
        heading: '🚀 Pitching International Clients & Design Challenges',
        badge: 'Freelance & Studio',
        steps: [
          'Participate in Weekly Dribbble and Daily UI challenges to build public visibility.',
          'Prepare standardized client contracts, intellectual property buyout clauses, and milestone invoices.',
          'Develop an active personal brand showcasing design systems and 3D breakdown timelapses.'
        ]
      }
    ]
  }
};
