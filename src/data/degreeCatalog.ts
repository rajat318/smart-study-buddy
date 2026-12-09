import { Degree, Semester } from '../types';

/**
 * Lightweight master degree and semester catalog for landing, login,
 * navigation, and selector components without bundling full markdown notes.
 */
export const SUPPORTED_DEGREES: Degree[] = [
  {
    id: 'btech',
    name: 'B.Tech (Bachelor of Technology)',
    shortName: 'B.Tech',
    category: 'Engineering & Technology',
    description: 'Engineering programs focusing on cutting-edge software, artificial intelligence, robotics, and hardware systems.',
    totalSemesters: 8,
    iconName: 'Cpu',
    specializations: [
      {
        id: 'aiml',
        name: 'AI & Machine Learning',
        shortName: 'AI & ML',
        description: 'Specialization in Deep Learning, Natural Language Processing, Computer Vision, and Neural Networks.',
        badge: 'High Industry Demand'
      },
      {
        id: 'core-cse',
        name: 'Core Computer Science & Engineering',
        shortName: 'Core CSE',
        description: 'Foundations of Algorithms, Operating Systems, Compiler Design, Distributed Networks, and Cloud Infrastructure.',
        badge: 'Universal Tech Core'
      },
      {
        id: 'ai-robotics',
        name: 'AI & Robotics Engineering',
        shortName: 'AI & Robotics',
        description: 'Autonomous Systems, Kinematics, ROS, Sensor Fusion, Embedded Microcontrollers, and Mechatronics.',
        badge: 'Next-Gen Robotics'
      },
      {
        id: 'mech-core',
        name: 'Mechanical & Core Engineering',
        shortName: 'Mechanical / Core',
        description: 'Thermodynamics, Fluid Mechanics, CAD/CAM Modeling, Robotics Integration, and Materials Science.',
        badge: 'Core Industry'
      }
    ]
  },
  {
    id: 'bca',
    name: 'BCA (Bachelor of Computer Applications - NEP 2020 Honours)',
    shortName: 'BCA Honours',
    category: 'Computer Applications',
    description: 'Modern 4-Year Honours degree aligned with National Education Policy (NEP 2020) and 3-Year standard degree.',
    totalSemesters: 8,
    iconName: 'Code',
    specializations: [
      {
        id: 'bca-honours',
        name: 'BCA (4-Year Honours with Research)',
        shortName: '4-Year Honours',
        description: 'Advanced Cloud Computing, AI Architectures, Full-Semester Industry Internship, and Honours Dissertation.',
        badge: 'NEP 2020 Track'
      },
      {
        id: 'bca-general',
        name: 'BCA (3-Year Standard Degree)',
        shortName: '3-Year Standard',
        description: 'Full-Stack Web Development, Database Management, Python Data Science, and Capstone Project.',
        badge: 'Standard Track'
      }
    ]
  },
  {
    id: 'law',
    name: 'Law & Legal Studies (BA LLB / BBA LLB / LLB)',
    shortName: 'Law (LLB)',
    category: 'Legal Jurisprudence',
    description: 'Comprehensive legal education covering Constitutional Law, Corporate Jurisprudence, Cyber Law, and Moot Court advocacy.',
    totalSemesters: 8,
    iconName: 'Scale',
    specializations: [
      {
        id: 'ba-llb',
        name: 'B.A. LL.B. (5-Year Integrated Honours)',
        shortName: 'BA LLB',
        description: 'Humanities, Political Thought, Constitutional Jurisprudence, Criminal Law, and Human Rights.',
        badge: 'Integrated Arts & Law'
      },
      {
        id: 'bba-llb',
        name: 'B.B.A. LL.B. (5-Year Corporate Law Honours)',
        shortName: 'BBA LLB',
        description: 'Corporate Governance, Mergers & Acquisitions, Financial Regulations, Taxation, and Commercial Arbitration.',
        badge: 'Corporate Focus'
      },
      {
        id: 'llb-core',
        name: 'LL.B. (3-Year Core Professional Degree)',
        shortName: 'LLB (3-Year)',
        description: 'Intensive Law of Crimes, Civil Procedure, Law of Evidence, Drafting & Pleadings, and Moot Court Trial.',
        badge: 'Professional Bar'
      }
    ]
  },
  {
    id: 'multimedia',
    name: 'Multimedia (B.Sc Animation, VFX & Interactive Media)',
    shortName: 'Multimedia & VFX',
    category: 'Creative Arts & Media',
    description: 'Digital art, 3D modeling, visual effects, character rigging, Unreal Engine game design, and UI/UX product systems.',
    totalSemesters: 8,
    iconName: 'Palette',
    specializations: [
      {
        id: 'anim-vfx',
        name: '3D Animation & Visual Effects (VFX)',
        shortName: 'Animation & VFX',
        description: 'Character Animation, Maya/Blender 3D Modeling, Houdini FX simulation, and Nuke Compositing.',
        badge: 'VFX & Cinema'
      },
      {
        id: 'game-design',
        name: 'Game Design & Real-Time Interactive Media',
        shortName: 'Game Design',
        description: 'Unreal Engine 5 Blueprints, Unity C#, Level Design, 3D Environment Art, and VR/AR Experiences.',
        badge: 'Gaming Industry'
      },
      {
        id: 'ui-ux',
        name: 'UI/UX & Digital Product Design',
        shortName: 'UI/UX Design',
        description: 'Design Systems, User Research, Wireframing, Figma Prototyping, Usability Testing, and Micro-interactions.',
        badge: 'Product Tech'
      }
    ]
  }
];

export const DEGREE_SEMESTERS: Record<string, Semester[]> = {
  btech: [
    { number: 1, title: 'Semester 1: Engineering Physics, Calculus & C Programming', description: 'Foundational Engineering Mathematics, Physics of Semiconductors, and Structured C Algorithms.', subjectCount: 4, badge: 'Foundation', degreeId: 'btech' },
    { number: 2, title: 'Semester 2: Linear Algebra, Data Structures & Python', description: 'Matrix Algebra, OOP Principles, Discrete Structures, and Core Data Structures in C++ / Python.', subjectCount: 4, badge: 'Core Software', degreeId: 'btech' },
    { number: 3, title: 'Semester 3: OOP Java, Computer Architecture & DBMS', description: 'Computer Organization, Database Design, SQL Query Optimization, and Specialization Intros.', subjectCount: 4, badge: 'Intermediate', degreeId: 'btech' },
    { number: 4, title: 'Semester 4: Operating Systems, Theory of Computation & Algorithms', description: 'Process Scheduling, Automata Theory, Algorithm Complexity (Big-O), and Robotics/AI Basics.', subjectCount: 4, badge: 'Core Computing', degreeId: 'btech' },
    { number: 5, title: 'Semester 5: Machine Learning, Computer Networks & Microcontrollers', description: 'Supervised Learning, TCP/IP Stack, Embedded Systems, and Kinematics / Computer Vision.', subjectCount: 4, badge: 'Specialization', degreeId: 'btech' },
    { number: 6, title: 'Semester 6: Deep Learning, Cloud Native & Autonomous Systems', description: 'Neural Networks, ROS (Robot Operating System), Distributed Cloud, and IoT Edge Systems.', subjectCount: 4, badge: 'Advanced Tech', degreeId: 'btech' },
    { number: 7, title: 'Semester 7: Generative AI, Distributed Systems & Major Capstone 1', description: 'Transformers, LLM Engineering, Multi-Agent Systems, and Capstone Architecture Design.', subjectCount: 4, badge: 'Honours / Capstone', degreeId: 'btech' },
    { number: 8, title: 'Semester 8: Industry Internship, Research Paper & Final Defense', description: 'Corporate Tech Internship, Research Publication (IEEE/ACM), and Final Degree Viva-Voce.', subjectCount: 4, badge: 'Industry Immersion', degreeId: 'btech' }
  ],
  bca: [
    { number: 1, title: 'Semester 1: Computer Fundamentals, C Programming & Digital Electronics', description: 'Boolean algebra, logic gates, C structured algorithms, and office productivity.', subjectCount: 4, badge: 'Foundation', degreeId: 'bca' },
    { number: 2, title: 'Semester 2: Data Structures in C++, Discrete Math & Web Technologies', description: 'OOP concepts, Stacks, Queues, Linked Lists, Trees, HTML5, CSS3, and JavaScript.', subjectCount: 4, badge: 'Core Skills', degreeId: 'bca' },
    { number: 3, title: 'Semester 3: DBMS, Java OOP & Computer Organization', description: 'Relational databases, SQL, ER modeling, Java multithreading, and CPU architecture.', subjectCount: 4, badge: 'Intermediate', degreeId: 'bca' },
    { number: 4, title: 'Semester 4: Operating Systems, Computer Networks & Software Engineering', description: 'Process synchronization, memory management, TCP/IP, OSI model, and Agile.', subjectCount: 4, badge: 'Core Applied', degreeId: 'bca' },
    { number: 5, title: 'Semester 5: Full Stack Dev II (React), Machine Learning, Software Dev, DAA & Aptitude', description: 'React.js Web Applications, Supervised/Unsupervised ML, SDLC & Agile Engineering, Design & Analysis of Algorithms, and Campus Placement Aptitude.', subjectCount: 5, badge: 'Placement & Advanced', degreeId: 'bca' },
    { number: 6, title: 'Semester 6: AI/ML, Mobile App Dev & Degree Capstone', description: 'Machine Learning fundamentals, Android/React Native, Cloud Native & 3-Year Defense.', subjectCount: 4, badge: 'Core Degree', degreeId: 'bca' },
    { number: 7, title: 'Semester 7: Cloud Computing, Advanced AI & Major Project Phase 1', description: 'NEP 2020 4-Year Honours Track: Distributed Infrastructure, Deep Learning, and Major Project.', subjectCount: 4, badge: 'NEP 2020 Honours', degreeId: 'bca' },
    { number: 8, title: 'Semester 8: Industry Internship, Research Project & Honours Thesis', description: 'NEP 2020 4-Year Honours Track: Full-semester Industry Internship and Research Dissertation.', subjectCount: 4, badge: 'Research Thesis', degreeId: 'bca' }
  ],
  law: [
    { number: 1, title: 'Semester 1: Legal Methods, Law of Torts & Consumer Protection', description: 'Introduction to Legal Systems, Precedents, Torts Liability, and Motor Vehicle claims.', subjectCount: 4, badge: 'Legal Foundation', degreeId: 'law' },
    { number: 2, title: 'Semester 2: Law of Contracts, Constitutional Law I & Family Law', description: 'Contract formation, Fundamental Rights, Directive Principles, and Personal Laws.', subjectCount: 4, badge: 'Core Jurisprudence', degreeId: 'law' },
    { number: 3, title: 'Semester 3: Constitutional Law II, Criminal Law I (IPC) & Property Law', description: 'Union & State Executive, General Principles of Crime, Homicide, and Transfer of Property.', subjectCount: 4, badge: 'Core Laws', degreeId: 'law' },
    { number: 4, title: 'Semester 4: Criminal Law II (CrPC), Law of Evidence & Jurisprudence', description: 'Bail, Trial procedures, Admissibility of Evidence, and Legal Philosophy schools.', subjectCount: 4, badge: 'Procedural Law', degreeId: 'law' },
    { number: 5, title: 'Semester 5: Corporate Law, Intellectual Property Rights (IPR) & Cyber Law', description: 'Company incorporation, Securities, Patents/Copyrights/Trademarks, and IT Act 2000.', subjectCount: 4, badge: 'Commercial & Tech Law', degreeId: 'law' },
    { number: 6, title: 'Semester 6: Civil Procedure Code (CPC), Arbitration & Taxation Law', description: 'Suits, Injunctions, Alternative Dispute Resolution (ADR), GST, and Direct Tax code.', subjectCount: 4, badge: 'Advocacy & Tax', degreeId: 'law' },
    { number: 7, title: 'Semester 7: International Law, Environmental Law & Banking Law', description: 'UN Conventions, Treaties, Pollution Control statutes, and Negotiable Instruments Act.', subjectCount: 4, badge: 'Specialized Law', degreeId: 'law' },
    { number: 8, title: 'Semester 8: Moot Court Exercise, Internship & Professional Ethics', description: 'Courtroom simulations, Memorial drafting, Bar Council ethics, and Legal Aid clinic.', subjectCount: 4, badge: 'Court Practice', degreeId: 'law' }
  ],
  multimedia: [
    { number: 1, title: 'Semester 1: Fundamentals of Art, Color Theory & Digital 2D Design', description: 'Anatomy drawing, perspective, color harmonies, Adobe Photoshop, and Illustrator vectors.', subjectCount: 4, badge: 'Design Basics', degreeId: 'multimedia' },
    { number: 2, title: 'Semester 2: 2D Animation, Storyboarding & Audio Production', description: '12 Principles of Animation, Adobe Animate, Storyboard layout, and Sound design.', subjectCount: 4, badge: '2D & Sound', degreeId: 'multimedia' },
    { number: 3, title: 'Semester 3: 3D Modeling, Texturing & Digital Sculpting', description: 'Autodesk Maya / Blender polygonal modeling, UV Unwrapping, and ZBrush detailing.', subjectCount: 4, badge: '3D Art Assets', degreeId: 'multimedia' },
    { number: 4, title: 'Semester 4: 3D Lighting, Rigging & Character Animation', description: 'Skeleton rigging, skin weights, PBR shading, Arnold rendering, and Walk cycles.', subjectCount: 4, badge: 'Animation Craft', degreeId: 'multimedia' },
    { number: 5, title: 'Semester 5: VFX Compositing, Dynamics & UI/UX Product Design', description: 'Green-screen keying, After Effects / Nuke, Figma prototyping, and Particle dynamics.', subjectCount: 4, badge: 'VFX & UI/UX', degreeId: 'multimedia' },
    { number: 6, title: 'Semester 6: Game Engines (Unreal / Unity), Interactive Media & AR', description: 'Real-time level design, Lighting in Unreal Engine 5, C# / Blueprints, and AR filters.', subjectCount: 4, badge: 'Interactive Gaming', degreeId: 'multimedia' },
    { number: 7, title: 'Semester 7: Motion Graphics, Virtual Production & Capstone Project 1', description: 'Cinema 4D broadcast motion design, LED Wall virtual production, and Showreel demo.', subjectCount: 4, badge: 'Showreel Dev', degreeId: 'multimedia' },
    { number: 8, title: 'Semester 8: Studio Internship, Professional Showreel & Final Defense', description: 'Full-time Animation/VFX/Game Studio Internship and Final Industry Portfolio Review.', subjectCount: 4, badge: 'Industry Placement', degreeId: 'multimedia' }
  ]
};
