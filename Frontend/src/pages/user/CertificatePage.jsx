import { apiFetch } from '@/api';
import { useSearchParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function CertificatePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const title = searchParams.get("title") || "Course";
  const [userName, setUserName] = useState("...");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    apiFetch('/api/auth/profile', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(d => setUserName(d.name || 'Graduate'));
  }, []);

  const downloadCertificate = async () => {
    try {
      setIsGenerating(true);
      const { default: jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const safeTitle = title.slice(0, 100);
      const safeName = (userName === '...' ? 'PathPilot Learner' : userName).slice(0, 80);

      // Flight Plan palette: Warm Paper + Ink + Signal Orange
      pdf.setFillColor(244, 241, 234); // #F4F1EA
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      pdf.setDrawColor(14, 18, 32); // #0E1220
      pdf.setLineWidth(1.2);
      pdf.roundedRect(9, 9, pageWidth - 18, pageHeight - 18, 2, 2, 'S');
      pdf.setDrawColor(217, 212, 198); // #D9D4C6
      pdf.setLineWidth(0.4);
      pdf.roundedRect(13, 13, pageWidth - 26, pageHeight - 26, 1.5, 1.5, 'S');

      pdf.setTextColor(255, 106, 43); // #FF6A2B
      pdf.setFont('courier', 'bold');
      pdf.setFontSize(11);
      pdf.text('PATHPILOT  ·  FLIGHT PLAN CERTIFICATE', pageWidth / 2, 29, { align: 'center' });
      pdf.setTextColor(14, 18, 32);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(28);
      pdf.text('CERTIFICATE OF COMPLETION', pageWidth / 2, 47, { align: 'center' });
      pdf.setDrawColor(255, 106, 43);
      pdf.setLineWidth(0.8);
      pdf.line(pageWidth / 2 - 44, 54, pageWidth / 2 + 44, 54);

      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(91, 96, 112); // #5B6070
      pdf.setFontSize(13);
      pdf.text('This certificate is proudly presented to', pageWidth / 2, 69, { align: 'center' });
      pdf.setFont('times', 'italic');
      pdf.setTextColor(14, 18, 32);
      pdf.setFontSize(34);
      pdf.text(safeName, pageWidth / 2, 88, { align: 'center', maxWidth: pageWidth - 60 });
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(95, 105, 99);
      pdf.setFontSize(13);
      pdf.text('for successfully completing', pageWidth / 2, 103, { align: 'center' });
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(30, 41, 35);
      pdf.setFontSize(19);
      const titleLines = pdf.splitTextToSize(safeTitle, pageWidth - 70).slice(0, 2);
      pdf.text(titleLines, pageWidth / 2, 115, { align: 'center' });
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(95, 105, 99);
      pdf.setFontSize(10);
      pdf.text(`Issued on ${new Date().toLocaleDateString()}`, pageWidth / 2, 132, { align: 'center' });

      const signatureY = 158;
      pdf.setDrawColor(80, 91, 84);
      pdf.setLineWidth(0.3);
      pdf.line(39, signatureY, 98, signatureY);
      pdf.line(pageWidth - 98, signatureY, pageWidth - 39, signatureY);
      pdf.setFont('times', 'italic');
      pdf.setTextColor(36, 70, 56);
      pdf.setFontSize(17);
      pdf.text('Gautam', 68.5, signatureY - 3, { align: 'center' });
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(30, 41, 35);
      pdf.text('Gautam', 68.5, signatureY + 6, { align: 'center' });
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(95, 105, 99);
      pdf.text('Owner, PathPilot', 68.5, signatureY + 11, { align: 'center' });
      pdf.setFont('times', 'italic');
      pdf.setTextColor(36, 70, 56);
      pdf.setFontSize(16);
      pdf.text('PathPilot', pageWidth - 68.5, signatureY - 3, { align: 'center' });
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(30, 41, 35);
      pdf.text('PathPilot Course Provider Team', pageWidth - 68.5, signatureY + 6, { align: 'center' });
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(95, 105, 99);
      pdf.text('Learning & Development', pageWidth - 68.5, signatureY + 11, { align: 'center' });

      const fileName = `${title.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_') || 'Course'}_Certificate.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error("PDF Generation Error:", error);
      alert(`Failed to generate PDF: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--page-bg)] px-4 py-10 text-[var(--page-fg)]">
      <div className="relative w-full max-w-[820px] rounded-2xl border-4 border-[#1f3a30] bg-white p-8 text-center text-slate-900 shadow-[var(--shadow-paper)] sm:p-14">
        <div className="pointer-events-none absolute inset-3 rounded-xl border border-[#b89156]" />

        <div className="relative z-10">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#1f3a30]">PathPilot</p>
          <h1 className="mt-4 font-heading text-3xl font-semibold text-slate-900 sm:text-5xl">
            Certificate of Completion
          </h1>
          <div className="mx-auto mt-4 h-0.5 w-24 bg-[#b89156]" />

          <p className="mt-8 text-sm text-slate-500">This certificate is proudly presented to</p>
          <h2 className="mt-3 break-words font-heading text-3xl font-semibold text-[#1f3a30] sm:text-5xl">
            {userName}
          </h2>

          <p className="mt-6 text-sm text-slate-500">for successfully completing</p>
          <h3 className="mt-2 break-words font-heading text-xl font-semibold text-slate-900 sm:text-2xl">
            {title}
          </h3>
          <p className="mt-4 text-xs text-slate-400">Issued on {new Date().toLocaleDateString()}</p>

          <div className="mt-12 grid gap-8 border-t border-slate-100 pt-8 sm:grid-cols-2">
            <div>
              <div className="mx-auto mb-2 h-px w-36 bg-slate-300" />
              <p className="text-xs font-bold text-slate-800">Gautam</p>
              <p className="text-[10px] uppercase tracking-widest text-slate-400">Owner, PathPilot</p>
            </div>
            <div>
              <div className="mx-auto mb-2 h-px w-36 bg-slate-300" />
              <p className="text-xs font-bold text-slate-800">PathPilot Course Provider Team</p>
              <p className="text-[10px] uppercase tracking-widest text-slate-400">Learning &amp; Development</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
          ← Back
        </button>
        <button type="button" onClick={downloadCertificate} disabled={isGenerating} className="btn-primary px-7">
          {isGenerating ? 'Generating PDF...' : 'Download Certificate (PDF)'}
        </button>
      </div>
    </div>
  );
}
