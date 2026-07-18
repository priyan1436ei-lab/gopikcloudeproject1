// List of earned certificates for student profile
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../firebase/db";
import { Link } from "react-router-dom";
import { Award, ArrowRight, AwardIcon } from "lucide-react";

export const CertificatesList = () => {
  const { currentUser } = useAuth();
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      dbService.getCertificates(currentUser.uid).then((data) => {
        setCerts(data);
        setLoading(false);
      });
    }
  }, [currentUser]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold font-sans tracking-tight">My Certificates</h1>
        <p className="text-xs text-slate-400 dark:text-gray-500 mt-1">Review and download certificates you have earned by completing courses.</p>
      </div>

      {certs.length === 0 ? (
        <div className="glass-card text-center p-14 max-w-xl mx-auto mt-8">
          <Award className="h-12 w-12 text-slate-300 dark:text-gray-600 mx-auto" />
          <h3 className="mt-4 text-sm font-semibold text-slate-700 dark:text-gray-300">No certificates earned yet</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-gray-500">Complete all syllabus lectures, quizzes, and assignments inside a course to qualify.</p>
          <Link to="/student/courses" className="btn-primary mt-6 inline-block text-xs">Explore Course Browser</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certs.map((c) => (
            <div key={c.id} className="glass-card p-6 flex flex-col justify-between h-44">
              <div>
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                  <AwardIcon className="h-5 w-5" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Aetheria Verified Certificate</span>
                </div>
                <h3 className="font-bold text-sm text-slate-800 dark:text-white leading-snug mt-3">{c.courseTitle}</h3>
                <p className="text-[9px] text-slate-400 dark:text-gray-500 mt-1.5">Issued: {new Date(c.issuedAt).toLocaleDateString()}</p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-50 dark:border-gray-855 pt-3.5 mt-2">
                <span className="text-[10px] font-mono text-slate-450 dark:text-gray-550 truncate max-w-[150px]">{c.certificateCode}</span>
                <Link
                  to={`/student/certificate/${c.id}`}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <span>View & Download</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
