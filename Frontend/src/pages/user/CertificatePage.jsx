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

      pdf.setFillColor(250, 251, 248);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      pdf.setDrawColor(36, 70, 56);
      pdf.setLineWidth(1.3);
      pdf.roundedRect(9, 9, pageWidth - 18, pageHeight - 18, 3, 3, 'S');
      pdf.setDrawColor(184, 145, 86);
      pdf.setLineWidth(0.35);
      pdf.roundedRect(13, 13, pageWidth - 26, pageHeight - 26, 2, 2, 'S');

      pdf.setTextColor(36, 70, 56);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      pdf.text('PATHPILOT', pageWidth / 2, 29, { align: 'center', charSpace: 2 });
      pdf.setTextColor(30, 41, 35);
      pdf.setFontSize(28);
      pdf.text('CERTIFICATE OF COMPLETION', pageWidth / 2, 47, { align: 'center' });
      pdf.setDrawColor(184, 145, 86);
      pdf.setLineWidth(0.7);
      pdf.line(pageWidth / 2 - 48, 54, pageWidth / 2 + 48, 54);

      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(95, 105, 99);
      pdf.setFontSize(13);
      pdf.text('This certificate is proudly presented to', pageWidth / 2, 69, { align: 'center' });
      pdf.setFont('times', 'italic');
      pdf.setTextColor(36, 70, 56);
      pdf.setFontSize(31);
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
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">

      {/* CERTIFICATE */}
      <div
        className="certificate-container"
        style={{
          width: '800px',
          height: '800px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          padding: '60px',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          fontFamily: 'Arial, sans-serif',
          margin: '0 auto',
          overflow: 'hidden'
        }}
      >

        <div style={{ position: 'absolute', top: 30, color: '#244638', fontSize: 18, fontWeight: 800, letterSpacing: 4, zIndex: 3 }}>PATHPILOT</div>

        {/* BORDER */}
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          right: '20px',
          bottom: '20px',
          border: '4px solid #244638',
          borderRadius: '12px',
          zIndex: 2
        }}></div>

        {/* CONTENT */}
        <div style={{ 
          position: 'relative', 
          zIndex: 3,
          width: '100%',
          maxWidth: '680px'
        }}>
          <h1 style={{
            fontSize: '38px',
            fontWeight: 'bold',
            marginBottom: '20px',
            color: '#1f2937',
            lineHeight: '1.2'
          }}>
            Certificate of Completion
          </h1>

          <p style={{
            color: '#6b7280',
            marginBottom: '30px',
            fontSize: '16px',
            fontWeight: '400'
          }}>
            This is proudly presented to
          </p>

          <h2 style={{
            fontSize: '48px',
            fontWeight: 'bold',
            color: '#244638',
            marginBottom: '30px',
            lineHeight: '1.1',
            wordBreak: 'break-word'
          }}>
            {userName}
          </h2>

          <p style={{
            color: '#6b7280',
            marginBottom: '12px',
            fontSize: '16px',
            fontWeight: '400'
          }}>
            for successfully completing
          </p>

          <h3 style={{
            fontSize: '26px',
            fontWeight: '600',
            marginBottom: '30px',
            color: '#1f2937',
            lineHeight: '1.3',
            wordBreak: 'break-word'
          }}>
            {title}
          </h3>

          <p style={{
            color: '#9ca3af',
            fontSize: '14px',
            fontWeight: '400'
          }}>
            Issued on {new Date().toLocaleDateString()}
          </p>
        </div>

        {/* SIGNATURES */}
        <div style={{
          position: 'absolute',
          bottom: '80px',
          left: '80px',
          right: '80px',
          display: 'flex',
          justifyContent: 'space-between',
          zIndex: 3
        }}>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <div style={{
              width: '140px',
              height: '1px',
              backgroundColor: '#d1d5db',
              margin: '0 auto 8px'
            }} />
            <p style={{
              fontSize: '13px',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '2px'
            }}>Gautam</p>
            <p style={{
              fontSize: '10px',
              color: '#9ca3af',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>Owner, PathPilot</p>
          </div>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <div style={{
              width: '140px',
              height: '1px',
              backgroundColor: '#d1d5db',
              margin: '0 auto 8px'
            }} />
            <p style={{
              fontSize: '13px',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '2px'
            }}>PathPilot Course Provider Team</p>
            <p style={{
              fontSize: '10px',
              color: '#9ca3af',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>Learning & Development</p>
          </div>
        </div>
      </div>

      {/* BUTTONS */}
      <div className="flex gap-4 mt-8">
        <button
          onClick={() => navigate(-1)}
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-300 transition"
        >
          ← Back
        </button>

        <button
          onClick={downloadCertificate}
          disabled={isGenerating}
          className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg transition-all"
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Generating...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Download Certificate
            </>
          )}
        </button>
      </div>

    </div>
  );
}
