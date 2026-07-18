// Rich Mock Data fallback for Aetheria Learn

export const MOCK_USERS = [
  {
    uid: "student-1",
    email: "student@aetheria.edu",
    displayName: "Jane Doe",
    role: "student",
    createdAt: new Date("2026-01-10").toISOString(),
    wishlist: ["course-2"],
    enrolledCourses: {
      "course-1": 60, // 60% progress
      "course-2": 0,  // 0% progress
    },
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120"
  },
  {
    uid: "teacher-1",
    email: "teacher@aetheria.edu",
    displayName: "Dr. Marcus Vance",
    role: "teacher",
    createdAt: new Date("2025-11-05").toISOString(),
    avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120"
  },
  {
    uid: "admin-1",
    email: "admin@aetheria.edu",
    displayName: "Chief Director Alex",
    role: "admin",
    createdAt: new Date("2025-09-01").toISOString(),
    avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120"
  }
];

export const MOCK_COURSES = [
  {
    id: "course-1",
    title: "Mastering React.js & Modern CSS System",
    shortDescription: "Build production-ready, beautiful user interfaces using React, Tailwind CSS, and custom transition systems.",
    description: "Dive deep into React state management, hook architectures, dynamic layouts, and components. You will master Tailwind utility classes, create premium custom SVG visualizations, support dark/light theme systems, and deploy a responsive application to cloud hosting services.",
    thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=800",
    category: "Development",
    level: "Beginner",
    price: 49.99,
    teacherId: "teacher-1",
    teacherName: "Dr. Marcus Vance",
    ratingsCount: 24,
    averageRating: 4.8,
    enrolledCount: 156,
    approved: true,
    createdAt: new Date("2026-02-15").toISOString()
  },
  {
    id: "course-2",
    title: "Cloud Computing & Firebase Architecture",
    shortDescription: "Architect highly scalable apps using Firebase Auth, Cloud Firestore, Cloud Storage, and Functions.",
    description: "Learn how to use serverless backend design patterns. This course guides you step-by-step through setting up secure Firestore rules, role-based database authentication, streaming real-time content, uploading file payloads, and structuring secure web applications.",
    thumbnailUrl: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&q=80&w=800",
    category: "Cloud Services",
    level: "Intermediate",
    price: 79.99,
    teacherId: "teacher-1",
    teacherName: "Dr. Marcus Vance",
    ratingsCount: 18,
    averageRating: 4.7,
    enrolledCount: 88,
    approved: true,
    createdAt: new Date("2026-03-01").toISOString()
  },
  {
    id: "course-3",
    title: "Artificial Intelligence & Neural Architectures",
    shortDescription: "Understand the fundamentals of LLMs, neural networks, and semantic embeddings.",
    description: "An administrative-reviewed course introducing deep learning architectures, attention mechanisms, vector databases, and interactive agents. Perfect for web developers looking to build AI-powered features like chatbots and recommendation engines.",
    thumbnailUrl: "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&q=80&w=800",
    category: "Artificial Intelligence",
    level: "Advanced",
    price: 129.99,
    teacherId: "teacher-1",
    teacherName: "Dr. Marcus Vance",
    ratingsCount: 12,
    averageRating: 4.9,
    enrolledCount: 42,
    approved: false, // Pending Admin Approval
    createdAt: new Date("2026-05-10").toISOString()
  }
];

export const MOCK_LESSONS = [
  // Course 1 Lessons
  {
    id: "lesson-1-1",
    courseId: "course-1",
    title: "React Fundamentals & State hooks",
    description: "Understand functional components, useState, useEffect, and reactive rendering behaviors.",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", // Free sample video
    duration: "10:15",
    order: 1,
    attachments: [
      { name: "React_Hooks_CheatSheet.pdf", url: "#" },
      { name: "State_Diagrams.png", url: "#" }
    ]
  },
  {
    id: "lesson-1-2",
    courseId: "course-1",
    title: "Tailwind CSS Layouts & Custom Transitions",
    description: "Learn utilities, responsive grids, dark mode setup, and smooth UI transition classes.",
    videoUrl: "https://www.w3schools.com/html/movie.mp4", // Free sample video
    duration: "14:45",
    order: 2,
    attachments: [
      { name: "Tailwind_Config_Guide.pdf", url: "#" }
    ]
  },
  {
    id: "lesson-1-3",
    courseId: "course-1",
    title: "Creating Interactive SVG Elements & Custom Dials",
    description: "Build premium visual representations, loaders, and charts using pure React and SVG elements.",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    duration: "18:20",
    order: 3,
    attachments: [
      { name: "SVG_Chart_Starter_Code.zip", url: "#" }
    ]
  },

  // Course 2 Lessons
  {
    id: "lesson-2-1",
    courseId: "course-2",
    title: "Firebase Console Setup & Core Integration",
    description: "Initialize Firebase project, install JS SDK, and link configuration files inside React.",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
    duration: "08:50",
    order: 1,
    attachments: [
      { name: "Firebase_Setup_Lab.pdf", url: "#" }
    ]
  },
  {
    id: "lesson-2-2",
    courseId: "course-2",
    title: "Understanding Firestore Documents and Collections",
    description: "Learn document-oriented database design, queries, subcollections, and indexes.",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    duration: "12:35",
    order: 2,
    attachments: [
      { name: "Firestore_Data_Modeling.pdf", url: "#" }
    ]
  }
];

export const MOCK_QUIZZES = [
  {
    id: "quiz-1",
    courseId: "course-1",
    title: "React & Styling Knowledge Check",
    questions: [
      {
        id: "q1-1",
        questionText: "Which hook is designed to capture side-effects inside function components?",
        options: ["useState", "useEffect", "useMemo", "useRef"],
        correctIndex: 1
      },
      {
        id: "q1-2",
        questionText: "How do you apply responsive styling in Tailwind CSS?",
        options: [
          "Using custom style tags",
          "Prefixing utility classes with breakpoints (e.g. md:flex)",
          "Writing media queries in index.css only",
          "Tailwind does not support responsive layouts natively"
        ],
        correctIndex: 1
      },
      {
        id: "q1-3",
        questionText: "What property keeps SVG circular dial strokes scalable and dynamic?",
        options: ["strokeDasharray and strokeDashoffset", "fillOpacity", "cx and cy coordinates", "strokeLinecap"],
        correctIndex: 0
      }
    ]
  },
  {
    id: "quiz-2",
    courseId: "course-2",
    title: "Firebase Architecture quiz",
    questions: [
      {
        id: "q2-1",
        questionText: "Which Firebase service provides serverless real-time data synchronization?",
        options: ["Firebase Storage", "Firebase Functions", "Cloud Firestore", "Firebase Hosting"],
        correctIndex: 2
      },
      {
        id: "q2-2",
        questionText: "Firestore security rules validate rules using which parameters?",
        options: ["request and resource", "db and collection", "auth and file", "token and key"],
        correctIndex: 0
      }
    ]
  }
];

export const MOCK_ASSIGNMENTS = [
  {
    id: "assign-1",
    courseId: "course-1",
    title: "Assignment: Build a Glassmorphic Portfolio Card",
    description: "Construct a responsive portfolio card with custom glassmorphism styling, clean animations on hover, and custom details. Submit the URL to your code repository or upload your React JSX component file.",
    dueDate: "2026-08-30"
  },
  {
    id: "assign-2",
    courseId: "course-2",
    title: "Assignment: Setup a Real-Time Firestore Blog Schema",
    description: "Write Firestore security rules that allow public reads on posts but write operations only for authenticated owners. Submit your firestore.rules file.",
    dueDate: "2026-09-05"
  }
];

export const MOCK_SUBMISSIONS = [
  {
    id: "sub-1",
    assignmentId: "assign-1",
    courseId: "course-1",
    studentId: "student-1",
    studentName: "Jane Doe",
    submittedAt: new Date("2026-07-10T14:32:00").toISOString(),
    fileUrl: "#",
    fileName: "Jane_Doe_Glassmorphism_Card.zip",
    status: "graded",
    grade: "95/100",
    feedback: "Outstanding work! The glassmorphism and transitions are buttery smooth. Love the gradient accents!"
  }
];

export const MOCK_RESULTS = [
  {
    id: "result-1",
    userId: "student-1",
    quizId: "quiz-1",
    courseId: "course-1",
    score: 3,
    totalQuestions: 3,
    completedAt: new Date("2026-07-12T10:15:00").toISOString()
  }
];

export const MOCK_CERTIFICATES = [
  {
    id: "cert-1",
    userId: "student-1",
    userName: "Jane Doe",
    courseId: "course-1",
    courseTitle: "Mastering React.js & Modern CSS System",
    issuedAt: new Date("2026-07-12T10:16:00").toISOString(),
    certificateCode: "CERT-AETH-982314-REACT"
  }
];

export const MOCK_DISCUSSIONS = [
  {
    id: "disc-1",
    courseId: "course-1",
    userId: "teacher-1",
    userName: "Dr. Marcus Vance",
    userRole: "teacher",
    userAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120",
    message: "Welcome to Mastering React.js! Please use this board to ask questions about state structures, React context, or CSS animations.",
    timestamp: new Date("2026-02-16T09:00:00").toISOString()
  },
  {
    id: "disc-2",
    courseId: "course-1",
    userId: "student-1",
    userName: "Jane Doe",
    userRole: "student",
    userAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120",
    message: "Loving the lessons so far! The circular dial loader is exactly what I needed for a personal project.",
    timestamp: new Date("2026-07-11T16:45:00").toISOString()
  }
];

export const MOCK_NOTIFICATIONS = [
  {
    id: "notif-1",
    userId: "student-1",
    title: "New Assignment Graded",
    message: "Dr. Marcus Vance has graded your React Glassmorphism Card assignment. Score: 95/100.",
    type: "grade",
    read: false,
    createdAt: new Date("2026-07-10T18:00:00").toISOString()
  },
  {
    id: "notif-2",
    userId: "student-1",
    title: "Certificate Issued",
    message: "Congratulations! You have completed 'Mastering React.js & Modern CSS System' and earned your official certificate.",
    type: "enrollment",
    read: true,
    createdAt: new Date("2026-07-12T10:16:00").toISOString()
  }
];
