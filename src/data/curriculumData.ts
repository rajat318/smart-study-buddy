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
    content: `Master Guide to C++ Dynamic Memory Management & Smart Pointers:
1. Heap vs Stack Memory:
- Stack: Automatic allocation, fixed size, very fast, managed by CPU.
- Heap: Dynamic allocation using 'new' / 'malloc', manual lifetime, risk of leaks.

2. RAII (Resource Acquisition Is Initialization):
In modern C++, resources (memory, file handles, mutexes) should be owned by objects whose destructors automatically release them.

3. Smart Pointers in <memory>:
- std::unique_ptr<T>: Exclusive ownership. Non-copyable, only movable.
  std::unique_ptr<Node> p = std::make_unique<Node>(10);
- std::shared_ptr<T>: Shared ownership using reference count control block.
- std::weak_ptr<T>: Non-owning observer that breaks circular references.`,
    fileType: 'markdown',
    summary: 'Comprehensive notes explaining Stack vs Heap, RAII design pattern, unique_ptr, shared_ptr, and circular reference solutions with weak_ptr.',
    flashcards: [
      { id: 'f1', front: 'What is RAII in C++?', back: 'Resource Acquisition Is Initialization: Binding resource lifecycle to object lifespan so destructors free memory automatically.' },
      { id: 'f2', front: 'Why cannot std::unique_ptr be copied?', back: 'Because it enforces strictly single/exclusive ownership of the underlying raw pointer.' }
    ],
    likes: 84,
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
    content: `A* Search Algorithm & Heuristic Optimality:
1. Cost Evaluation Function:
f(n) = g(n) + h(n)
- g(n): Exact cost incurred from the start node to current node n.
- h(n): Estimated heuristic cost from node n to the nearest goal state.
- f(n): Total estimated path cost through node n.

2. Admissibility & Consistency:
- Admissible Heuristic: An optimistic heuristic that NEVER overestimates the true cost to reach the goal: h(n) <= h*(n).
- Consistent (Monotone) Heuristic: Satisfies triangle inequality: h(n) <= c(n, a, n') + h(n').
* Theorem: If h(n) is admissible, Tree-Search A* is guaranteed to be optimal. If h(n) is consistent, Graph-Search A* is guaranteed to be optimal.`,
    fileType: 'markdown',
    summary: 'Mathematical breakdown of f(n) = g(n) + h(n), admissibility condition h(n) <= h*(n), consistency proof, and step-by-step priority queue algorithm.',
    flashcards: [
      { id: 'f3', front: 'What makes an AI heuristic admissible?', back: 'It never overestimates the actual minimal cost to reach the goal state (h(n) <= h*(n)).' }
    ],
    likes: 120,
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
    content: `Constitutional Jurisprudence Landmark Blueprint:
1. Kesavananda Bharati v. State of Kerala (1973):
- Held that Parliament has wide amending powers under Article 368, but CANNOT alter or destroy the "Basic Structure" of the Constitution.
- Core pillars of Basic Structure:
  a) Supremacy of the Constitution
  b) Republican and Democratic form of government
  c) Secular character of the Constitution
  d) Separation of Powers between Legislature, Executive & Judiciary
  e) Rule of Law & Independent Judicial Review (Minerva Mills case)

2. Judicial Review:
Power of the High Courts (Art. 226) and Supreme Court (Art. 32) to declare laws void if they violate constitutional mandates.`,
    fileType: 'markdown',
    summary: 'Exhaustive legal breakdown of Article 368 limits, Kesavananda Bharati 13-judge bench ruling, and the non-amendable pillars of Indian Constitutional democracy.',
    flashcards: [
      { id: 'f4', front: 'Which landmark case established the Basic Structure Doctrine?', back: 'Kesavananda Bharati v. State of Kerala (1973).' }
    ],
    likes: 95,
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
    content: `Mastering Disney's 12 Core Principles of Animation:
1. Squash and Stretch:
- Represents weight, volume, and flexibility.
- Golden Rule: The volume of the object must remain constant! If an object squashes wider on X-axis, it must compress proportionally on Y-axis.

2. Anticipation:
- Prepares the audience for an action (e.g. crouching before a high jump, winding back before pitching a ball).

3. Staging & Follow Through:
- Directing the viewer's eye to the key focal point.
- Overlapping Action: Different parts of the body continue moving at different rates after the primary action stops (e.g. hair and cloaks).`,
    fileType: 'markdown',
    summary: 'Step-by-step practical animation theory guide covering volume preservation during Squash & Stretch, anticipation poses, and secondary motion arcs.',
    flashcards: [
      { id: 'f5', front: 'What is the golden rule of Squash and Stretch?', back: 'The overall volume of the animated character/object must always remain constant.' }
    ],
    likes: 110,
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
    content: `Master Guide to Modern React.js (Full Stack Web II):
1. Virtual DOM & Reconciliation:
- React maintains a lightweight representation of the real DOM in memory.
- Diffing Algorithm compares Virtual DOM snapshots and applies minimal batch mutations (Reconciliation / React Fiber).

2. Core React Hooks:
- useState(initialState): Declares reactive component state.
- useEffect(callback, [deps]): Handles side effects (data fetching, subscriptions, DOM mutations).
  - Empty deps []: runs once on mount.
  - With deps [a, b]: runs when dependencies change.
  - Return cleanup function: runs before unmount or next effect.
- useContext(MyContext): Consumes shared global values without prop drilling.
- useMemo(fn, deps) / useCallback(fn, deps): Memoizes expensive computations and function references.
- useReducer(reducer, initialArg): Predictable state transitions for complex logic.

3. React Router v6+:
- <Routes>, <Route path="/" element={<Home />} />, useParams(), useNavigate(), <Outlet />.`,
    fileType: 'markdown',
    summary: 'Comprehensive notes on React Fiber Virtual DOM, useState, useEffect lifecycle, Context API, custom hooks, and React Router v6 navigation.',
    flashcards: [
      { id: 'f-rc-1', front: 'What is the Virtual DOM in React?', back: 'An in-memory lightweight representation of the actual DOM used by React to compute efficient UI updates via reconciliation.' },
      { id: 'f-rc-2', front: 'When does a useEffect cleanup function execute?', back: 'Right before the component unmounts and before the effect re-runs on dependency changes.' },
      { id: 'f-rc-3', front: 'What is the purpose of useCallback()?', back: 'To memoize a callback function instance between renders to prevent unnecessary child re-renders.' }
    ],
    likes: 142,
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
    content: `Comprehensive Machine Learning Notes:
1. ML Paradigms:
- Supervised: Training data includes labeled targets (Regression for continuous output, Classification for categorical output).
- Unsupervised: Finding latent patterns/clusters without labels (K-Means, PCA, Hierarchical).
- Reinforcement Learning: Agents learning actions through reward signals.

2. Key Classification & Regression Models:
- Linear Regression: Cost function J(θ) = 1/(2m) Σ (h(x) - y)², optimized via Gradient Descent.
- Logistic Regression: Uses Sigmoid activation σ(z) = 1 / (1 + e^(-z)) for probability estimation.
- Decision Trees & Random Forests: Gini Impurity vs Entropy (Information Gain), ensemble Bagging.
- Support Vector Machines (SVM): Hyperplane maximizing margin, Kernel trick (RBF, Polynomial).

3. Model Evaluation Metrics:
- Confusion Matrix: TP, TN, FP, FN.
- Precision = TP / (TP + FP) [crucial when False Positives are costly].
- Recall (Sensitivity) = TP / (TP + FN) [crucial when False Negatives are costly].
- F1-Score = 2 * (Precision * Recall) / (Precision + Recall).
- ROC-AUC: True Positive Rate vs False Positive Rate curve.`,
    fileType: 'markdown',
    summary: 'Complete breakdown of Linear/Logistic Regression, Decision Trees, SVM, Confusion Matrix metrics, and bias-variance tradeoff.',
    flashcards: [
      { id: 'f-ml-1', front: 'What is the difference between Precision and Recall?', back: 'Precision measures how many selected items are relevant (TP/(TP+FP)); Recall measures how many relevant items are selected (TP/(TP+FN)).' },
      { id: 'f-ml-2', front: 'What is the Bias-Variance Tradeoff?', back: 'High bias leads to underfitting (oversimplification); high variance leads to overfitting (noise sensitivity).' }
    ],
    likes: 128,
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
    content: `Software Engineering & System Design Core Notes:
1. SDLC Process Models:
- Waterfall: Linear sequential phases (Requirements -> Design -> Implementation -> Verification -> Maintenance).
- Agile / Scrum: Iterative 2-4 week sprints, daily standups, backlog grooming, sprint retrospectives.

2. Unified Modeling Language (UML):
- Use Case Diagrams: Actors and system boundary interactions.
- Class Diagrams: Classes, attributes, methods, associations, aggregation, and inheritance.
- Sequence Diagrams: Time-ordered object message interactions.

3. Software Design Patterns (GoF):
- Creational: Singleton (single instance), Factory Method.
- Structural: Adapter, Decorator, Facade.
- Behavioral: Observer (Pub/Sub event listening), Strategy, MVC (Model-View-Controller).

4. Quality Assurance & Testing:
- Unit Testing -> Integration Testing -> System Testing -> Acceptance Testing (UAT).
- White-box (Statement/Branch coverage) vs Black-box (Equivalence partitioning, Boundary Value Analysis).`,
    fileType: 'markdown',
    summary: 'Essential concepts covering Agile sprint lifecycles, UML modeling, GoF design patterns (Singleton, Factory, Observer), and software testing methodologies.',
    flashcards: [
      { id: 'f-sd-1', front: 'What is the Singleton design pattern?', back: 'Ensures a class has only one instance and provides a global point of access to it.' },
      { id: 'f-sd-2', front: 'What is Boundary Value Analysis (BVA)?', back: 'A black-box testing technique that tests inputs at the extreme boundaries (min, min+1, max-1, max).' }
    ],
    likes: 98,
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
    content: `Master Guide to DAA:
1. Asymptotic Notations & Master Theorem:
- Big-O (O): Upper bound / worst-case growth rate.
- Omega (Ω): Lower bound / best-case growth rate.
- Theta (Θ): Tight bound (both upper and lower).
- Master Theorem: T(n) = aT(n/b) + f(n) where a >= 1, b > 1:
  - Case 1: If f(n) = O(n^(log_b(a) - ε)), then T(n) = Θ(n^(log_b(a))).
  - Case 2: If f(n) = Θ(n^(log_b(a))), then T(n) = Θ(n^(log_b(a)) * log n).
  - Case 3: If f(n) = Ω(n^(log_b(a) + ε)), then T(n) = Θ(f(n)).

2. Algorithm Design Paradigms:
- Divide and Conquer: Merge Sort (O(n log n)), Quick Sort (Avg O(n log n), Worst O(n²)).
- Greedy Paradigm: Locally optimal choice (Dijkstra, Prim, Kruskal MST, Fractional Knapsack).
- Dynamic Programming (DP): Overlapping subproblems + Optimal substructure. Memoization (Top-down) vs Tabulation (Bottom-up). Examples: 0/1 Knapsack, LCS, Matrix Chain Multiplication.

3. P vs NP:
- P: Solvable in polynomial time.
- NP: Verifiable in polynomial time.
- NP-Complete: In NP and every problem in NP can be reduced to it in polynomial time.`,
    fileType: 'markdown',
    summary: 'Detailed mathematical formulations for Master Theorem, recurrence relations, greedy strategies, DP state transitions, and NP-completeness proofs.',
    flashcards: [
      { id: 'f-daa-1', front: 'What are the two core properties required for Dynamic Programming?', back: '1. Optimal Substructure, 2. Overlapping Subproblems.' },
      { id: 'f-daa-2', front: 'What is the difference between 0/1 Knapsack and Fractional Knapsack?', back: 'Fractional Knapsack can be solved with a Greedy strategy (O(n log n)); 0/1 Knapsack requires Dynamic Programming (O(n*W)).' }
    ],
    likes: 156,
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
    content: `Placement Aptitude & Speed Math Master Cheat Sheet:
1. Percentages, Profit & Loss:
- Profit % = (Profit / CP) * 100
- Loss % = (Loss / CP) * 100
- Successive % change formula: a + b + (a * b) / 100

2. Time, Speed and Distance:
- Distance = Speed * Time
- Average Speed = 2xy / (x + y) for equal distances at speeds x and y.
- km/h to m/s: Multiply by 5/18; m/s to km/h: Multiply by 18/5.

3. Time and Work:
- If A completes work in n days, A's 1 day work = 1/n.
- If A does work in 'a' days and B in 'b' days, together: (a * b) / (a + b) days.
- Efficiency formula: M1 * D1 * H1 / W1 = M2 * D2 * H2 / W2.

4. Logical Reasoning Quick Tips:
- Syllogisms: Use Venn diagram overlap method.
- Blood Relations: Draw generation hierarchy trees with +/- for gender.
- Seating Arrangements: Always start with fixed reference points (e.g. left/right corners).`,
    fileType: 'markdown',
    summary: 'Speed math shortcuts, formula sheets for Time & Work, Speed & Distance, Profit & Loss, and logical reasoning deduction templates for placement tests.',
    flashcards: [
      { id: 'f-apt-1', front: 'How do you convert km/hr to m/s quickly?', back: 'Multiply the speed value by 5/18.' },
      { id: 'f-apt-2', front: 'What is the formula for average speed over two equal distances at speeds x and y?', back: 'Average Speed = (2 * x * y) / (x + y).' }
    ],
    likes: 175,
    authorName: 'Placement Cell Mentors',
    isVerified: true,
    createdAt: '2026-08-16'
  }
];

/**
 * ===================================================================
 * 5. RESOURCES & LAB MANUALS
 * ===================================================================
 */
export const ALL_RESOURCES: Resource[] = [
  {
    id: 'res-bca-react',
    title: 'React 19 & Full Stack Modern Web Development Lab Manual',
    category: 'Lab Manual',
    subjectId: 'sub-501',
    subjectName: 'Full Stack Development II (React.js & Modern Web)',
    degreeId: 'bca',
    semester: 5,
    link: 'https://react.dev',
    description: 'Practical lab experiments covering React Hooks, Vite setup, Context API global store, Axios HTTP client, and responsive Tailwind UI.',
    fileSize: '4.8 MB',
    uploadedBy: 'BCA Curriculum Board'
  },
  {
    id: 'res-bca-ml',
    title: 'Machine Learning Jupyter Notebooks & Scikit-Learn Practice Lab',
    category: 'Lab Manual',
    subjectId: 'sub-502',
    subjectName: 'Machine Learning',
    degreeId: 'bca',
    semester: 5,
    link: 'https://scikit-learn.org',
    description: 'Hands-on Jupyter notebooks implementing Linear Regression, Decision Trees, SVM classifiers, and Confusion Matrix visualizations.',
    fileSize: '7.2 MB',
    uploadedBy: 'AI & Data Science Faculty'
  },
  {
    id: 'res-bca-sd',
    title: 'Software Engineering SRS Documentation & UML Modeling Toolkit',
    category: 'PDF Note',
    subjectId: 'sub-503',
    subjectName: 'Software Development & Engineering',
    degreeId: 'bca',
    semester: 5,
    link: '#',
    description: 'IEEE 830 SRS template, UML class/sequence diagram examples, and Agile Scrum sprint planning sheets.',
    fileSize: '3.6 MB',
    uploadedBy: 'Software Engineering Dept'
  },
  {
    id: 'res-bca-daa',
    title: 'DAA Algorithm Complexity Quick Reference & Code Implementations',
    category: 'Lab Manual',
    subjectId: 'sub-504',
    subjectName: 'Design and Analysis of Algorithms (DAA)',
    degreeId: 'bca',
    semester: 5,
    link: '#',
    description: 'C++/Java implementations of Master Theorem examples, 0/1 Knapsack, LCS, Dijkstra shortest path, and Prim MST algorithms.',
    fileSize: '5.1 MB',
    uploadedBy: 'Algorithms Faculty Group'
  },
  {
    id: 'res-bca-apt',
    title: 'Campus Placement Quantitative Aptitude & Reasoning Question Bank',
    category: 'PDF Note',
    subjectId: 'sub-505',
    subjectName: 'Quantitative Aptitude, Logical Reasoning & Soft Skills',
    degreeId: 'bca',
    semester: 5,
    link: '#',
    description: '500+ solved placement questions on Quantitative Aptitude, Logical Reasoning, Data Interpretation, and HR interview answers.',
    fileSize: '6.4 MB',
    uploadedBy: 'Career Placement Cell'
  },
  {
    id: 'res-bt-1',
    title: 'B.Tech AI & ML PyTorch Tensor & Neural Net Notebooks',
    category: 'Lab Manual',
    subjectId: 'bt-601',
    subjectName: 'Deep Learning & Neural Architectures (PyTorch)',
    degreeId: 'btech',
    specializationId: 'aiml',
    semester: 6,
    link: '#',
    description: 'Jupyter notebooks implementing CNN feature extraction, ResNet residual blocks, and attention maps.',
    fileSize: '8.4 MB',
    uploadedBy: 'AI Department Faculty'
  },
  {
    id: 'res-bca-1',
    title: 'Kubernetes Cluster Setup & Helm Deployment Guide',
    category: 'Lab Manual',
    subjectId: 'sub-701',
    subjectName: 'Cloud Computing & Distributed Systems',
    degreeId: 'bca',
    semester: 7,
    link: '#',
    description: 'Production setup commands for Minikube, Kind, Ingress Nginx, ConfigMaps, and StatefulSets.',
    fileSize: '5.4 MB',
    uploadedBy: 'BCA Honours Board'
  },
  {
    id: 'res-law-1',
    title: 'National Moot Court Memorial & Petitioner Arguments Template',
    category: 'PDF Note',
    subjectId: 'law-801',
    subjectName: 'Moot Court Exercises, Trial Advocacy & Legal Ethics',
    degreeId: 'law',
    semester: 8,
    link: '#',
    description: 'Standard format for Statement of Jurisdiction, Issues Raised, Summary of Arguments, and Prayer.',
    fileSize: '3.1 MB',
    uploadedBy: 'Moot Court Society'
  },
  {
    id: 'res-mm-1',
    title: 'Unreal Engine 5 AAA Level Design & Lumen Lighting Setup',
    category: 'Lab Manual',
    subjectId: 'mm-601',
    subjectName: 'Real-Time Game Development in Unreal Engine 5',
    degreeId: 'multimedia',
    specializationId: 'game-design',
    semester: 6,
    link: '#',
    description: 'Step-by-step master workflow for Nanite asset import, Post Process volume, and virtual shadow maps.',
    fileSize: '9.2 MB',
    uploadedBy: 'Game Art Faculty'
  }
];

/**
 * ===================================================================
 * 6. CAREER ROADMAPS ACROSS DISCIPLINES
 * ===================================================================
 */
export const ALL_CAREER_ROADMAPS: CareerRoadmap[] = [
  {
    id: 'career-ai-engineer',
    title: 'Artificial Intelligence & Machine Learning Engineer',
    role: 'AI / ML Research & Production Engineer',
    icon: 'BrainCircuit',
    degreeId: 'btech',
    summary: 'Build predictive machine learning models, fine-tune LLMs, deploy neural networks on cloud edge, and design agentic pipelines.',
    estimatedMonths: 10,
    salaryRange: '₹12 - 28 LPA',
    demandLevel: 'Explosive',
    keySkills: ['Python', 'PyTorch / TensorFlow', 'Transformers & LLMs', 'Docker / Kubernetes', 'Vector DBs (Pinecone)', 'MLOps / MLflow'],
    milestones: [
      { id: 'm1', title: 'Math Foundations (Linear Algebra, Calculus & Stats)', description: 'Master gradient vectors, matrix eigenvalues, conditional probability, and Bayes rule.', resources: ['3Blue1Brown Math of Deep Learning', 'Khan Academy Linear Algebra'], completed: true },
      { id: 'm2', title: 'Core Machine Learning & Feature Engineering', description: 'Train decision trees, XGBoost, and understand bias-variance trade-off.', resources: ['Scikit-Learn Docs', 'Andrew Ng ML Specialization'], completed: true },
      { id: 'm3', title: 'Deep Learning & Transformer Architectures', description: 'Build CNNs for vision, Attention mechanisms, and fine-tune open weights with LoRA.', resources: ['Fast.ai Practical Deep Learning', 'HuggingFace NLP Course'], completed: false },
      { id: 'm4', title: 'Agentic Workflows & Production RAG Deployment', description: 'Integrate LangGraph, Semantic Kernel, and deploy on Triton Inference Server.', resources: ['LangChain Documentation', 'MLOps Zoomcamp'], completed: false }
    ]
  },
  {
    id: 'career-fullstack',
    title: 'Full-Stack Web & Cloud Developer (MERN / Next.js)',
    role: 'Full-Stack Software Engineer',
    icon: 'Code',
    degreeId: 'bca',
    summary: 'Design scalable distributed web architectures, high-performance APIs, real-time WebSockets, and state-of-the-art interactive frontends.',
    estimatedMonths: 8,
    salaryRange: '₹8 - 20 LPA',
    demandLevel: 'Very High',
    keySkills: ['TypeScript', 'React / Next.js', 'Node.js / Express', 'PostgreSQL / MongoDB', 'Docker & CI/CD', 'Redis & Caching'],
    milestones: [
      { id: 'm5', title: 'Frontend Architecture & Modern React State', description: 'Master React Server Components, TypeScript interfaces, and Tailwind CSS.', resources: ['React Docs', 'TypeScript Handbook'], completed: true },
      { id: 'm6', title: 'Backend APIs, Microservices & Database Indexing', description: 'Build secure JWT auth, SQL indexing, connection pooling, and REST/gRPC endpoints.', resources: ['Node.js Best Practices', 'Database Internals Book'], completed: true },
      { id: 'm7', title: 'Cloud Infrastructure, Containers & Kubernetes', description: 'Containerize multi-container stacks and configure GitHub Actions CI/CD.', resources: ['Docker Certified Associate Guide', 'Kubernetes Interactive Labs'], completed: false }
    ]
  },
  {
    id: 'career-corporate-law',
    title: 'Corporate Counsel & Tech Law Specialist',
    role: 'Corporate Law Associate / In-House Counsel',
    icon: 'Scale',
    degreeId: 'law',
    summary: 'Advise technology enterprises on venture capital financing, M&A compliance, intellectual property patents, and data privacy regulations.',
    estimatedMonths: 12,
    salaryRange: '₹10 - 25 LPA',
    demandLevel: 'High',
    keySkills: ['Companies Act 2013', 'Contract Drafting & Negotiation', 'M&A Due Diligence', 'DPDP Data Privacy Act', 'IPR Patent Filings', 'Arbitration'],
    milestones: [
      { id: 'm8', title: 'Foundations of Commercial Law & Contracts', description: 'Draft complex NDAs, Master Service Agreements (MSAs), and Employment contracts.', resources: ['Commercial Contract Drafting Manual', 'Bar Council Standards'], completed: true },
      { id: 'm9', title: 'Corporate Governance & Securities Regulations (SEBI)', description: 'Master board resolutions, shareholder agreements (SHA), and compliance filings.', resources: ['Companies Act Bare Act', 'SEBI Regulations Guide'], completed: false }
    ]
  },
  {
    id: 'career-3d-artist',
    title: '3D Technical Artist & Game Environment Designer',
    role: 'Technical Artist / 3D Environment Specialist',
    icon: 'Palette',
    degreeId: 'multimedia',
    summary: 'Model realistic AAA game environments, author PBR shaders, optimize draw calls in Unreal Engine 5, and rig complex kinematic characters.',
    estimatedMonths: 9,
    salaryRange: '₹7 - 18 LPA',
    demandLevel: 'High',
    keySkills: ['Blender / Maya', 'Unreal Engine 5', 'Substance Painter PBR', 'ZBrush Sculpting', 'HLSL / Shader Graphs', 'Nanite & Lumen'],
    milestones: [
      { id: 'm10', title: 'Hard Surface & Organic 3D Modeling Mastery', description: 'Clean topology, edge loops, and UV unwrapping for high-resolution baking.', resources: ['Blender Guru Courses', 'FlippedNormals Masterclasses'], completed: true },
      { id: 'm11', title: 'Unreal Engine 5 Real-Time Production & Lighting', description: 'Author custom material graphs, set up Lumen global illumination, and optimize frame rates.', resources: ['Unreal Online Learning Portal', 'Epic Games Dev Community'], completed: false }
    ]
  }
];

// BACKWARD COMPATIBILITY EXPORTS
export const BCA_SEMESTERS = DEGREE_SEMESTERS['bca'];
export const BCA_SUBJECTS = ALL_SUBJECTS.filter((s) => s.degreeId === 'bca');
export const SAMPLE_NOTES = ALL_NOTES;
export const SAMPLE_RESOURCES = ALL_RESOURCES;
export const CAREER_ROADMAPS = ALL_CAREER_ROADMAPS;
