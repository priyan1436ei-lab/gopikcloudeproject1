// Authentication Context (Firebase Auth vs Local Simulation Session)
import React, { createContext, useContext, useState, useEffect } from "react";
import { isFirebaseConfigured, auth } from "../firebase/config";
import { dbService } from "../firebase/db";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from "firebase/auth";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper to fetch user details (including role) from DB
  const fetchUserProfile = async (uid, email, displayName) => {
    try {
      let profile = await dbService.getUser(uid);
      if (!profile) {
        // Create a default user profile if one doesn't exist
        profile = {
          email,
          displayName: displayName || email.split("@")[0],
          role: email.includes("teacher") ? "teacher" : email.includes("admin") ? "admin" : "student",
          wishlist: [],
          enrolledCourses: {},
          createdAt: new Date().toISOString()
        };
        await dbService.createUser(uid, profile);
      }
      return { uid, ...profile };
    } catch (err) {
      console.error("Error fetching user profile:", err);
      return null;
    }
  };

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          const profile = await fetchUserProfile(
            firebaseUser.uid, 
            firebaseUser.email, 
            firebaseUser.displayName
          );
          setCurrentUser(profile);
        } else {
          setCurrentUser(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // Local Simulation Session Restoration
      const storedSession = localStorage.getItem("aetheria_session");
      if (storedSession) {
        try {
          const sessionUser = JSON.parse(storedSession);
          // Refresh from Local DB in case profile was updated
          dbService.getUser(sessionUser.uid).then((updatedProfile) => {
            if (updatedProfile) {
              setCurrentUser({ uid: sessionUser.uid, ...updatedProfile });
            } else {
              setCurrentUser(sessionUser);
            }
            setLoading(false);
          });
        } catch (e) {
          setCurrentUser(null);
          setLoading(false);
        }
      } else {
        setCurrentUser(null);
        setLoading(false);
      }
    }
  }, []);

  // --- ACTIONS ---

  const login = async (email, password) => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        const profile = await fetchUserProfile(
          credential.user.uid, 
          credential.user.email, 
          credential.user.displayName
        );
        setCurrentUser(profile);
        return profile;
      } else {
        // Local Simulation Login
        const users = JSON.parse(localStorage.getItem("aetheria_users") || "[]");
        const matchedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        
        // In local mode, let any password pass for seed users, or check password. 
        // We'll let any password pass for convenience in simulation, but validate email existence.
        if (!matchedUser) {
          throw new Error("User not found in local database. Please sign up.");
        }
        
        const fullUser = { uid: matchedUser.uid, ...matchedUser };
        localStorage.setItem("aetheria_session", JSON.stringify(fullUser));
        setCurrentUser(fullUser);
        return fullUser;
      }
    } catch (error) {
      setLoading(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email, password, displayName, role) => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(credential.user, { displayName });
        
        const profile = {
          email,
          displayName,
          role: role || "student",
          wishlist: [],
          enrolledCourses: {},
          createdAt: new Date().toISOString()
        };
        await dbService.createUser(credential.user.uid, profile);
        
        const fullUser = { uid: credential.user.uid, ...profile };
        setCurrentUser(fullUser);
        return fullUser;
      } else {
        // Local Simulation Signup
        const users = JSON.parse(localStorage.getItem("aetheria_users") || "[]");
        if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
          throw new Error("Email already in use.");
        }
        
        const newUid = `user-${Date.now()}`;
        const newProfile = {
          email,
          displayName,
          role: role || "student",
          wishlist: [],
          enrolledCourses: {},
          createdAt: new Date().toISOString(),
          avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`
        };
        
        users.push({ uid: newUid, ...newProfile });
        localStorage.setItem("aetheria_users", JSON.stringify(users));
        
        const fullUser = { uid: newUid, ...newProfile };
        localStorage.setItem("aetheria_session", JSON.stringify(fullUser));
        setCurrentUser(fullUser);
        return fullUser;
      }
    } catch (error) {
      setLoading(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        await signOut(auth);
      } else {
        localStorage.removeItem("aetheria_session");
      }
      setCurrentUser(null);
    } catch (error) {
      console.error("Error signing out:", error);
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    if (!currentUser) return;
    const updated = await dbService.getUser(currentUser.uid);
    if (updated) {
      const refreshed = { uid: currentUser.uid, ...updated };
      setCurrentUser(refreshed);
      if (!isFirebaseConfigured) {
        localStorage.setItem("aetheria_session", JSON.stringify(refreshed));
      }
    }
  };

  const value = {
    currentUser,
    loading,
    login,
    signup,
    logout,
    refreshUser,
    isLocalMode: !isFirebaseConfigured
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
