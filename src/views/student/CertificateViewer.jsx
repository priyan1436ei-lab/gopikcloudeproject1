// Certificate rendering view with printable layouts and verification QR code integrations
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { dbService } from "../../firebase/db";
import { Award, ArrowLeft, Printer, ShieldCheck, Download } from "lucide-react";

export const CertificateViewer = () => {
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
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="glass-card p-10 text-center space-y-4">
        <h3 className="font-bold text-lg">Certificate Not Found</h3>
        <Link to="/student" className="btn-primary py-2 text-xs">Back to Dashboard</Link>
      </div>
    );
  }

  // Construct verification URL
  const validationUrl = `${window.location.origin}/verify/${certificate.id}`;
  // Use QRServer API to generate a scannable QR code linking to verification URL
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(validationUrl)}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-6 animate-fade-in-up">
      {/* Options Panel */}
      <div className="flex items-center justify-between no-print">
        <Link
          to="/student/certificates"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-gray-200 font-semibold"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
          <span>My Certificates</span>
        </Link>
        <button
          onClick={handlePrint}
          className="btn-primary text-xs py-2 px-4 flex items-center gap-2"
        >
          <Printer className="h-4 w-4" />
          <span>Print / Download PDF</span>
        </button>
      </div>

      {/* Certificate Frame (Styles customized for printing) */}
      <div className="certificate-print-container relative overflow-hidden rounded-3xl border-8 border-indigo-600 bg-white p-12 md:p-16 text-slate-800 shadow-2xl dark:bg-white text-center select-none aspect-[1.414/1] flex flex-col justify-between">
        
        {/* Background Gradients */}
        <div className="absolute inset-0 border-8 border-amber-400/30 m-4 pointer-events-none" />
        <div className="absolute -top-32 -right-32 h-64 w-64 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 h-64 w-64 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-amber-400 to-indigo-650 text-white shadow-lg">
              <Award className="h-9 w-9" />
            </div>
          </div>
          <p className="font-sans text-xl md:text-2xl font-black tracking-widest text-indigo-750 uppercase">
            Certificate of Completion
          </p>
          <div className="h-1 w-24 bg-gradient-to-r from-amber-400 to-indigo-500 mx-auto rounded-full" />
        </div>

        {/* Statement Body */}
        <div className="space-y-6 my-8">
          <p className="font-sans text-xs italic text-slate-400 tracking-wide">This is proudly presented to</p>
          <h2 className="font-sans text-3xl md:text-4xl font-extrabold text-indigo-900 tracking-tight underline decoration-amber-400/80 decoration-4 underline-offset-8">
            {certificate.userName}
          </h2>
          <p className="font-sans text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
            for successfully mastering the curriculum requirements and evaluation criteria for the course
          </p>
          <h3 className="font-sans text-lg md:text-xl font-bold text-indigo-850">
            {certificate.courseTitle}
          </h3>
        </div>

        {/* Footer: Date, QR verification, Signature */}
        <div className="grid grid-cols-3 items-end gap-6 pt-6 border-t border-slate-100">
          {/* Issue Date */}
          <div className="text-left space-y-1">
            <p className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Date of Issue</p>
            <p className="text-xs font-bold text-slate-700">
              {new Date(certificate.issuedAt).toLocaleDateString("en-US", {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>

          {/* QR Code Validation */}
          <div className="flex flex-col items-center gap-1.5">
            <img 
              src={qrCodeUrl} 
              alt="Verification QR" 
              className="h-20 w-20 border border-slate-150 p-1 bg-white"
            />
            <span className="text-[8px] text-slate-405 font-bold tracking-wide flex items-center gap-0.5">
              <ShieldCheck className="h-3 w-3 text-emerald-500" />
              <span>Scan to Verify</span>
            </span>
          </div>

          {/* Verification Code */}
          <div className="text-right space-y-1">
            <p className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Verification ID</p>
            <p className="text-[11px] font-mono font-bold text-slate-600 truncate">{certificate.certificateCode}</p>
          </div>
        </div>

      </div>

      {/* Printable CSS injected */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .certificate-print-container, .certificate-print-container * {
            visibility: visible;
          }
          .certificate-print-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            box-shadow: none !important;
            padding: 2rem !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

    </div>
  );
};
