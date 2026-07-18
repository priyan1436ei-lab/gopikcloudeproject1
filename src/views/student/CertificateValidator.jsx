// Public validation portal for verify certificate codes or QR links
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { dbService } from "../../firebase/db";
import { ShieldCheck, ShieldAlert, Sparkles, Home } from "lucide-react";

export const CertificateValidator = () => {
  const { certId } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dbService.getCertificate(certId).then((data) => {
      setCertificate(data);
      setLoading(false);
    });
  }, [certId]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-gray-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12 dark:bg-gray-950 transition-colors duration-300 relative">
      
      {/* Decorative Spheres */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-indigo-600/5 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-amber-500/5 blur-3xl" />
      
      <div className="w-full max-w-md space-y-6 relative z-10 animate-fade-in-up">
        
        {/* Brand Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-650 text-white shadow-md">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <span className="font-sans text-lg font-bold tracking-tight text-slate-800 dark:text-white">
              Aetheria<span className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">Learn</span>
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-850 dark:text-white mt-4">Certificate Validator</h2>
          <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-1">Official cloud verification registry page.</p>
        </div>

        {/* Validation Output */}
        {certificate ? (
          <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6 border-emerald-500/20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 mx-auto animate-bounce">
              <ShieldCheck className="h-9 w-9" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Syllabus Credential Verified</h3>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-500/10 py-1.5 px-3 rounded-full inline-block">
                Official Completion Record
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-gray-805/40 text-left text-xs space-y-3.5 pt-2">
              <div className="pt-3 flex justify-between gap-4">
                <span className="text-slate-400 dark:text-gray-550 font-bold uppercase text-[9px] tracking-wider">Recipient Scholar</span>
                <span className="font-semibold text-slate-850 dark:text-gray-250 text-right">{certificate.userName}</span>
              </div>
              <div className="pt-3.5 flex justify-between gap-4">
                <span className="text-slate-400 dark:text-gray-550 font-bold uppercase text-[9px] tracking-wider">Course Program</span>
                <span className="font-semibold text-slate-850 dark:text-gray-250 text-right leading-tight max-w-[200px]">{certificate.courseTitle}</span>
              </div>
              <div className="pt-3.5 flex justify-between gap-4">
                <span className="text-slate-400 dark:text-gray-550 font-bold uppercase text-[9px] tracking-wider">Completion Date</span>
                <span className="font-semibold text-slate-850 dark:text-gray-250 text-right">
                  {new Date(certificate.issuedAt).toLocaleDateString("en-US", {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              <div className="pt-3.5 flex justify-between gap-4">
                <span className="text-slate-400 dark:text-gray-550 font-bold uppercase text-[9px] tracking-wider">Credential ID</span>
                <span className="font-mono text-slate-600 dark:text-gray-400 text-[10px] select-all">{certificate.certificateCode}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6 border-rose-500/20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/10 text-rose-500 mx-auto">
              <ShieldAlert className="h-9 w-9" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Validation Failed</h3>
              <p className="text-[10px] text-slate-400 dark:text-gray-500 leading-relaxed">
                The verification code <code className="bg-slate-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-[11px] font-mono text-slate-600">{certId}</code> does not match any official certificates issued on our registry database.
              </p>
            </div>
          </div>
        )}

        {/* Back Link */}
        <div className="text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>Return to Login Dashboard</span>
          </Link>
        </div>

      </div>

    </div>
  );
};
