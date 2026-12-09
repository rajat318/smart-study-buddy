import { Degree, Semester, Subject, Note, Resource, CareerRoadmap } from '../types';

/**
 * ===================================================================
 * 1. DEGREES & SPECIALIZATIONS MASTER CATALOG
 * ===================================================================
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

/**
 * ===================================================================
 * 2. SEMESTERS STRUCTURE GENERATOR
 * ===================================================================
 */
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

/**
 * ===================================================================
 * 3. MASTER ALL-DEGREES SUBJECTS CATALOG
 * ===================================================================
 */
export const ALL_SUBJECTS: Subject[] = [
  // -------------------------------------------------------------
  // B.TECH SUBJECTS
  // -------------------------------------------------------------
  {
    id: 'bt-101',
    code: 'CS101',
    name: 'Structured Problem Solving with C & Linux',
    degreeId: 'btech',
    specializationId: 'all',
    semester: 1,
    description: 'Pointers, Dynamic Memory, Recursion, Bitwise Operations, and GCC toolchain on Linux.',
    credits: 4,
    topics: ['Pointers & Memory Layout', 'Dynamic Allocation (malloc/calloc)', 'Structs & Unions', 'File I/O & Bitwise Manipulation'],
    notesCount: 8,
    pyqCount: 4,
    iconName: 'Code'
  },
  {
    id: 'bt-102',
    code: 'MA101',
    name: 'Engineering Mathematics I (Calculus & Linear Algebra)',
    degreeId: 'btech',
    specializationId: 'all',
    semester: 1,
    description: 'Multivariable Calculus, Eigenvalues, Vector Spaces, Matrix Transformations, and Taylor Series.',
    credits: 4,
    topics: ['Matrix Rank & System of Equations', 'Eigenvalues & Diagonalization', 'Partial Derivatives', 'Multiple Integrals'],
    notesCount: 6,
    pyqCount: 5,
    iconName: 'Binary'
  },
  {
    id: 'bt-201',
    code: 'CS201',
    name: 'Advanced Data Structures & C++ STL',
    degreeId: 'btech',
    specializationId: 'all',
    semester: 2,
    description: 'Self-Balancing Trees (AVL/Red-Black), Heaps, Graphs (Dijkstra/Floyd), and C++ Standard Template Library.',
    credits: 4,
    topics: ['AVL Trees & Rotations', 'Min/Max Heaps & Priority Queues', 'Graph Traversals (BFS/DFS)', 'Disjoint Set Union (DSU)'],
    notesCount: 9,
    pyqCount: 6,
    iconName: 'Layers'
  },
  {
    id: 'bt-301',
    code: 'CS301',
    name: 'Design & Analysis of Algorithms',
    degreeId: 'btech',
    specializationId: 'all',
    semester: 3,
    description: 'Dynamic Programming, Greedy Paradigms, Divide & Conquer, Backtracking, and NP-Completeness.',
    credits: 4,
    topics: ['Asymptotic Complexity & Master Theorem', 'Dynamic Programming Patterns', 'Greedy & Graph Algorithms', 'P vs NP & Reductions'],
    notesCount: 10,
    pyqCount: 7,
    iconName: 'BrainCircuit'
  },
  {
    id: 'bt-302',
    code: 'AI301',
    name: 'Artificial Intelligence Principles & Search Algorithms',
    degreeId: 'btech',
    specializationId: 'aiml',
    semester: 3,
    description: 'A* Search, Minimax with Alpha-Beta Pruning, Knowledge Representation, and First-Order Logic.',
    credits: 4,
    topics: ['Informed & Uninformed Search (A*, IDA*)', 'Adversarial Games & Alpha-Beta Pruning', 'Constraint Satisfaction Problems (CSP)', 'First-Order Predicate Logic'],
    notesCount: 7,
    pyqCount: 4,
    iconName: 'Sparkles'
  },
  {
    id: 'bt-303',
    code: 'ROB301',
    name: 'Introduction to Robotics & Kinematics',
    degreeId: 'btech',
    specializationId: 'ai-robotics',
    semester: 3,
    description: 'Forward and Inverse Kinematics, Denavit-Hartenberg (DH) Parameters, Actuators, and PWM Controllers.',
    credits: 4,
    topics: ['DH Parameters & Transformation Matrices', 'Forward/Inverse Kinematics', 'DC Motor & Servo Control', 'Sensors & Encoders'],
    notesCount: 6,
    pyqCount: 3,
    iconName: 'Bot'
  },
  {
    id: 'bt-304',
    code: 'ME301',
    name: 'Applied Thermodynamics & Thermal Systems',
    degreeId: 'btech',
    specializationId: 'mech-core',
    semester: 3,
    description: 'First and Second Laws of Thermodynamics, Entropy, Rankine/Brayton Cycles, and Heat Exchangers.',
    credits: 4,
    topics: ['First Law Closed/Open Systems', 'Second Law & Carnot Theorem', 'Rankine & Gas Turbine Cycles', 'Psychrometric Charts'],
    notesCount: 5,
    pyqCount: 3,
    iconName: 'Flame'
  },
  {
    id: 'bt-401',
    code: 'CS401',
    name: 'Operating Systems & Distributed Concurrency',
    degreeId: 'btech',
    specializationId: 'all',
    semester: 4,
    description: 'Process Synchronization, Mutex/Semaphores, Virtual Memory Paging, File Systems, and Deadlock Avoidance.',
    credits: 4,
    topics: ['Peterson Algorithm & Semaphores', 'Virtual Memory & Page Replacement', 'Banker Algorithm for Deadlock', 'Linux Ext4 & Virtual File System'],
    notesCount: 8,
    pyqCount: 5,
    iconName: 'Server'
  },
  {
    id: 'bt-501',
    code: 'AI501',
    name: 'Machine Learning: Algorithms & Statistical Models',
    degreeId: 'btech',
    specializationId: 'aiml',
    semester: 5,
    description: 'Linear/Logistic Regression, SVMs, Decision Trees, Random Forests, Gradient Boosting (XGBoost), and PCA.',
    credits: 4,
    topics: ['Loss Functions & Gradient Descent', 'Support Vector Machines (Kernel Trick)', 'Ensemble Methods (Bagging & Boosting)', 'Dimensionality Reduction (PCA & t-SNE)'],
    notesCount: 9,
    pyqCount: 6,
    iconName: 'Cpu'
  },
  {
    id: 'bt-502',
    code: 'ROB501',
    name: 'Robot Operating System (ROS 2) & Sensor Fusion',
    degreeId: 'btech',
    specializationId: 'ai-robotics',
    semester: 5,
    description: 'ROS 2 Nodes, Topics, Services, Actions, Kalman Filters for Sensor Fusion, and LiDAR SLAM mapping.',
    credits: 4,
    topics: ['ROS 2 Architecture & Publishers/Subscribers', 'Extended Kalman Filter (EKF)', 'LiDAR 2D/3D Mapping (Cartographer)', 'Path Planning (Dijkstra/A* on Costmaps)'],
    notesCount: 8,
    pyqCount: 4,
    iconName: 'Radio'
  },
  {
    id: 'bt-601',
    code: 'AI601',
    name: 'Deep Learning & Neural Architectures (PyTorch)',
    degreeId: 'btech',
    specializationId: 'aiml',
    semester: 6,
    description: 'CNNs (ResNet), RNNs/LSTMs, Self-Attention, PyTorch Autograd, Batch Normalization, and GPU Acceleration.',
    credits: 4,
    topics: ['Backpropagation & Computational Graphs', 'Convolutional Architectures (ResNet/VGG)', 'Recurrent Networks & LSTMs', 'Vision Transformers (ViT)'],
    notesCount: 11,
    pyqCount: 6,
    iconName: 'BrainCircuit'
  },
  {
    id: 'bt-701',
    code: 'AI701',
    name: 'Large Language Models, RAG & Generative AI',
    degreeId: 'btech',
    specializationId: 'aiml',
    semester: 7,
    description: 'Transformer Decoder Models, Vector Databases, Prompt Engineering, LangChain, and Fine-Tuning LoRA.',
    credits: 4,
    topics: ['Scaled Dot-Product Attention', 'Retrieval-Augmented Generation (RAG)', 'Parameter-Efficient Fine-Tuning (PEFT/LoRA)', 'AI Safety & Alignment (RLHF)'],
    notesCount: 9,
    pyqCount: 4,
    iconName: 'Sparkles'
  },
  {
    id: 'bt-801',
    code: 'BT801',
    name: 'B.Tech Capstone Project Defense & Industry Immersion',
    degreeId: 'btech',
    specializationId: 'all',
    semester: 8,
    description: 'Full-semester corporate internship, production engineering delivery, and university research thesis viva.',
    credits: 12,
    topics: ['Production CI/CD Pipelines', 'System Scalability & Performance Benchmarks', 'Technical Thesis Report & IEEE Paper', 'Oral Board Viva Defense'],
    notesCount: 6,
    pyqCount: 2,
    iconName: 'GraduationCap'
  },

  // -------------------------------------------------------------
  // BCA SUBJECTS (1 TO 8)
  // -------------------------------------------------------------
  {
    id: 'sub-101',
    code: 'BCA101',
    name: 'Programming Fundamentals in C',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 1,
    description: 'Core structured programming, control flow, functions, arrays, pointers, and memory layout in C.',
    credits: 4,
    topics: ['Variables & Data Types', 'Pointers & Dynamic Allocation', 'Structures & File Handling', 'Recursion & Algorithms'],
    notesCount: 6,
    pyqCount: 4,
    iconName: 'Code'
  },
  {
    id: 'sub-102',
    code: 'BCA102',
    name: 'Digital Electronics & Computer Architecture',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 1,
    description: 'Logic gates, Boolean algebra, flip-flops, multiplexers, ALU design, and CPU instruction cycles.',
    credits: 4,
    topics: ['Logic Gates & Karnaugh Maps', 'Combinational & Sequential Circuits', 'Instruction Cycle & Registers', 'Memory Hierarchy & Cache'],
    notesCount: 5,
    pyqCount: 3,
    iconName: 'Cpu'
  },
  {
    id: 'sub-201',
    code: 'BCA201',
    name: 'Data Structures & Algorithms in C++',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 2,
    description: 'Arrays, Linked Lists, Stacks, Queues, Binary Trees, BSTs, Graph Traversals, and Big-O Analysis.',
    credits: 4,
    topics: ['Stacks & Queues Implementation', 'Singly & Doubly Linked Lists', 'Binary Search Trees (BST)', 'Graph Algorithms (BFS/DFS)'],
    notesCount: 8,
    pyqCount: 6,
    iconName: 'Database'
  },
  {
    id: 'sub-301',
    code: 'BCA301',
    name: 'Object-Oriented Programming with Java',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 3,
    description: 'Java classes, inheritance, polymorphism, abstract classes, interfaces, multithreading, and collections framework.',
    credits: 4,
    topics: ['Class & Object Lifecycle', 'Inheritance & Polymorphism', 'Exception Handling', 'Multithreading & Synchronization'],
    notesCount: 7,
    pyqCount: 5,
    iconName: 'FileCode'
  },
  {
    id: 'sub-302',
    code: 'BCA302',
    name: 'Database Management Systems (DBMS) & SQL',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 3,
    description: 'Relational data models, ER diagrams, Normalization (1NF to BCNF), SQL queries, transactions, and ACID.',
    credits: 4,
    topics: ['ER Diagram & Schema Design', 'SQL Joins, Views & Stored Procedures', 'Normalization & Functional Dependencies', 'ACID Properties & Concurrency'],
    notesCount: 9,
    pyqCount: 5,
    iconName: 'Database'
  },
  {
    id: 'sub-401',
    code: 'BCA401',
    name: 'Operating Systems Concepts & Linux',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 4,
    description: 'Processes, CPU Scheduling, Synchronization, Deadlocks, Memory Management, and Shell Scripting.',
    credits: 4,
    topics: ['CPU Scheduling (FCFS, SJF, RR)', 'Process Synchronization & Semaphores', 'Deadlock Detection & Banker Algorithm', 'Virtual Memory & Page Replacement'],
    notesCount: 8,
    pyqCount: 5,
    iconName: 'Terminal'
  },
  {
    id: 'sub-501',
    code: 'BCA501',
    name: 'Full Stack Development II (React.js & Modern Web)',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 5,
    description: 'Modern React.js fundamentals, Component hierarchy, JSX, Virtual DOM, Hooks (useState, useEffect, useContext, useReducer, Custom Hooks), State Management, React Router SPA navigation, REST API integration with Axios/Fetch, and frontend build workflows with Vite.',
    credits: 4,
    topics: [
      'React Architecture & Virtual DOM vs Real DOM',
      'Components, Props, JSX & Conditional Rendering',
      'React Hooks (useState, useEffect, useRef, useMemo, useCallback)',
      'Global State Management (Context API & Redux Toolkit)',
      'React Router v6 Navigation & Dynamic Routing',
      'Asynchronous REST API Integration & Axios Interceptors',
      'Forms, Validation & Modern UI Styling (Tailwind CSS)'
    ],
    notesCount: 8,
    pyqCount: 5,
    iconName: 'Globe'
  },
  {
    id: 'sub-502',
    code: 'BCA502',
    name: 'Machine Learning',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 5,
    description: 'Supervised and unsupervised learning paradigms, feature engineering, regression models, classification techniques, Decision Trees, Random Forests, Support Vector Machines (SVM), K-Means Clustering, dimensionality reduction, model evaluation metrics, and practical Scikit-Learn pipelines.',
    credits: 4,
    topics: [
      'Machine Learning Taxonomy & Pipeline Workflow',
      'Supervised Learning: Linear & Polynomial Regression',
      'Classification Algorithms: Logistic Regression, KNN & Naive Bayes',
      'Tree-based Models: Decision Trees, Random Forests & Gradient Boosting',
      'Unsupervised Learning: K-Means Clustering & Hierarchical Clustering',
      'Dimensionality Reduction (PCA) & Feature Scaling',
      'Model Performance Metrics (Confusion Matrix, Precision, Recall, F1-Score, ROC-AUC)'
    ],
    notesCount: 9,
    pyqCount: 6,
    iconName: 'Cpu'
  },
  {
    id: 'sub-503',
    code: 'BCA503',
    name: 'Software Development & Engineering',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 5,
    description: 'Software Development Life Cycle (SDLC) models, Agile & Scrum methodologies, Software Requirements Specification (SRS), Object-Oriented Analysis & UML modeling, Architectural Design Patterns, Software Testing & Quality Assurance (QA), and Version Control (Git) & DevOps fundamentals.',
    credits: 4,
    topics: [
      'SDLC Process Models (Agile, Scrum, Kanban, Spiral, Waterfall)',
      'Requirement Engineering, User Stories & SRS Documentation',
      'Unified Modeling Language (UML: Use Case, Class, Sequence & Activity Diagrams)',
      'Software Architecture & Design Patterns (MVC, Singleton, Factory, Observer)',
      'Software Verification & Validation (Unit, Integration, System & Acceptance Testing)',
      'Software Quality Metrics, Code Refactoring & Clean Code Principles',
      'Git Version Control, CI/CD Automated Pipelines & Release Management'
    ],
    notesCount: 7,
    pyqCount: 4,
    iconName: 'Layers'
  },
  {
    id: 'sub-504',
    code: 'BCA504',
    name: 'Design and Analysis of Algorithms (DAA)',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 5,
    description: 'Algorithmic efficiency and asymptotic notations (Big-O, Omega, Theta), recurrence relations and Master Theorem, Divide and Conquer paradigms, Greedy algorithms, Dynamic Programming, Graph traversal algorithms (BFS, DFS, Dijkstra, Bellman-Ford, Prim, Kruskal), Backtracking, Branch and Bound, and introduction to NP-Completeness.',
    credits: 4,
    topics: [
      'Asymptotic Analysis & Recurrence Relations (Master Theorem & Recursion Trees)',
      'Divide and Conquer (Merge Sort, Quick Sort, Binary Search & Strassen Matrix Multiplication)',
      'Greedy Strategy (Fractional Knapsack, Huffman Coding, Job Sequencing & MST Algorithms)',
      'Dynamic Programming (0/1 Knapsack, Longest Common Subsequence (LCS), Matrix Chain Multiplication)',
      'Graph Algorithms (BFS/DFS, Shortest Paths Dijkstra & Floyd-Warshall, Topological Sort)',
      'Backtracking (N-Queens, Subset Sum, Graph Coloring) & Branch and Bound',
      'Complexity Classes: P, NP, NP-Complete & NP-Hard Foundations'
    ],
    notesCount: 10,
    pyqCount: 7,
    iconName: 'Binary'
  },
  {
    id: 'sub-505',
    code: 'BCA505',
    name: 'Quantitative Aptitude, Logical Reasoning & Soft Skills',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 5,
    description: 'Comprehensive campus placement and competitive exam preparation covering Quantitative Aptitude, Logical & Analytical Reasoning, Data Interpretation, Verbal Ability, Business Communication, Technical Resume Writing, Group Discussion strategies, and HR/Technical Interview skills.',
    credits: 2,
    topics: [
      'Quantitative Aptitude I (Percentages, Profit & Loss, Simple & Compound Interest, Ratio & Proportion)',
      'Quantitative Aptitude II (Time & Work, Pipes & Cisterns, Speed, Time & Distance, Trains & Boats)',
      'Logical Reasoning (Puzzles, Blood Relations, Direction Sense, Coding-Decoding, Syllogisms & Seating Arrangement)',
      'Data Interpretation (Bar Graphs, Line Charts, Pie Charts & Tabular Analysis)',
      'Verbal Ability & Grammar (Reading Comprehension, Sentence Correction, Para Jumbles & Vocabulary)',
      'Interview Readiness: ATS Resume Building, Group Discussion Techniques & Behavioral HR Q&A'
    ],
    notesCount: 8,
    pyqCount: 6,
    iconName: 'Sparkles'
  },
  {
    id: 'sub-601',
    code: 'BCA601',
    name: 'Full-Stack Web Development & Cloud Deployment',
    degreeId: 'bca',
    specializationId: 'all',
    semester: 6,
    description: 'MERN stack (React, Node.js, Express, MongoDB), REST APIs, JWT authentication, Docker, and Cloud CI/CD.',
    credits: 4,
    topics: ['React Hooks & State Management', 'Node.js & Express REST APIs', 'MongoDB Aggregation Pipelines', 'JWT Authentication & Cloud Deployment'],
    notesCount: 8,
    pyqCount: 4,
    iconName: 'Globe'
  },
  {
    id: 'sub-701',
    code: 'BCA701',
    name: 'Cloud Computing & Distributed Systems',
    degreeId: 'bca',
    specializationId: 'bca-honours',
    semester: 7,
    description: 'Enterprise Cloud Architecture, Kubernetes Cluster Orchestration, Distributed Consensus, and Serverless Systems.',
    credits: 4,
    topics: ['Distributed Systems & CAP Theorem', 'Kubernetes Architecture & Helm', 'Microservices vs Monoliths', 'Serverless & Cloud Function Triggers'],
    notesCount: 7,
    pyqCount: 4,
    iconName: 'Cloud'
  },
  {
    id: 'sub-702',
    code: 'BCA702',
    name: 'Advanced Artificial Intelligence & Deep Learning',
    degreeId: 'bca',
    specializationId: 'bca-honours',
    semester: 7,
    description: 'Deep Neural Networks (CNNs, Transformers), Generative AI, Retrieval-Augmented Generation (RAG), and PyTorch.',
    credits: 4,
    topics: ['Convolutional Neural Networks (CNNs)', 'Transformers & Attention Mechanisms', 'Large Language Models & Prompt Engineering', 'RAG & Vector Embeddings'],
    notesCount: 8,
    pyqCount: 5,
    iconName: 'BrainCircuit'
  },
  {
    id: 'sub-801',
    code: 'BCA801',
    name: 'Industry Internship & Cloud Deployment',
    degreeId: 'bca',
    specializationId: 'bca-honours',
    semester: 8,
    description: 'Full-semester industry immersion with tech firms, production software delivery, Agile sprints, and CI/CD pipelines.',
    credits: 10,
    topics: ['Industry Agile Sprint Delivery', 'Production CI/CD Pipelines & Testing', 'Software Observability & Monitoring', 'Final Corporate Review'],
    notesCount: 5,
    pyqCount: 2,
    iconName: 'Building2'
  },
  {
    id: 'sub-802',
    code: 'BCA802',
    name: 'Research Project / Honours Thesis & Viva',
    degreeId: 'bca',
    specializationId: 'bca-honours',
    semester: 8,
    description: 'Academic Honours Dissertation, Empirical Benchmarking, Research Paper Publication, and External Viva-Voce.',
    credits: 8,
    topics: ['Honours Dissertation Report', 'Empirical Benchmarking & Metrics', 'Research Publication Guidelines (IEEE/ACM)', 'External Viva Voce Defense'],
    notesCount: 6,
    pyqCount: 3,
    iconName: 'GraduationCap'
  },

  // -------------------------------------------------------------
  // LAW SUBJECTS (BA LLB / BBA LLB / LLB)
  // -------------------------------------------------------------
  {
    id: 'law-101',
    code: 'LAW101',
    name: 'Legal Methods, Research & Jurisprudence',
    degreeId: 'law',
    specializationId: 'all',
    semester: 1,
    description: 'Nature of Law, Hierarchy of Courts, Judicial Precedents, Ratio Decidendi, and Legal Citation standards.',
    credits: 4,
    topics: ['Sources of Law (Custom, Precedent, Legislation)', 'Doctrine of Stare Decisis', 'Statutory Interpretation Rules', 'Legal Research Methodologies'],
    notesCount: 7,
    pyqCount: 4,
    iconName: 'BookOpen'
  },
  {
    id: 'law-102',
    code: 'LAW102',
    name: 'Law of Torts & Consumer Protection Act 2019',
    degreeId: 'law',
    specializationId: 'all',
    semester: 1,
    description: 'Negligence, Nuisance, Defamation, Strict & Absolute Liability (Rylands v. Fletcher), and Consumer Redressal.',
    credits: 4,
    topics: ['Tortious Liability vs Contract Breach', 'Strict & Absolute Liability Doctrine', 'Defamation (Libel & Slander)', 'Consumer Dispute Redressal Commissions'],
    notesCount: 6,
    pyqCount: 4,
    iconName: 'ShieldAlert'
  },
  {
    id: 'law-201',
    code: 'LAW201',
    name: 'Constitutional Law of India - I (Fundamental Rights)',
    degreeId: 'law',
    specializationId: 'all',
    semester: 2,
    description: 'Preamble, Fundamental Rights (Articles 12 to 35), Writs (Habeas Corpus, Mandamus, Certiorari), and Judicial Review.',
    credits: 4,
    topics: ['Article 14 & Reasonable Classification', 'Article 19 Freedoms & Reasonable Restrictions', 'Article 21 Right to Life & Due Process', 'Writ Jurisdiction under Articles 32 & 226'],
    notesCount: 9,
    pyqCount: 6,
    iconName: 'Scale'
  },
  {
    id: 'law-301',
    code: 'LAW301',
    name: 'Criminal Law - I (Indian Penal Code / BNS)',
    degreeId: 'law',
    specializationId: 'all',
    semester: 3,
    description: 'Mens Rea, General Exceptions (Self-Defense, Insanity), Culpable Homicide vs Murder, and Offences against Property.',
    credits: 4,
    topics: ['Elements of Crime: Actus Reus & Mens Rea', 'General Exceptions (Section 76-106)', 'Culpable Homicide vs Murder (Sec 299 vs 300)', 'Theft, Extortion, Robbery & Dacoity'],
    notesCount: 8,
    pyqCount: 5,
    iconName: 'Gavel'
  },
  {
    id: 'law-401',
    code: 'LAW401',
    name: 'Law of Evidence & Forensic Examination',
    degreeId: 'law',
    specializationId: 'all',
    semester: 4,
    description: 'Relevancy of Facts, Admissions & Confessions, Dying Declarations, Burden of Proof, and Electronic Evidence Sec 65B.',
    credits: 4,
    topics: ['Relevancy vs Admissibility of Evidence', 'Dying Declarations (Section 32)', 'Burden of Proof & Presumptions', 'Electronic Records Certification (Sec 65B)'],
    notesCount: 8,
    pyqCount: 5,
    iconName: 'Search'
  },
  {
    id: 'law-501',
    code: 'LAW501',
    name: 'Corporate & Company Law (Companies Act 2013)',
    degreeId: 'law',
    specializationId: 'bba-llb',
    semester: 5,
    description: 'Corporate Personality (Lifting the Veil), Memorandum & Articles, Board of Directors, CSR, and Mergers.',
    credits: 4,
    topics: ['Salomon Principle & Lifting Corporate Veil', 'Doctrine of Ultra Vires & Indoor Management', 'Director Duties & Independent Directors', 'Oppression & Mismanagement (NCLT)'],
    notesCount: 7,
    pyqCount: 4,
    iconName: 'Briefcase'
  },
  {
    id: 'law-601',
    code: 'LAW601',
    name: 'Cyber Law, IT Act 2000 & Digital Data Privacy',
    degreeId: 'law',
    specializationId: 'all',
    semester: 6,
    description: 'Digital Signatures, Cyber Crimes (Hacking, Identity Theft, Deepfakes), Intermediary Liability, and DPDP Act.',
    credits: 4,
    topics: ['Information Technology Act 2000 Structure', 'Cyber Offences (Sec 66 to 72)', 'Intermediary Due Diligence (Sec 79)', 'Digital Personal Data Protection Act 2023'],
    notesCount: 8,
    pyqCount: 4,
    iconName: 'ShieldCheck'
  },
  {
    id: 'law-801',
    code: 'LAW801',
    name: 'Moot Court Exercises, Trial Advocacy & Legal Ethics',
    degreeId: 'law',
    specializationId: 'all',
    semester: 8,
    description: 'Memorial drafting, Oral Courtroom Arguments, Examination of Witnesses, and Bar Council of India Ethical Rules.',
    credits: 8,
    topics: ['Moot Court Memorial Drafting', 'Courtroom Oral Presentation & Demeanor', 'Client Counseling & Negotiation', 'Bar Council Standards of Conduct'],
    notesCount: 6,
    pyqCount: 3,
    iconName: 'Scale'
  },

  // -------------------------------------------------------------
  // MULTIMEDIA SUBJECTS (ANIMATION, VFX, GAME DESIGN, UI/UX)
  // -------------------------------------------------------------
  {
    id: 'mm-101',
    code: 'MM101',
    name: 'Visual Storytelling, Anatomy Drawing & Color Theory',
    degreeId: 'multimedia',
    specializationId: 'all',
    semester: 1,
    description: 'Human gesture drawing, 1-2-3 point perspective, color harmonies, mood palettes, and character thumbnailing.',
    credits: 4,
    topics: ['Human Figure Anatomy & Proportions', 'Perspective Grids & Spatial Depth', 'Color Psychology & Lighting Gamuts', 'Thumbnailing & Visual Composition'],
    notesCount: 6,
    pyqCount: 3,
    iconName: 'Palette'
  },
  {
    id: 'mm-201',
    code: 'MM201',
    name: '2D Digital Animation & 12 Classic Principles',
    degreeId: 'multimedia',
    specializationId: 'anim-vfx',
    semester: 2,
    description: 'Squash & Stretch, Anticipation, Timing, Keyframes, In-betweens, and Digital Rigging in Adobe Animate/Toon Boom.',
    credits: 4,
    topics: ['The 12 Disney Principles of Animation', 'Keyframing, Breakdowns & In-betweens', 'Lip-Sync & Phoneme Animation', 'Walk and Run Cycles'],
    notesCount: 7,
    pyqCount: 4,
    iconName: 'Sparkles'
  },
  {
    id: 'mm-301',
    code: 'MM301',
    name: '3D Polygonal Modeling & Digital Sculpting (Maya/ZBrush)',
    degreeId: 'multimedia',
    specializationId: 'all',
    semester: 3,
    description: 'Topology, Edge Loops, Hard-Surface modeling, Sub-D smoothing, UV Seam unwrapping, and ZBrush Dynamesh.',
    credits: 4,
    topics: ['Topology & Quad-based Edge Flow', 'Hard Surface vs Organic Modeling', 'UV Unwrapping & UDIM Management', 'Digital Sculpting & High-to-Low Poly Baking'],
    notesCount: 8,
    pyqCount: 4,
    iconName: 'Box'
  },
  {
    id: 'mm-401',
    code: 'MM401',
    name: 'Character Rigging, PBR Shading & Lighting (Arnold)',
    degreeId: 'multimedia',
    specializationId: 'anim-vfx',
    semester: 4,
    description: 'Joint hierarchies, IK/FK blending, Skin Weight painting, Physically Based Rendering (PBR), and Studio 3-Point Lighting.',
    credits: 4,
    topics: ['Skeleton Hierarchy & Orient Joint Axes', 'IK/FK Arms & Legs Controls', 'Skin Weight Painting & Blendshapes', 'Arnold PBR Materials (Roughness, Metallic, Specular)'],
    notesCount: 7,
    pyqCount: 3,
    iconName: 'Sun'
  },
  {
    id: 'mm-501',
    code: 'MM501',
    name: 'UI/UX Design Systems & Micro-Interactions (Figma)',
    degreeId: 'multimedia',
    specializationId: 'ui-ux',
    semester: 5,
    description: 'Design Tokens, Auto Layout, Component Variants, User Journey Mapping, Wireframes, and Usability Testing.',
    credits: 4,
    topics: ['Atomic Design & Figma Tokens', 'Auto Layout, Constraints & Grids', 'Interactive Micro-animations & Smart Animate', 'Usability Testing & Heuristic Evaluation'],
    notesCount: 9,
    pyqCount: 5,
    iconName: 'Layout'
  },
  {
    id: 'mm-601',
    code: 'MM601',
    name: 'Real-Time Game Development in Unreal Engine 5',
    degreeId: 'multimedia',
    specializationId: 'game-design',
    semester: 6,
    description: 'Lumen dynamic global illumination, Nanite virtualized geometry, Blueprints visual scripting, and Physics colliders.',
    credits: 4,
    topics: ['Unreal Engine 5 Interface & Lumen Lighting', 'Nanite Mesh Optimization', 'Blueprints Gameplay Logic & Triggers', 'Level Design & Material Shaders'],
    notesCount: 8,
    pyqCount: 4,
    iconName: 'Gamepad2'
  },
  {
    id: 'mm-801',
    code: 'MM801',
    name: 'Production Showreel, Studio Internship & Portfolio Viva',
    degreeId: 'multimedia',
    specializationId: 'all',
    semester: 8,
    description: 'Professional cinematic showreel composition, breakdown passes, studio internship, and creative agency review.',
    credits: 10,
    topics: ['Showreel Editing & Music Pacing', 'Shot Breakdowns (Wireframe, Normal, Beauty)', 'ArtStation & Behance Portfolio Presentation', 'Industry Jury Viva Defense'],
    notesCount: 5,
    pyqCount: 2,
    iconName: 'Video'
  }
];

/**
 * ===================================================================
 * 4. NOTES & STUDY MATERIALS
 * ===================================================================
 */
export const ALL_NOTES: Note[] = [
  {
    id: 'note-1',
    title: 'C++ Dynamic Memory, Smart Pointers & Move Semantics',
    subjectId: 'sub-201',
    subjectName: 'Data Structures & Algorithms in C++',
    degreeId: 'bca',
    semester: 2,
    topic: 'Memory Management in C++',
    content: `## C++ Dynamic Memory Management & Smart Pointers

Understanding how stack and heap allocations behave is essential for writing leak-free C++ programs.

### 1. Stack vs. Heap Allocation

| Feature | Stack Memory | Heap Memory |
| --- | --- | --- |
| **Allocation** | Automatic (compiler-managed) | Manual / smart pointer managed |
| **Speed** | Very fast (pointer increment) | Slower (free-list lookup) |
| **Lifetime** | Scoped to function block | Persists until released or smart pointer drops |

### 2. RAII (Resource Acquisition Is Initialization)

In modern C++, dynamically allocated resources (memory, file handles, mutexes) should be owned by stack objects whose destructors automatically release them when leaving scope.

### 3. Smart Pointers in \`<memory>\`

- **\`std::unique_ptr<T>\`**: Exclusive single ownership; non-copyable and lightweight (move-only via \`std::move\`).
- **\`std::shared_ptr<T>\`**: Shared ownership using an atomic reference counter.
- **\`std::weak_ptr<T>\`**: Non-owning observer that breaks cyclic \`shared_ptr\` references.

\`\`\`cpp
#include <memory>

struct Node {
  int val;
  explicit Node(int v) : val(v) {}
};

int main() {
  auto head = std::make_unique<Node>(10);
  auto sharedNode = std::make_shared<Node>(20);
  std::weak_ptr<Node> observer = sharedNode;
  return 0;
}
\`\`\``,
    fileType: 'markdown',
    summary: 'Comprehensive notes explaining Stack vs Heap, RAII design pattern, unique_ptr, shared_ptr, and circular reference solutions with weak_ptr.',
    flashcards: [
      { id: 'f1', front: 'What is RAII in C++?', back: 'Resource Acquisition Is Initialization: Binding resource lifecycle to object lifespan so destructors free memory automatically.' },
      { id: 'f2', front: 'Why cannot std::unique_ptr be copied?', back: 'Because it enforces strictly single/exclusive ownership of the underlying raw pointer.' }
    ],
    likes: 0,
    authorName: 'Prof. Ananya Sharma',
    isVerified: true,
    createdAt: '2026-07-15'
  },
  {
    id: 'note-bt-1',
    title: 'A* Search Algorithm & Admissible Heuristics in AI',
    subjectId: 'bt-302',
    subjectName: 'Artificial Intelligence Principles & Search Algorithms',
    degreeId: 'btech',
    specializationId: 'aiml',
    semester: 3,
    topic: 'Informed Search & Heuristics',
    content: `## A* Search Algorithm & Heuristic Optimality

A* combines exact path cost from the start state with an informed heuristic estimate toward the goal.

### 1. Cost Evaluation Function

\`\`\`text
f(n) = g(n) + h(n)
\`\`\`

- **\`g(n)\`**: Exact path cost accumulated from the start node to node \`n\`.
- **\`h(n)\`**: Estimated heuristic cost from node \`n\` to the nearest goal state.
- **\`f(n)\`**: Total estimated cost of the cheapest solution passing through \`n\`.

### 2. Admissibility & Consistency

- **Admissible Heuristic**: Never overestimates the true minimal cost to reach the goal: \`h(n) <= h*(n)\`.
- **Consistent (Monotone) Heuristic**: Satisfies triangle inequality \`h(n) <= c(n, a, n') + h(n')\`.

> **Optimality Guarantee:** If \`h(n)\` is admissible, Tree-Search A* is optimal. If \`h(n)\` is consistent, Graph-Search A* expands nodes in non-decreasing \`f(n)\` order and is guaranteed optimal.`,
    fileType: 'markdown',
    summary: 'Mathematical breakdown of f(n) = g(n) + h(n), admissibility condition h(n) <= h*(n), consistency proof, and step-by-step priority queue algorithm.',
    flashcards: [
      { id: 'f3', front: 'What makes an AI heuristic admissible?', back: 'It never overestimates the actual minimal cost to reach the goal state (h(n) <= h*(n)).' }
    ],
    likes: 0,
    authorName: 'Dr. Vivek Menon (B.Tech AI Chair)',
    isVerified: true,
    createdAt: '2026-08-02'
  },
  {
    id: 'note-law-1',
    title: 'Constitutional Law: Doctrine of Basic Structure & Judicial Review',
    subjectId: 'law-201',
    subjectName: 'Constitutional Law of India - I (Fundamental Rights)',
    degreeId: 'law',
    semester: 2,
    topic: 'Basic Structure Doctrine',
    content: `## Constitutional Jurisprudence: Basic Structure & Judicial Review

### 1. *Kesavananda Bharati v. State of Kerala* (1973)

A 13-judge Supreme Court Constitution Bench held that while Parliament possesses wide constituent power under **Article 368**, it **cannot alter or destroy the Basic Structure** of the Constitution.

Core recognized features include:
- Supremacy of the Constitution
- Republican and democratic form of government
- Secular character of the Constitution
- Separation of powers among Legislature, Executive, and Judiciary
- Federalism, Rule of Law, and Independent Judicial Review (*Minerva Mills v. Union of India*, 1980)

### 2. Constitutional Writ Jurisdiction

| Forum | Constitutional Provision | Scope |
| --- | --- | --- |
| **Supreme Court** | Article 32 | Enforcement of Fundamental Rights directly |
| **High Courts** | Article 226 | Fundamental Rights and other legal rights |`,
    fileType: 'markdown',
    summary: 'Exhaustive legal breakdown of Article 368 limits, Kesavananda Bharati 13-judge bench ruling, and the non-amendable pillars of Indian Constitutional democracy.',
    flashcards: [
      { id: 'f4', front: 'Which landmark case established the Basic Structure Doctrine?', back: 'Kesavananda Bharati v. State of Kerala (1973).' }
    ],
    likes: 0,
    authorName: 'Adv. S. K. Nariman (Law Faculty)',
    isVerified: true,
    createdAt: '2026-08-05'
  },
  {
    id: 'note-mm-1',
    title: 'The 12 Principles of Animation & Physics of Squash and Stretch',
    subjectId: 'mm-201',
    subjectName: '2D Digital Animation & 12 Classic Principles',
    degreeId: 'multimedia',
    specializationId: 'anim-vfx',
    semester: 2,
    topic: 'Animation Principles',
    content: `## Core Principles of Animation: Weight, Volume & Timing

### 1. Squash and Stretch
- Communicates physical mass, rigidity, and flexibility of an animated subject.
- **Volume Preservation Rule:** An object's overall volume remains constant—when it squashes wider along the horizontal axis, it must compress proportionally along the vertical axis.

### 2. Anticipation
Prepares the viewer visually before a major action (such as crouching prior to a jump or winding an arm back before throwing), making motion readable at 24 fps.

### 3. Staging, Follow-Through & Overlapping Action
- **Staging:** Directs audience focus through silhouette clarity and camera framing.
- **Follow-Through & Overlapping Action:** Secondary elements (clothing, hair, tails) lag behind primary body momentum and settle at different frame offsets.`,
    fileType: 'markdown',
    summary: 'Step-by-step practical animation theory guide covering volume preservation during Squash & Stretch, anticipation poses, and secondary motion arcs.',
    flashcards: [
      { id: 'f5', front: 'What is the golden rule of Squash and Stretch?', back: 'The overall volume of the animated character/object must always remain constant.' }
    ],
    likes: 0,
    authorName: 'Prof. Maya Sen (Animation Studio Director)',
    isVerified: true,
    createdAt: '2026-08-08'
  },
  {
    id: 'note-bca-react',
    title: 'React.js Architecture, Hooks, State & SPA Routing',
    subjectId: 'sub-501',
    subjectName: 'Full Stack Development II (React.js & Modern Web)',
    degreeId: 'bca',
    semester: 5,
    topic: 'React Hooks & State Management',
    content: `## Modern React.js Architecture, Hooks & Routing

### 1. Virtual DOM & Reconciliation
- React maintains an in-memory component tree representation and uses **Reconciliation (React Fiber)** to compute minimal DOM mutations across state transitions.

### 2. Core React Hooks
- **\`useState(initialState)\`**: Declares reactive local state within a function component.
- **\`useEffect(callback, [deps])\`**: Synchronizes external effects (network fetches, event listeners, timers); returning a cleanup function prevents memory leaks.
- **\`useContext(MyContext)\`**: Reads shared context values without intermediate prop drilling.
- **\`useMemo\` / \`useCallback\`**: Preserves memoized derived values and stable handler identities across renders.
- **\`useReducer(reducer, initialArg)\`**: Centralizes multi-step predictable state transitions.

### 3. Declarative Client-Side Routing (React Router v7 / v6)

\`\`\`jsx
import { Routes, Route } from 'react-router-dom';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/subjects/:id" element={<SubjectView />} />
    </Routes>
  );
}
\`\`\``,
    fileType: 'markdown',
    summary: 'Comprehensive notes on React Fiber Virtual DOM, useState, useEffect lifecycle, Context API, custom hooks, and React Router navigation with JSX examples.',
    flashcards: [
      { id: 'f-rc-1', front: 'What is the Virtual DOM in React?', back: 'An in-memory lightweight representation of the actual DOM used by React to compute efficient UI updates via reconciliation.' },
      { id: 'f-rc-2', front: 'When does a useEffect cleanup function execute?', back: 'Right before the component unmounts and before the effect re-runs on dependency changes.' },
      { id: 'f-rc-3', front: 'What is the purpose of useCallback()?', back: 'To memoize a callback function instance between renders to prevent unnecessary child re-renders.' }
    ],
    likes: 0,
    authorName: 'Prof. Rajat Banerjee (Full Stack Lead)',
    isVerified: true,
    createdAt: '2026-08-10'
  },
  {
    id: 'note-bca-ml',
    title: 'Machine Learning: Supervised vs Unsupervised, Evaluation & Scikit-Learn',
    subjectId: 'sub-502',
    subjectName: 'Machine Learning',
    degreeId: 'bca',
    semester: 5,
    topic: 'Supervised Learning & Evaluation',
    content: `## Machine Learning Paradigms & Evaluation Metrics

### 1. Core Learning Paradigms
- **Supervised Learning:** Trained on labeled pairs \`(x, y)\` for **Regression** (continuous outputs) and **Classification** (discrete classes).
- **Unsupervised Learning:** Discovers latent groupings or dimensionality structure without labels (K-Means clustering, PCA).
- **Reinforcement Learning:** Agents learn sequential policies by maximizing cumulative rewards.

### 2. Core Algorithms & Evaluation Metrics

| Metric | Formula | When to Prioritize |
| --- | --- | --- |
| **Precision** | \`TP / (TP + FP)\` | When false positives carry high cost (e.g., spam filters) |
| **Recall** | \`TP / (TP + FN)\` | When missing positive cases is critical (e.g., disease screening) |
| **F1-Score** | \`2 * (P * R) / (P + R)\` | Balanced harmonic mean under class imbalance |

\`\`\`python
from sklearn.metrics import classification_report
print(classification_report(y_true, y_pred))
\`\`\``,
    fileType: 'markdown',
    summary: 'Complete breakdown of Linear/Logistic Regression, Decision Trees, SVM, Confusion Matrix metrics, and bias-variance tradeoff.',
    flashcards: [
      { id: 'f-ml-1', front: 'What is the difference between Precision and Recall?', back: 'Precision measures how many selected items are relevant (TP/(TP+FP)); Recall measures how many relevant items are selected (TP/(TP+FN)).' },
      { id: 'f-ml-2', front: 'What is the Bias-Variance Tradeoff?', back: 'High bias leads to underfitting (oversimplification); high variance leads to overfitting (noise sensitivity).' }
    ],
    likes: 0,
    authorName: 'Dr. Vivek Menon (AI/ML Faculty)',
    isVerified: true,
    createdAt: '2026-08-12'
  },
  {
    id: 'note-bca-sd',
    title: 'Software Engineering: SDLC, Agile Scrum, UML & Design Patterns',
    subjectId: 'sub-503',
    subjectName: 'Software Development & Engineering',
    degreeId: 'bca',
    semester: 5,
    topic: 'Agile SDLC & Architecture',
    content: `## Software Engineering: SDLC, UML & Design Patterns

### 1. SDLC Process Models
- **Waterfall Model:** Sequential gated phases (Requirements -> Design -> Implementation -> Verification -> Maintenance).
- **Agile & Scrum:** Time-boxed 2-4 week sprints, backlog refinement, daily standups, and iterative retrospectives.

### 2. Unified Modeling Language (UML)
- **Use Case Diagrams:** Actor goals and system boundaries.
- **Class Diagrams:** Domain entities, visibility, associations, and inheritance.
- **Sequence Diagrams:** Time-ordered method calls between collaborating components.

### 3. Gang of Four (GoF) Design Patterns
- **Creational:** \`Singleton\`, \`Factory Method\`, \`Builder\`
- **Structural:** \`Adapter\`, \`Decorator\`, \`Facade\`
- **Behavioral:** \`Observer\` (Pub/Sub events), \`Strategy\`, **MVC** separation of concerns

### 4. Software Testing Pyramid
- **Unit Testing** -> **Integration Testing** -> **System Testing** -> **User Acceptance Testing (UAT)**
- Contrast **White-box testing** (branch/statement coverage) with **Black-box testing** (Equivalence Partitioning, Boundary Value Analysis).`,
    fileType: 'markdown',
    summary: 'Essential concepts covering Agile sprint lifecycles, UML modeling, GoF design patterns (Singleton, Factory, Observer), and software testing methodologies.',
    flashcards: [
      { id: 'f-sd-1', front: 'What is the Singleton design pattern?', back: 'Ensures a class has only one instance and provides a global point of access to it.' },
      { id: 'f-sd-2', front: 'What is Boundary Value Analysis (BVA)?', back: 'A black-box testing technique that tests inputs at the extreme boundaries (min, min+1, max-1, max).' }
    ],
    likes: 0,
    authorName: 'Prof. Ananya Sharma',
    isVerified: true,
    createdAt: '2026-08-14'
  },
  {
    id: 'note-bca-daa',
    title: 'Design & Analysis of Algorithms: Master Theorem, Greedy & Dynamic Programming',
    subjectId: 'sub-504',
    subjectName: 'Design and Analysis of Algorithms (DAA)',
    degreeId: 'bca',
    semester: 5,
    topic: 'Algorithm Analysis & DP',
    content: `## Design & Analysis of Algorithms (DAA)

### 1. Asymptotic Bounds & Master Theorem

Given recurrence \`T(n) = aT(n/b) + f(n)\` where \`a >= 1, b > 1\`:
- **Case 1:** If \`f(n) = O(n^(log_b(a) - e))\`, then \`T(n) = Theta(n^(log_b(a)))\`.
- **Case 2:** If \`f(n) = Theta(n^(log_b(a)))\`, then \`T(n) = Theta(n^(log_b(a)) * log n)\`.
- **Case 3:** If \`f(n) = Omega(n^(log_b(a) + e))\`, then \`T(n) = Theta(f(n))\`.

### 2. Paradigm Comparison

| Paradigm | Core Condition | Representative Problems |
| --- | --- | --- |
| **Divide & Conquer** | Disjoint subproblems | Merge Sort \`O(n log n)\`, Quick Sort |
| **Greedy Choice** | Locally optimal choice holds globally | Fractional Knapsack, Dijkstra, Kruskal MST |
| **Dynamic Programming** | Optimal substructure + overlapping subproblems | 0/1 Knapsack, Longest Common Subsequence |`,
    fileType: 'markdown',
    summary: 'Detailed mathematical formulations for Master Theorem, recurrence relations, greedy strategies, DP state transitions, and NP-completeness proofs.',
    flashcards: [
      { id: 'f-daa-1', front: 'What are the two core properties required for Dynamic Programming?', back: '1. Optimal Substructure, 2. Overlapping Subproblems.' },
      { id: 'f-daa-2', front: 'What is the difference between 0/1 Knapsack and Fractional Knapsack?', back: 'Fractional Knapsack can be solved with a Greedy strategy (O(n log n)); 0/1 Knapsack requires Dynamic Programming (O(n*W)).' }
    ],
    likes: 0,
    authorName: 'Dr. Vivek Menon',
    isVerified: true,
    createdAt: '2026-08-15'
  },
  {
    id: 'note-bca-apt',
    title: 'Quantitative Aptitude, Speed Math & Logical Reasoning Shortcuts',
    subjectId: 'sub-505',
    subjectName: 'Quantitative Aptitude, Logical Reasoning & Soft Skills',
    degreeId: 'bca',
    semester: 5,
    topic: 'Placement Aptitude & Shortcuts',
    content: `## Placement Quantitative Aptitude & Reasoning Formulas

### 1. Percentages, Profit & Loss
- \`Profit % = (Profit / CP) * 100\`
- \`Loss % = (Loss / CP) * 100\`
- Net successive percentage change: \`a + b + (a * b) / 100\`

### 2. Time, Speed & Distance
- \`Distance = Speed * Time\`
- Equal-distance harmonic average speed: \`(2 * x * y) / (x + y)\`
- Convert **km/h -> m/s** by multiplying by \`5 / 18\`; **m/s -> km/h** by \`18 / 5\`.

### 3. Time & Work
- Combined days for two workers (\`a\`, \`b\`): \`(a * b) / (a + b)\`
- Work rate proportionality: \`(M1 * D1 * H1) / W1 = (M2 * D2 * H2) / W2\`

### 4. Logical Reasoning Strategy
- **Syllogisms:** Draw minimal overlapping Venn diagrams before eliminating choices.
- **Sitting Arrangements:** Anchor fixed boundary seats first before placing relative constraints.`,
    fileType: 'markdown',
    summary: 'Speed math shortcuts, formula sheets for Time & Work, Speed & Distance, Profit & Loss, and logical reasoning deduction templates for placement tests.',
    flashcards: [
      { id: 'f-apt-1', front: 'How do you convert km/hr to m/s quickly?', back: 'Multiply the speed value by 5/18.' },
      { id: 'f-apt-2', front: 'What is the formula for average speed over two equal distances at speeds x and y?', back: 'Average Speed = (2 * x * y) / (x + y).' }
    ],
    likes: 0,
    authorName: 'Placement Cell Mentors',
    isVerified: true,
    createdAt: '2026-08-16'
  }
];

/**
 * ===================================================================
 * 5. VERIFIED LEARNING RESOURCES (ALL VALIDATED EXTERNAL URLS)
 * ===================================================================
 */
export const ALL_RESOURCES: Resource[] = [
  {
    id: 'res-bca-react',
    title: 'Official React Documentation — Learn React & Hooks',
    category: 'Documentation',
    type: 'documentation',
    language: 'English',
    channelName: 'React Official Docs',
    subjectId: 'sub-501',
    subjectName: 'Full Stack Development II (React.js & Modern Web)',
    degreeId: 'bca',
    semester: 5,
    skillLevel: 'Intermediate',
    module: 'React Components, Hooks & Routing',
    topics: ['React', 'Hooks', 'useState', 'useEffect', 'JSX', 'Routing'],
    tags: ['react', 'frontend', 'javascript', 'typescript'],
    link: 'https://react.dev/learn',
    description: 'Official interactive guide covering Thinking in React, Managing State, Effects, and modern component architecture.',
    uploadedBy: 'React Team (External Documentation)'
  },
  {
    id: 'res-bca-ml',
    title: 'Scikit-Learn Official User Guide & Tutorials',
    category: 'Documentation',
    type: 'documentation',
    language: 'English',
    channelName: 'Scikit-Learn Official',
    subjectId: 'sub-502',
    subjectName: 'Machine Learning',
    degreeId: 'bca',
    semester: 5,
    skillLevel: 'Intermediate',
    module: 'Supervised Learning & Evaluation',
    topics: ['Machine Learning', 'Classification', 'Regression', 'SVM', 'Cross-Validation'],
    tags: ['machine learning', 'python', 'scikit-learn', 'ml'],
    link: 'https://scikit-learn.org/stable/user_guide.html',
    description: 'Authoritative reference for Regression, Decision Trees, SVM, Clustering, and Model Evaluation metrics in Python.',
    uploadedBy: 'Scikit-Learn Developers'
  },
  {
    id: 'res-bca-sd',
    title: 'UML Diagrams & Software Engineering Principles (NPTEL / GeeksforGeeks Guide)',
    category: 'Documentation',
    type: 'documentation',
    language: 'English',
    channelName: 'NPTEL SWAYAM Portal',
    subjectId: 'sub-503',
    subjectName: 'Software Development & Engineering',
    degreeId: 'bca',
    semester: 5,
    skillLevel: 'Beginner',
    module: 'Agile SDLC & Architecture',
    topics: ['SDLC', 'Agile', 'UML', 'Design Patterns', 'SRS'],
    tags: ['software engineering', 'uml', 'agile', 'srs'],
    link: 'https://nptel.ac.in/courses',
    description: 'University-accredited NPTEL Software Engineering video courses, SRS templates, and UML modeling references.',
    uploadedBy: 'NPTEL Academic Consortium'
  },
  {
    id: 'res-bca-daa',
    title: 'VisuAlgo — Visualising Data Structures and Algorithms Interactive Sandbox',
    category: 'Lab Manual',
    type: 'documentation',
    language: 'English',
    channelName: 'VisuAlgo (NUS)',
    subjectId: 'sub-504',
    subjectName: 'Design and Analysis of Algorithms (DAA)',
    degreeId: 'bca',
    semester: 5,
    skillLevel: 'Intermediate',
    module: 'Algorithm Analysis & DP',
    topics: ['Sorting', 'Graphs', 'Dynamic Programming', 'Shortest Paths', 'MST'],
    tags: ['algorithms', 'daa', 'dsa', 'dp', 'graphs'],
    link: 'https://visualgo.net/en',
    description: 'Interactive step-by-step algorithm visualizer for sorting, recursion trees, graphs, MST, and Dijkstra shortest paths.',
    uploadedBy: 'National University of Singapore'
  },
  {
    id: 'res-bca-apt',
    title: 'SWAYAM Communication & Soft Skills Course Portal',
    category: 'Documentation',
    type: 'documentation',
    language: 'English',
    channelName: 'SWAYAM MoE',
    subjectId: 'sub-505',
    subjectName: 'Quantitative Aptitude, Logical Reasoning & Soft Skills',
    degreeId: 'bca',
    semester: 5,
    skillLevel: 'Beginner',
    module: 'Aptitude & Professional Communication',
    topics: ['Aptitude', 'Soft Skills', 'Communication', 'Reasoning'],
    tags: ['aptitude', 'placement', 'communication'],
    link: 'https://swayam.gov.in/',
    description: 'Ministry of Education SWAYAM courses for quantitative reasoning, communication skills, and workplace readiness.',
    uploadedBy: 'SWAYAM Government Portal'
  },
  {
    id: 'res-bt-1',
    title: 'PyTorch Official Deep Learning Tutorials',
    category: 'Documentation',
    type: 'documentation',
    language: 'English',
    channelName: 'PyTorch Official',
    subjectId: 'bt-601',
    subjectName: 'Deep Learning & Neural Architectures (PyTorch)',
    degreeId: 'btech',
    specializationId: 'aiml',
    semester: 6,
    skillLevel: 'Advanced',
    module: 'Neural Networks & Tensors',
    topics: ['PyTorch', 'Tensors', 'Autograd', 'CNN', 'Transformers'],
    tags: ['pytorch', 'deep learning', 'ai', 'neural networks'],
    link: 'https://pytorch.org/tutorials/',
    description: 'Hands-on PyTorch tutorials covering Tensors, Autograd, CNNs, Attention mechanisms, and model deployment.',
    uploadedBy: 'PyTorch Foundation'
  },
  {
    id: 'res-bt-dsa',
    title: 'cppreference & C++ STL Standard Library Reference',
    category: 'Documentation',
    type: 'documentation',
    language: 'English',
    channelName: 'cppreference',
    subjectId: 'bt-201',
    subjectName: 'Advanced Data Structures & C++ STL',
    degreeId: 'btech',
    specializationId: 'all',
    semester: 2,
    skillLevel: 'Intermediate',
    module: 'Memory Management & Containers',
    topics: ['STL', 'Vectors', 'Maps', 'Smart Pointers', 'Complexity'],
    tags: ['c++', 'stl', 'dsa', 'data structures'],
    link: 'https://en.cppreference.com/w/cpp',
    description: 'Authoritative C++ standard reference documenting containers, iterators, algorithms, and complexity bounds.',
    uploadedBy: 'C++ Community Reference'
  },
  {
    id: 'res-bca-1',
    title: 'Kubernetes Official Interactive Basics & Deployment Guide',
    category: 'Documentation',
    type: 'documentation',
    language: 'English',
    channelName: 'Kubernetes Official Docs',
    subjectId: 'sub-701',
    subjectName: 'Cloud Computing & Distributed Systems',
    degreeId: 'bca',
    semester: 7,
    skillLevel: 'Advanced',
    module: 'Containers & Orchestration',
    topics: ['Kubernetes', 'Pods', 'Services', 'Deployments', 'Docker'],
    tags: ['kubernetes', 'cloud', 'docker', 'devops'],
    link: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/',
    description: 'Official walkthrough for Pods, Deployments, Services, rolling updates, and cluster scaling.',
    uploadedBy: 'CNCF Kubernetes Docs'
  },
  {
    id: 'res-law-1',
    title: 'India Code — Official Digital Repository of All Central Bare Acts',
    category: 'Documentation',
    type: 'documentation',
    language: 'English',
    channelName: 'Ministry of Law & Justice',
    subjectId: 'law-201',
    subjectName: 'Constitutional Law of India - I (Fundamental Rights)',
    degreeId: 'law',
    semester: 2,
    skillLevel: 'Beginner',
    module: 'Constitutional & Statutory Texts',
    topics: ['Constitution of India', 'Fundamental Rights', 'Bare Acts', 'Statutory Law'],
    tags: ['law', 'constitution', 'bare act', 'statutes'],
    link: 'https://www.indiacode.nic.in/',
    description: 'Verified Government of India statutory database hosting official Bare Acts, Constitutional provisions, and amendments.',
    uploadedBy: 'Legislative Department, India'
  },
  {
    id: 'res-law-moot',
    title: 'Bar Council of India — Legal Education & Moot Court Standards',
    category: 'Documentation',
    type: 'documentation',
    language: 'English',
    channelName: 'Bar Council of India',
    subjectId: 'law-801',
    subjectName: 'Moot Court Exercises, Trial Advocacy & Legal Ethics',
    degreeId: 'law',
    semester: 8,
    skillLevel: 'Advanced',
    module: 'Advocacy & Moot Memorials',
    topics: ['Moot Court', 'Legal Ethics', 'Trial Advocacy', 'Drafting'],
    tags: ['law', 'moot court', 'advocacy', 'memorial'],
    link: 'https://www.barcouncilofindia.org/',
    description: 'Official Bar Council rules on legal advocacy standards, professional ethics, and clinical legal education.',
    uploadedBy: 'Bar Council of India'
  },
  {
    id: 'res-mm-1',
    title: 'Unreal Engine 5 Official Documentation — Lumen & Nanite Pipeline',
    category: 'Documentation',
    type: 'documentation',
    language: 'English',
    channelName: 'Epic Games Dev Docs',
    subjectId: 'mm-601',
    subjectName: 'Real-Time Game Development in Unreal Engine 5',
    degreeId: 'multimedia',
    specializationId: 'game-design',
    semester: 6,
    skillLevel: 'Advanced',
    module: 'Real-Time Lighting & Geometry',
    topics: ['Unreal Engine 5', 'Nanite', 'Lumen', 'Shaders', 'Level Design'],
    tags: ['unreal engine', 'game design', '3d', 'lumen', 'nanite'],
    link: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-documentation',
    description: 'Official Epic Games reference covering Nanite virtualized geometry, Lumen global illumination, and PBR materials.',
    uploadedBy: 'Epic Games Documentation'
  },
  {
    id: 'res-mm-blender',
    title: 'Blender Official Manual — Modeling, UV Unwrapping & Rigging',
    category: 'Documentation',
    type: 'documentation',
    language: 'English',
    channelName: 'Blender Foundation',
    subjectId: 'mm-201',
    subjectName: '2D Digital Animation & 12 Classic Principles',
    degreeId: 'multimedia',
    specializationId: 'anim-vfx',
    semester: 2,
    skillLevel: 'Beginner',
    module: 'Animation & Modeling Foundations',
    topics: ['Keyframes', 'Graph Editor', 'Rigging', '3D Modeling'],
    tags: ['blender', 'animation', '3d', 'rigging'],
    link: 'https://docs.blender.org/manual/en/latest/',
    description: 'Official Blender Foundation documentation for keyframes, curve editors, armatures, and rendering.',
    uploadedBy: 'Blender Foundation'
  }
];

/**
 * ===================================================================
 * 6. CAREER ROADMAPS ACROSS ALL FOUR DISCIPLINES (8 TRACKS)
 * ===================================================================
 */
export const ALL_CAREER_ROADMAPS: CareerRoadmap[] = [
  {
    id: 'career-ai-engineer',
    title: 'Artificial Intelligence & Machine Learning Engineer',
    role: 'AI / ML Production & Applied Science Track',
    summary: 'Master mathematics, machine learning pipelines, deep learning in PyTorch, and evaluated LLM service deployment.',
    icon: 'BrainCircuit',
    degreeId: 'btech',
    estimatedMonths: 10,
    durationAssumptions: 'Assumes 10–12 hrs/week alongside regular B.Tech semesters (adjust pace based on prior Python & Calculus fluency).',
    prerequisites: ['Introductory Python programming', 'College Calculus derivatives & matrix multiplication', 'Basic Data Structures (arrays, hash maps, trees)'],
    keySkills: ['Python', 'Linear Algebra & Probability', 'Scikit-Learn', 'PyTorch Deep Learning', 'LLMs & RAG Evaluation', 'Docker & Model Serving'],
    toolsAndTechnologies: ['Python 3.12', 'NumPy / Pandas', 'Scikit-Learn', 'PyTorch', 'FastAPI', 'Docker'],
    practicalProjects: [
      {
        title: 'Tabular Risk Classifier with Error Analysis',
        summary: 'Train, cross-validate, and calibrate Gradient Boosted Trees and Logistic Regression on an imbalanced dataset.',
        deliverables: ['Reproducible Jupyter notebook', 'Precision/Recall threshold report', 'Serialized inference endpoint']
      },
      {
        title: 'Domain Document Q&A with Retrieval Verification',
        summary: 'Build a retrieval-augmented academic Q&A prototype measuring chunk recall and citation accuracy.',
        deliverables: ['Evaluation benchmark set', 'Source-cited API service', 'Latency & failure analysis']
      }
    ],
    interviewPreparation: [
      'Derive Bias-Variance trade-off, regularization (L1 vs L2), and Precision/Recall vs ROC-AUC trade-offs.',
      'Practice Medium LeetCode/DSA array, graph, and tree problems cleanly in Python or C++.',
      'Be ready to explain overfitting mitigation, data leakage prevention, and train/val/test splits in your projects.'
    ],
    portfolioRecommendations: [
      'Publish clean READMEs explaining metric baselines and failure modes instead of raw accuracy claims.',
      'Include clear architecture diagrams and reproducible setup instructions for every repository.'
    ],
    realWorldApplications: [
      'Predictive maintenance telemetry in robotics & manufacturing systems',
      'Document intelligence and automated medical/industrial inspection pipelines',
      'Recommendation ranking and anomaly detection services'
    ],
    milestones: [
      {
        id: 'm1',
        stage: 'Beginner',
        title: 'Math & Python Data Foundations',
        description: 'Build fluency in vectors, matrices, probability distributions, NumPy vectorization, and Pandas data cleaning.',
        estimatedHours: '40–55 hrs',
        learningObjectives: ['Compute gradients and matrix transformations cleanly', 'Avoid data leakage during Pandas preprocessing'],
        projectTask: 'Perform exploratory data analysis and clean feature engineering on a real public CSV dataset.',
        resources: ['3Blue1Brown Linear Algebra Series', 'NumPy & Pandas Official Docs']
      },
      {
        id: 'm2',
        stage: 'Intermediate',
        title: 'Classical ML & Rigorous Model Evaluation',
        description: 'Implement Regression, Trees, Ensembles, and K-Means while selecting metrics suited to class imbalance.',
        estimatedHours: '60–80 hrs',
        learningObjectives: ['Design stratified k-fold cross-validation pipelines', 'Interpret confusion matrices, Precision, Recall, and F1'],
        projectTask: 'Build a baseline-vs-tuned Scikit-Learn classifier comparing 3 model families.',
        resources: ['Scikit-Learn Official User Guide', 'Stanford CS229 / Andrew Ng Foundations']
      },
      {
        id: 'm3',
        stage: 'Intermediate',
        title: 'Deep Learning & Neural Architectures in PyTorch',
        description: 'Implement backpropagation, CNNs, regularization (Dropout, BatchNorm), and modern transformer blocks.',
        estimatedHours: '70–90 hrs',
        learningObjectives: ['Write custom PyTorch Dataset, DataLoader, and training loops', 'Diagnose vanishing gradients and overfitting'],
        projectTask: 'Train a PyTorch image or text classifier with TensorBoard/metric logging.',
        resources: ['PyTorch Official Tutorials', 'Fast.ai Practical Deep Learning']
      },
      {
        id: 'm4',
        stage: 'Advanced',
        title: 'Production Serving, Containerization & Evaluation',
        description: 'Wrap trained models behind validated FastAPI endpoints, Docker containers, and structured quality evaluations.',
        estimatedHours: '50–70 hrs',
        learningObjectives: ['Serve predictions with schema validation & health checks', 'Measure p95 latency and regression accuracy'],
        projectTask: 'Dockerize an inference service with automated unit tests and input validation.',
        resources: ['FastAPI Official Docs', 'Docker Getting Started Guide']
      }
    ]
  },
  {
    id: 'career-btech-systems',
    title: 'Software Systems & Backend Engineering',
    role: 'Systems / Backend Software Engineer Track',
    summary: 'Build strong DSA problem-solving fluency alongside indexed databases, caching, containers, and resilient API design.',
    icon: 'Code',
    degreeId: 'btech',
    estimatedMonths: 9,
    durationAssumptions: 'Assumes 8–10 hrs/week building backend projects alongside core CSE DBMS, OS, and CN courses.',
    prerequisites: ['Proficiency in C++/Java/Python/TypeScript', 'Familiarity with basic SQL queries and HTTP requests'],
    keySkills: ['Data Structures & Algorithms', 'SQL & NoSQL Indexing', 'REST API Design', 'Concurrency & Caching', 'Linux & Docker', 'Automated Testing'],
    toolsAndTechnologies: ['Node.js / Express or Java Spring', 'PostgreSQL / MongoDB', 'Redis', 'Git & GitHub Actions', 'Docker'],
    practicalProjects: [
      {
        title: 'Rate-Limited Authenticated REST Service',
        summary: 'Design a relational/document API featuring JWT auth, RBAC middleware, parameterized queries, and integration tests.',
        deliverables: ['OpenAPI/REST endpoint docs', 'Indexed schema design', 'Integration test suite']
      },
      {
        title: 'Concurrent Task Queue / Worker Pipeline',
        summary: 'Implement asynchronous background job execution with retries, idempotency keys, and health metrics.',
        deliverables: ['Worker retry architecture', 'Dead-letter handling demo']
      }
    ],
    interviewPreparation: [
      'Master arrays, hash maps, graphs, trees, and dynamic programming patterns.',
      'Practice explaining ACID transactions, B-Tree indexes, connection pooling, and horizontal scaling trade-offs.'
    ],
    portfolioRecommendations: [
      'Show clear test coverage, clean error handling, and database schema migrations in pinned GitHub repositories.'
    ],
    realWorldApplications: [
      'High-throughput payment ledgers and inventory APIs',
      'Distributed telemetry collectors and authentication gateways'
    ],
    milestones: [
      {
        id: 'm-bt-sys-1',
        stage: 'Beginner',
        title: 'DSA Problem Solving & Complexity Discipline',
        description: 'Master arrays, hashing, recursion, stacks, queues, trees, and Big-O space/time proofs.',
        estimatedHours: '60–80 hrs',
        learningObjectives: ['Solve Easy/Medium array and tree problems cleanly under time limits'],
        projectTask: 'Solve 40 curated Coding Arena problems across Arrays, Trees, and Graphs.',
        resources: ['VisuAlgo Visual Sandbox', 'cppreference / MDN Docs']
      },
      {
        id: 'm-bt-sys-2',
        stage: 'Intermediate',
        title: 'Relational Schemas, Indexing & API Security',
        description: 'Design normalized schemas, compound indexes, parameterized queries, and secure authentication.',
        estimatedHours: '50–70 hrs',
        learningObjectives: ['Explain query execution plans and prevent SQL/NoSQL injection'],
        projectTask: 'Build a multi-role REST backend with integration tests.',
        resources: ['PostgreSQL Official Tutorial', 'OWASP API Security Top 10']
      },
      {
        id: 'm-bt-sys-3',
        stage: 'Advanced',
        title: 'Caching, Containers & Production Observability',
        description: 'Apply Redis caching patterns, Docker Compose local parity, structured logging, and graceful shutdowns.',
        estimatedHours: '45–60 hrs',
        learningObjectives: ['Configure health/readiness probes and container resource limits'],
        projectTask: 'Containerize a full API + database stack with CI test automation.',
        resources: ['Docker Official Docs', 'NPTEL Operating Systems & Networks']
      }
    ]
  },
  {
    id: 'career-fullstack',
    title: 'Full-Stack Web & Cloud Developer (TypeScript / React)',
    role: 'Full-Stack Application Developer Track',
    summary: 'Combine accessible React + TypeScript interfaces with validated Express backends, MongoDB/SQL persistence, and cloud deployment.',
    icon: 'Code',
    degreeId: 'bca',
    estimatedMonths: 8,
    durationAssumptions: 'Assumes 10 hrs/week pairing BCA web development and DBMS coursework with hands-on shipping.',
    prerequisites: ['HTML5, CSS3, and ES6 JavaScript fundamentals', 'Basic relational database tables & HTTP methods'],
    keySkills: ['TypeScript', 'React & State Management', 'Node.js / Express', 'PostgreSQL / MongoDB', 'Authentication & RBAC', 'Git & Deployment'],
    toolsAndTechnologies: ['TypeScript', 'React', 'Tailwind CSS', 'Express', 'MongoDB / PostgreSQL', 'Docker'],
    practicalProjects: [
      {
        title: 'Multi-Role Academic or Task Collaboration App',
        summary: 'Full-stack SPA + authenticated API supporting protected routes, form validation, and light/dark UI.',
        deliverables: ['Responsive React UI', 'Validated backend CRUD API', 'End-to-end verification tests']
      }
    ],
    interviewPreparation: [
      'Explain React rendering lifecycle, Hooks rules, CORS, JWT security, and REST status codes cleanly.',
      'Build 2 deployed apps and walk interviewers through debugging a real state or database bug you solved.'
    ],
    portfolioRecommendations: [
      'Include live previews, screenshots, architecture notes, and clear setup instructions for every project.'
    ],
    realWorldApplications: [
      'SaaS customer dashboards, EdTech study platforms, and internal workflow portals'
    ],
    milestones: [
      {
        id: 'm5',
        stage: 'Beginner',
        title: 'TypeScript & Modern React Component Architecture',
        description: 'Master typed props, custom hooks, accessible forms, responsive Tailwind grids, and client routing.',
        estimatedHours: '45–60 hrs',
        learningObjectives: ['Build responsive accessible components with clean error/loading states'],
        projectTask: 'Create a responsive multi-view SPA consuming JSON REST APIs.',
        resources: ['React Official Docs', 'TypeScript Handbook']
      },
      {
        id: 'm6',
        stage: 'Intermediate',
        title: 'Backend APIs, Auth & Database Persistence',
        description: 'Build validated Express endpoints with bcrypt password hashing, JWT RBAC, and MongoDB/SQL queries.',
        estimatedHours: '55–75 hrs',
        learningObjectives: ['Enforce user data isolation and sanitize untrusted payloads'],
        projectTask: 'Connect a React frontend to a persistent authenticated backend service.',
        resources: ['Express Official Guide', 'MongoDB University Free Courses']
      },
      {
        id: 'm7',
        stage: 'Advanced',
        title: 'Containers, Performance Optimization & Cloud Deployments',
        description: 'Optimize bundle chunking, configure environment variables safely, health checks, and CI workflows.',
        estimatedHours: '40–55 hrs',
        learningObjectives: ['Diagnose network/CORS issues and automate build/lint checks'],
        projectTask: 'Deploy a full-stack application with health monitoring and automated tests.',
        resources: ['Docker Getting Started', 'web.dev Performance Guides']
      }
    ]
  },
  {
    id: 'career-bca-data',
    title: 'Data Analytics & Cloud Applications Specialist',
    role: 'Data Analyst & Cloud Operations Track',
    summary: 'Develop analytical SQL fluency, Python ETL workflows, and cloud storage/IAM automation skills for data-driven roles.',
    icon: 'Cloud',
    degreeId: 'bca',
    estimatedMonths: 7,
    durationAssumptions: 'Assumes 8–10 hrs/week leveraging BCA DBMS, Python, and Networking courses.',
    prerequisites: ['SQL SELECT/JOIN fluency', 'Introductory Python syntax'],
    keySkills: ['SQL Analytics & Window Functions', 'Python Data Cleaning', 'Data Visualization', 'Cloud Storage & IAM', 'Linux CLI & Scripting'],
    toolsAndTechnologies: ['SQL', 'Python (Pandas/Matplotlib)', 'Git', 'Docker / Linux'],
    practicalProjects: [
      {
        title: 'Automated Campus/Public Dataset Analytics Pipeline',
        summary: 'Clean, aggregate, and visualize multi-table data with documented KPI methodology.',
        deliverables: ['Reproducible SQL & Python scripts', 'Interactive dashboard or executive summary']
      }
    ],
    interviewPreparation: [
      'Practice SQL GROUP BY, JOIN, CTEs, and window functions (ROW_NUMBER, RANK).',
      'Be ready to interpret data anomalies and explain assumptions without overstating causality.'
    ],
    portfolioRecommendations: [
      'Show clean data dictionaries and documented validation checks alongside charts.'
    ],
    realWorldApplications: [
      'Product funnel analytics, operational SLA reporting, and cloud resource auditing'
    ],
    milestones: [
      {
        id: 'm-bca-da-1',
        stage: 'Beginner',
        title: 'SQL Querying, Joins & Relational Modeling',
        description: 'Write complex multi-table joins, aggregations, subqueries, and CTEs.',
        estimatedHours: '35–50 hrs',
        learningObjectives: ['Normalize tables to 3NF and debug slow queries'],
        projectTask: 'Answer 15 analytical business questions using pure SQL queries.',
        resources: ['PostgreSQL Tutorial', 'SQLBolt / Mode SQL Tutorial']
      },
      {
        id: 'm-bca-da-2',
        stage: 'Intermediate',
        title: 'Python Data Wrangling & Statistical Summaries',
        description: 'Handle missing data, outliers, datetime timezones, and repeatable ETL scripts with Pandas.',
        estimatedHours: '45–60 hrs',
        learningObjectives: ['Compute cohort metrics and validate data quality assertions'],
        projectTask: 'Build an automated CSV-to-report analysis script.',
        resources: ['Pandas Official Getting Started', 'Scikit-Learn User Guide']
      },
      {
        id: 'm-bca-da-3',
        stage: 'Advanced',
        title: 'Cloud Storage, IAM Basics & Automated Scheduling',
        description: 'Learn object storage permissions, container deployment, and scheduled reporting jobs.',
        estimatedHours: '35–45 hrs',
        learningObjectives: ['Apply least-privilege IAM principles and automated backup checks'],
        projectTask: 'Document and run a containerized scheduled data validation job.',
        resources: ['Kubernetes Official Basics', 'SWAYAM Cloud Courses']
      }
    ]
  },
  {
    id: 'career-corporate-law',
    title: 'Corporate Counsel & Technology Law Specialist',
    role: 'Corporate Law Associate / Compliance Track',
    summary: 'Advance from commercial contract drafting and governance compliance to technology privacy, IP, and regulatory advisory.',
    icon: 'Scale',
    degreeId: 'law',
    estimatedMonths: 12,
    durationAssumptions: 'Assumes 8–10 hrs/week aligned with BA/BBA LLB statutory, contract, and moot coursework.',
    prerequisites: ['Indian Contract Act 1872 fundamentals', 'Constitutional & Legal Methods foundations'],
    keySkills: ['Commercial Contract Drafting', 'Companies Act Compliance', 'DPDP & Data Privacy Law', 'IP & Patent Fundamentals', 'Legal Research & Memorials', 'Due Diligence'],
    toolsAndTechnologies: ['India Code Portal', 'SCC Online / Manupatra Research Methods', 'Redline Clause Matrices'],
    practicalProjects: [
      {
        title: 'SaaS Master Service Agreement (MSA) & Privacy Addendum Package',
        summary: 'Draft and annotate indemnity, limitation of liability, IP ownership, and DPDP compliance clauses.',
        deliverables: ['Clean draft MSA', 'Clause-by-clause risk commentary memo']
      }
    ],
    interviewPreparation: [
      'Practice crisp statutory citations, recent Supreme Court precedent summaries, and commercial clause negotiation scenarios.',
      'Prepare structured oral advocacy answers covering Jurisdiction, Issue, Rule, Application, and Conclusion (IRAC).'
    ],
    portfolioRecommendations: [
      'Compile redacted sample contract memos, moot memorials, and published case notes in a clean writing portfolio.'
    ],
    realWorldApplications: [
      'Startup equity & SHA financing reviews, software licensing, and statutory privacy compliance'
    ],
    milestones: [
      {
        id: 'm8',
        stage: 'Beginner',
        title: 'Commercial Contracts & Legal Writing Mastery',
        description: 'Analyze consideration, indemnity, force majeure, termination, and dispute clauses in NDAs and MSAs.',
        estimatedHours: '50–70 hrs',
        learningObjectives: ['Structure legal memoranda using IRAC methodology cleanly'],
        projectTask: 'Draft and redline a sample mutual NDA with risk annotations.',
        resources: ['India Code Official Bare Acts', 'Bar Council Standards']
      },
      {
        id: 'm9',
        stage: 'Intermediate',
        title: 'Corporate Governance, Securities & Board Compliance',
        description: 'Understand board resolutions, shareholder agreements (SHA), related-party rules, and statutory filings.',
        estimatedHours: '60–80 hrs',
        learningObjectives: ['Interpret Companies Act governance duties and fiduciary obligations'],
        projectTask: 'Prepare a mock due-diligence checklist for an early-stage equity round.',
        resources: ['Companies Act Bare Act (India Code)', 'SEBI Official Regulations']
      },
      {
        id: 'm-law-3',
        stage: 'Advanced',
        title: 'Technology Regulation, IP & Data Protection Advisory',
        description: 'Assess cross-border data transfers, software IP assignment, open-source licensing, and arbitration clauses.',
        estimatedHours: '55–75 hrs',
        learningObjectives: ['Audit privacy policies against statutory consent & breach-notice duties'],
        projectTask: 'Write a 5-page compliance advisory note for an AI/SaaS product.',
        resources: ['WIPO IP Resources', 'MeitY Digital Personal Data Protection Texts']
      }
    ]
  },
  {
    id: 'career-litigation-advocacy',
    title: 'Litigation, Constitutional Advocacy & Judicial Research',
    role: 'Appellate Advocacy & Legal Research Track',
    summary: 'Build precedent briefing rigor, procedural writ drafting skills, evidence analysis, and oral moot court advocacy.',
    icon: 'Scale',
    degreeId: 'law',
    estimatedMonths: 10,
    durationAssumptions: 'Assumes 8 hrs/week alongside procedural law (CPC/BNSS/Evidence) and moot court exercises.',
    prerequisites: ['Constitutional Law I', 'Foundational Criminal & Civil Procedure familiarity'],
    keySkills: ['Moot Memorial Drafting', 'Oral Argumentation', 'Statutory Interpretation', 'Case Law Precedent Synthesis', 'Pleadings & Writs'],
    toolsAndTechnologies: ['India Code Statutory Database', 'eCourts Public Cause Lists', 'Structured Case Brief Sheets'],
    practicalProjects: [
      {
        title: 'Appellate Writ Petition & Oral Proposition Brief',
        summary: 'Draft complete petitioner & respondent memorials analyzing maintainability and constitutional remedies.',
        deliverables: ['Statement of Jurisdiction', 'Issues & Precedent Matrix', '10-minute Oral Script']
      }
    ],
    interviewPreparation: [
      'Practice defending constitutional propositions under rapid judicial bench questioning.',
      'Summarize 5 landmark Constitution Bench judgments concisely in under 90 seconds each.'
    ],
    portfolioRecommendations: [
      'Showcase Moot Court memorials, written case comments, and trial advocacy brief summaries.'
    ],
    realWorldApplications: [
      'Constitutional writ litigation, judicial clerkships, and appellate chambers practice'
    ],
    milestones: [
      {
        id: 'm-law-lit-1',
        stage: 'Beginner',
        title: 'Case Briefing & Precedent Hierarchy',
        description: 'Extract ratio decidendi vs obiter dicta and distinguish binding vs persuasive authorities.',
        estimatedHours: '40–55 hrs',
        learningObjectives: ['Write accurate 1-page case briefs from Supreme Court judgments'],
        projectTask: 'Brief 5 landmark Fundamental Rights judgments.',
        resources: ['India Code Portal', 'Supreme Court Public Judgments Archive']
      },
      {
        id: 'm-law-lit-2',
        stage: 'Intermediate',
        title: 'Pleadings, Writs & Procedural Strategy',
        description: 'Draft plaints, written statements, bail applications, and Article 226/32 writ petitions.',
        estimatedHours: '55–70 hrs',
        learningObjectives: ['Apply limitation periods and jurisdictional maintainability rules accurately'],
        projectTask: 'Draft a sample Article 226 petition structure with relief prayers.',
        resources: ['Bar Council Advocacy Guidelines', 'NPTEL Constitutional Law Lectures']
      },
      {
        id: 'm-law-lit-3',
        stage: 'Advanced',
        title: 'Cross-Examination, Evidence & Moot Oral Advocacy',
        description: 'Master admissibility of electronic/documentary evidence and structured oral rebuttals.',
        estimatedHours: '50–65 hrs',
        learningObjectives: ['Handle hostile bench questions calmly with direct statutory citations'],
        projectTask: 'Complete a full Petitioner + Respondent memorial pair for a moot problem.',
        resources: ['Bar Council of India Standards', 'Law Commission Reports']
      }
    ]
  },
  {
    id: 'career-3d-artist',
    title: '3D Technical Artist & Game Environment Designer',
    role: 'Real-Time 3D / Environment & Shader Track',
    summary: 'Master clean sub-D topology, UV packing, PBR material authoring, and Unreal Engine 5 Lumen lighting & optimization.',
    icon: 'Palette',
    degreeId: 'multimedia',
    estimatedMonths: 9,
    durationAssumptions: 'Assumes 10 hrs/week pairing 3D modeling, PBR texturing, and Unreal Engine studio labs.',
    prerequisites: ['Basic 3D viewport navigation & UV fundamentals', 'Artistic composition & color theory'],
    keySkills: ['Hard-Surface & Modular Modeling', 'Clean Topology & UV Packing', 'PBR Texturing', 'Unreal Engine 5 Lumen & Nanite', 'Shader Graphs & Optimization'],
    toolsAndTechnologies: ['Blender / Autodesk Maya', 'Unreal Engine 5', 'Substance Painter / Designer', 'ZBrush'],
    practicalProjects: [
      {
        title: 'Real-Time Modular Game Environment Scene',
        summary: 'Design modular architectural assets, PBR materials, and mood-lit Unreal Engine 5 walkthroughs running smoothly at target FPS.',
        deliverables: ['3D turntable renders', 'Wireframe & UV layout breakdown', 'Performance/draw-call summary']
      }
    ],
    interviewPreparation: [
      'Walk studios cleanly through your topology density, texel density consistency, and shader instruction budgets.',
      'Keep your ArtStation/showreel concise (under 90 seconds) with strongest work first.'
    ],
    portfolioRecommendations: [
      'Always present wireframe + UV breakdown shots beside final lit beauty renders.'
    ],
    realWorldApplications: [
      'AAA/Indie game environments, virtual production stages, and architectural visualization'
    ],
    milestones: [
      {
        id: 'm10',
        stage: 'Beginner',
        title: 'Clean Topology, Sub-D Modeling & UV Packing',
        description: 'Avoid n-gons/pinching, maintain uniform texel density, and bake clean normal & AO maps.',
        estimatedHours: '45–60 hrs',
        learningObjectives: ['Model modular prop kits ready for clean real-time UV unwrapping'],
        projectTask: 'Create a modular sci-fi or heritage prop pack with clean baked maps.',
        resources: ['Blender Foundation Official Manual', 'Polycount Topology Wiki']
      },
      {
        id: 'm11',
        stage: 'Intermediate',
        title: 'PBR Material Authoring & Look Development',
        description: 'Build physically plausible roughness, metallic, and detail mask textures calibrated to reference photos.',
        estimatedHours: '50–70 hrs',
        learningObjectives: ['Match real-world surface wear patterns without noisy over-grunge'],
        projectTask: 'Author a cohesive PBR trim sheet and hero prop texture set.',
        resources: ['Physically Based Rendering Standards', 'Blender Shader Nodes Docs']
      },
      {
        id: 'm-mm-3',
        stage: 'Advanced',
        title: 'Unreal Engine 5 Lighting, Nanite & Frame Profiling',
        description: 'Set up Lumen lighting, post-process grading, LOD/Nanite workflows, and GPU stat profiling.',
        estimatedHours: '55–75 hrs',
        learningObjectives: ['Balance visual atmosphere with clean GPU frame times'],
        projectTask: 'Assemble and light a playable showcase environment in Unreal Engine 5.',
        resources: ['Unreal Engine 5 Official Documentation', 'Epic Dev Community Learning Paths']
      }
    ]
  },
  {
    id: 'career-uiux-motion',
    title: 'UI/UX Product Designer & Interactive Motion Specialist',
    role: 'Product Design & Interactive Media Track',
    summary: 'Bridge user research and accessible dual-theme Figma design systems with meaningful interaction motion choreography.',
    icon: 'Sparkles',
    degreeId: 'multimedia',
    estimatedMonths: 7,
    durationAssumptions: 'Assumes 8–10 hrs/week pairing multimedia typography, design systems, and user-testing coursework.',
    prerequisites: ['Visual design & color harmony basics', 'Basic HTML/CSS layout awareness helpful'],
    keySkills: ['User Research & Wireframing', 'Design Systems & Tokens', 'WCAG Accessibility Contrast', 'Interactive Prototyping', 'Micro-Interaction Motion'],
    toolsAndTechnologies: ['Figma', 'Blender / After Effects (Motion)', 'WCAG Contrast Checkers'],
    practicalProjects: [
      {
        title: 'End-to-End Accessible Mobile & Web Case Study',
        summary: 'Design wireframes, token system, interactive prototype, and usability-test findings for an academic or productivity workflow.',
        deliverables: ['Problem & persona research summary', 'Figma component library', 'Usability iteration notes']
      }
    ],
    interviewPreparation: [
      'Present *why* decisions changed after user testing rather than merely displaying polished mockups.',
      'Explain WCAG AA/AAA contrast ratios, focus states, and responsive breakpoints fluently.'
    ],
    portfolioRecommendations: [
      'Limit case studies to 2-3 deeply reasoned projects highlighting before/after usability fixes.'
    ],
    realWorldApplications: [
      'Consumer web/mobile product design teams, EdTech UX, and interactive motion systems'
    ],
    milestones: [
      {
        id: 'm-mm-ux-1',
        stage: 'Beginner',
        title: 'Information Architecture, Grids & Visual Hierarchy',
        description: 'Apply 8pt spacing systems, typographic scale, and clean multi-viewport layout grids.',
        estimatedHours: '35–50 hrs',
        learningObjectives: ['Build mobile-first wireframe flows solving clear user tasks'],
        projectTask: 'Redesign a clunky registration or checkout flow with clear hierarchy.',
        resources: ['Material Design 3 Guidelines', 'Figma Official Learn Guides']
      },
      {
        id: 'm-mm-ux-2',
        stage: 'Intermediate',
        title: 'Design Systems, Accessibility & Prototyping',
        description: 'Create reusable component variants, color tokens for light/dark themes, and clickable user-test prototypes.',
        estimatedHours: '45–60 hrs',
        learningObjectives: ['Verify accessible contrast ratios across light and dark surfaces'],
        projectTask: 'Publish an interactive dual-theme Figma component kit.',
        resources: ['W3C WAI Accessibility Basics', 'Figma Auto-Layout Docs']
      },
      {
        id: 'm-mm-ux-3',
        stage: 'Advanced',
        title: 'Motion Choreography & Usability Testing Case Study',
        description: 'Design meaningful state-transition animations and conduct 5-user task completion reviews.',
        estimatedHours: '40–55 hrs',
        learningObjectives: ['Synthesize usability bottlenecks into concrete UI revisions'],
        projectTask: 'Publish a complete end-to-end UX case study.',
        resources: ['Laws of UX Reference', 'NN/g UX Research Guides']
      }
    ]
  }
];

// BACKWARD COMPATIBILITY EXPORTS
export const BCA_SEMESTERS = DEGREE_SEMESTERS['bca'];
export const BCA_SUBJECTS = ALL_SUBJECTS.filter((s) => s.degreeId === 'bca');
export const SAMPLE_NOTES = ALL_NOTES;
export const SAMPLE_RESOURCES = ALL_RESOURCES;
export const CAREER_ROADMAPS = ALL_CAREER_ROADMAPS;
