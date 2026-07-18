// Unified Database Access Layer (Firebase Firestore vs. LocalStorage Simulation)
import { isFirebaseConfigured, db } from "./config";
import { 
  collection, doc, getDoc, getDocs, setDoc, updateDoc, 
  query, where, addDoc, deleteDoc, orderBy 
} from "firebase/firestore";
import * as mock from "../mock/mockData";

// Initialize LocalStorage if empty
const initLocalStorage = () => {
  if (!localStorage.getItem("aetheria_users")) {
    localStorage.setItem("aetheria_users", JSON.stringify(mock.MOCK_USERS));
  }
  if (!localStorage.getItem("aetheria_courses")) {
    localStorage.setItem("aetheria_courses", JSON.stringify(mock.MOCK_COURSES));
  }
  if (!localStorage.getItem("aetheria_lessons")) {
    localStorage.setItem("aetheria_lessons", JSON.stringify(mock.MOCK_LESSONS));
  }
  if (!localStorage.getItem("aetheria_quizzes")) {
    localStorage.setItem("aetheria_quizzes", JSON.stringify(mock.MOCK_QUIZZES));
  }
  if (!localStorage.getItem("aetheria_assignments")) {
    localStorage.setItem("aetheria_assignments", JSON.stringify(mock.MOCK_ASSIGNMENTS));
  }
  if (!localStorage.getItem("aetheria_submissions")) {
    localStorage.setItem("aetheria_submissions", JSON.stringify(mock.MOCK_SUBMISSIONS));
  }
  if (!localStorage.getItem("aetheria_results")) {
    localStorage.setItem("aetheria_results", JSON.stringify(mock.MOCK_RESULTS));
  }
  if (!localStorage.getItem("aetheria_certificates")) {
    localStorage.setItem("aetheria_certificates", JSON.stringify(mock.MOCK_CERTIFICATES));
  }
  if (!localStorage.getItem("aetheria_discussions")) {
    localStorage.setItem("aetheria_discussions", JSON.stringify(mock.MOCK_DISCUSSIONS));
  }
  if (!localStorage.getItem("aetheria_notifications")) {
    localStorage.setItem("aetheria_notifications", JSON.stringify(mock.MOCK_NOTIFICATIONS));
  }
};

initLocalStorage();

// LocalStorage Helper Get/Set
const getLocal = (key) => JSON.parse(localStorage.getItem(key));
const setLocal = (key, data) => localStorage.setItem(key, JSON.stringify(data));

export const dbService = {
  // --- USERS ---
  async getUser(uid) {
    if (isFirebaseConfigured) {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() : null;
    } else {
      const users = getLocal("aetheria_users");
      return users.find(u => u.uid === uid) || null;
    }
  },

  async createUser(uid, userData) {
    if (isFirebaseConfigured) {
      await setDoc(doc(db, "users", uid), userData);
      return userData;
    } else {
      const users = getLocal("aetheria_users");
      const newUser = { uid, ...userData, createdAt: new Date().toISOString() };
      users.push(newUser);
      setLocal("aetheria_users", users);
      return newUser;
    }
  },

  async updateUser(uid, updates) {
    if (isFirebaseConfigured) {
      const docRef = doc(db, "users", uid);
      await updateDoc(docRef, updates);
    } else {
      const users = getLocal("aetheria_users");
      const index = users.findIndex(u => u.uid === uid);
      if (index !== -1) {
        users[index] = { ...users[index], ...updates };
        setLocal("aetheria_users", users);
      }
    }
  },

  async getAllUsers() {
    if (isFirebaseConfigured) {
      const qSnap = await getDocs(collection(db, "users"));
      return qSnap.docs.map(d => ({ uid: d.id, ...d.data() }));
    } else {
      return getLocal("aetheria_users");
    }
  },

  // --- COURSES ---
  async getCourses() {
    if (isFirebaseConfigured) {
      const qSnap = await getDocs(collection(db, "courses"));
      return qSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      return getLocal("aetheria_courses");
    }
  },

  async getCourse(id) {
    if (isFirebaseConfigured) {
      const docRef = doc(db, "courses", id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
    } else {
      const courses = getLocal("aetheria_courses");
      return courses.find(c => c.id === id) || null;
    }
  },

  async createCourse(courseData) {
    if (isFirebaseConfigured) {
      const docRef = await addDoc(collection(db, "courses"), { ...courseData, approved: false, enrolledCount: 0, ratingsCount: 0, averageRating: 5.0, createdAt: new Date().toISOString() });
      return { id: docRef.id, ...courseData };
    } else {
      const courses = getLocal("aetheria_courses");
      const newCourse = {
        id: `course-${Date.now()}`,
        ...courseData,
        approved: false,
        enrolledCount: 0,
        ratingsCount: 0,
        averageRating: 5.0,
        createdAt: new Date().toISOString()
      };
      courses.push(newCourse);
      setLocal("aetheria_courses", courses);
      return newCourse;
    }
  },

  async updateCourse(id, updates) {
    if (isFirebaseConfigured) {
      const docRef = doc(db, "courses", id);
      await updateDoc(docRef, updates);
    } else {
      const courses = getLocal("aetheria_courses");
      const idx = courses.findIndex(c => c.id === id);
      if (idx !== -1) {
        courses[idx] = { ...courses[idx], ...updates };
        setLocal("aetheria_courses", courses);
      }
    }
  },

  async deleteCourse(id) {
    if (isFirebaseConfigured) {
      await deleteDoc(doc(db, "courses", id));
    } else {
      let courses = getLocal("aetheria_courses");
      courses = courses.filter(c => c.id !== id);
      setLocal("aetheria_courses", courses);
    }
  },

  // --- LESSONS ---
  async getLessons(courseId) {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "lessons"), where("courseId", "==", courseId), orderBy("order", "asc"));
      const qSnap = await getDocs(q);
      return qSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      const lessons = getLocal("aetheria_lessons");
      return lessons.filter(l => l.courseId === courseId).sort((a, b) => a.order - b.order);
    }
  },

  async createLesson(lessonData) {
    if (isFirebaseConfigured) {
      const docRef = await addDoc(collection(db, "lessons"), lessonData);
      return { id: docRef.id, ...lessonData };
    } else {
      const lessons = getLocal("aetheria_lessons");
      const newLesson = {
        id: `lesson-${Date.now()}`,
        ...lessonData
      };
      lessons.push(newLesson);
      setLocal("aetheria_lessons", lessons);
      return newLesson;
    }
  },

  // --- QUIZZES ---
  async getQuizzes(courseId) {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "quizzes"), where("courseId", "==", courseId));
      const qSnap = await getDocs(q);
      return qSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      const quizzes = getLocal("aetheria_quizzes");
      return quizzes.filter(q => q.courseId === courseId);
    }
  },

  async createQuiz(quizData) {
    if (isFirebaseConfigured) {
      const docRef = await addDoc(collection(db, "quizzes"), quizData);
      return { id: docRef.id, ...quizData };
    } else {
      const quizzes = getLocal("aetheria_quizzes");
      const newQuiz = {
        id: `quiz-${Date.now()}`,
        ...quizData
      };
      quizzes.push(newQuiz);
      setLocal("aetheria_quizzes", quizzes);
      return newQuiz;
    }
  },

  // --- ASSIGNMENTS ---
  async getAssignments(courseId) {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "assignments"), where("courseId", "==", courseId));
      const qSnap = await getDocs(q);
      return qSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      const assignments = getLocal("aetheria_assignments");
      return assignments.filter(a => a.courseId === courseId);
    }
  },

  async createAssignment(assignmentData) {
    if (isFirebaseConfigured) {
      const docRef = await addDoc(collection(db, "assignments"), assignmentData);
      return { id: docRef.id, ...assignmentData };
    } else {
      const assignments = getLocal("aetheria_assignments");
      const newAssign = {
        id: `assign-${Date.now()}`,
        ...assignmentData
      };
      assignments.push(newAssign);
      setLocal("aetheria_assignments", assignments);
      return newAssign;
    }
  },

  // --- SUBMISSIONS ---
  async getSubmissions(courseId) {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "submissions"), where("courseId", "==", courseId));
      const qSnap = await getDocs(q);
      return qSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      const submissions = getLocal("aetheria_submissions");
      return submissions.filter(s => s.courseId === courseId);
    }
  },

  async createSubmission(submissionData) {
    if (isFirebaseConfigured) {
      const docRef = await addDoc(collection(db, "submissions"), { ...submissionData, submittedAt: new Date().toISOString(), status: "pending" });
      return { id: docRef.id, ...submissionData };
    } else {
      const submissions = getLocal("aetheria_submissions");
      const newSub = {
        id: `sub-${Date.now()}`,
        ...submissionData,
        submittedAt: new Date().toISOString(),
        status: "pending"
      };
      submissions.push(newSub);
      setLocal("aetheria_submissions", submissions);
      return newSub;
    }
  },

  async gradeSubmission(id, grade, feedback) {
    if (isFirebaseConfigured) {
      const docRef = doc(db, "submissions", id);
      await updateDoc(docRef, { grade, feedback, status: "graded" });
    } else {
      const submissions = getLocal("aetheria_submissions");
      const idx = submissions.findIndex(s => s.id === id);
      if (idx !== -1) {
        submissions[idx] = { ...submissions[idx], grade, feedback, status: "graded" };
        setLocal("aetheria_submissions", submissions);
      }
    }
  },

  // --- RESULTS ---
  async getResults(userId) {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "results"), where("userId", "==", userId));
      const qSnap = await getDocs(q);
      return qSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      const results = getLocal("aetheria_results");
      return results.filter(r => r.userId === userId);
    }
  },

  async createResult(resultData) {
    if (isFirebaseConfigured) {
      const docRef = await addDoc(collection(db, "results"), { ...resultData, completedAt: new Date().toISOString() });
      return { id: docRef.id, ...resultData };
    } else {
      const results = getLocal("aetheria_results");
      const newResult = {
        id: `result-${Date.now()}`,
        ...resultData,
        completedAt: new Date().toISOString()
      };
      results.push(newResult);
      setLocal("aetheria_results", results);
      return newResult;
    }
  },

  // --- CERTIFICATES ---
  async getCertificates(userId) {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "certificates"), where("userId", "==", userId));
      const qSnap = await getDocs(q);
      return qSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      const certificates = getLocal("aetheria_certificates");
      return certificates.filter(c => c.userId === userId);
    }
  },

  async getCertificate(id) {
    if (isFirebaseConfigured) {
      const docRef = doc(db, "certificates", id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
    } else {
      const certificates = getLocal("aetheria_certificates");
      return certificates.find(c => c.id === id) || null;
    }
  },

  async createCertificate(certData) {
    if (isFirebaseConfigured) {
      const docRef = await addDoc(collection(db, "certificates"), { ...certData, issuedAt: new Date().toISOString() });
      return { id: docRef.id, ...certData };
    } else {
      const certificates = getLocal("aetheria_certificates");
      const newCert = {
        id: `cert-${Date.now()}`,
        ...certData,
        issuedAt: new Date().toISOString()
      };
      certificates.push(newCert);
      setLocal("aetheria_certificates", certificates);
      return newCert;
    }
  },

  // --- DISCUSSIONS ---
  async getDiscussions(courseId) {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "discussions"), where("courseId", "==", courseId), orderBy("timestamp", "asc"));
      const qSnap = await getDocs(q);
      return qSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      const discussions = getLocal("aetheria_discussions");
      return discussions.filter(d => d.courseId === courseId).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    }
  },

  async addDiscussionPost(postData) {
    if (isFirebaseConfigured) {
      const docRef = await addDoc(collection(db, "discussions"), { ...postData, timestamp: new Date().toISOString() });
      return { id: docRef.id, ...postData };
    } else {
      const discussions = getLocal("aetheria_discussions");
      const newPost = {
        id: `disc-${Date.now()}`,
        ...postData,
        timestamp: new Date().toISOString()
      };
      discussions.push(newPost);
      setLocal("aetheria_discussions", discussions);
      return newPost;
    }
  },

  // --- NOTIFICATIONS ---
  async getNotifications(userId) {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "notifications"), where("userId", "==", userId), orderBy("createdAt", "desc"));
      const qSnap = await getDocs(q);
      return qSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      const notifications = getLocal("aetheria_notifications");
      return notifications.filter(n => n.userId === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  },

  async createNotification(notifData) {
    if (isFirebaseConfigured) {
      await addDoc(collection(db, "notifications"), { ...notifData, read: false, createdAt: new Date().toISOString() });
    } else {
      const notifications = getLocal("aetheria_notifications");
      const newNotif = {
        id: `notif-${Date.now()}`,
        ...notifData,
        read: false,
        createdAt: new Date().toISOString()
      };
      notifications.push(newNotif);
      setLocal("aetheria_notifications", notifications);
    }
  },

  async markNotificationRead(id) {
    if (isFirebaseConfigured) {
      const docRef = doc(db, "notifications", id);
      await updateDoc(docRef, { read: true });
    } else {
      const notifications = getLocal("aetheria_notifications");
      const idx = notifications.findIndex(n => n.id === id);
      if (idx !== -1) {
        notifications[idx].read = true;
        setLocal("aetheria_notifications", notifications);
      }
    }
  }
};
