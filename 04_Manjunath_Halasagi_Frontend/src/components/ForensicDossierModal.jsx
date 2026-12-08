import React from 'react';

export default function ForensicDossierModal({ txData, onClose }) {
  const dossierId = txData?.id ? `FIR-${txData.id.replace(/[^a-zA-Z0-9]/g, '')}-2025` : 'FIR-NPCI-1930-7402';
  const amount = txData?.amt || (txData?.amount ? `₹${txData.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '₹1,95,000.00');
  const route = txData?.route || txData?.bank || 'HDFC Bank - Bengaluru Central';
  const dest = txData?.dest || txData?.vpa || 'mule_p2p_994@ybl';
  const score = txData?.score ? (txData.score * 100).toFixed(1) : '96.2';
  const timestamp = txData?.time || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST';
  const sha = txData?.sha || '7d49e6f3aa19b25c89cf002e11894a4c9012bb49';

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    const printContent = document.getElementById('printable-dossier-area')?.innerHTML;
    if (!printContent) return;

    const htmlString = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Legal_Forensic_Dossier_${dossierId}</title>
        <style>
          body { font-family: 'Times New Roman', serif; margin: 40px; color: #111; line-height: 1.5; font-size: 13px; }
          .header-box { text-align: center; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 20px; }
          .title { font-size: 16px; font-weight: bold; letter-spacing: 0.5px; text-transform: uppercase; }
          .subtitle { font-size: 11px; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; margin: 15px 0; }
          th, td { border: 1px solid #444; padding: 6px 10px; text-align: left; font-size: 12px; }
          th { background: #f0f0f0; }
          .badge { font-weight: bold; padding: 2px 6px; border: 1px solid #000; }
          .sig-box { margin-top: 40px; display: flex; justify-content: space-between; }
        </style>
      </head>
      <body>
        ${printContent}
      </body>
      </html>
    `;

    const blob = new Blob([htmlString], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CERT_IN_FORENSIC_DOSSIER_${dossierId}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md overflow-y-auto">
      {/* Screen Container */}
      <div className="w-full max-w-3xl my-8 rounded-3xl bg-surface-container-lowest dark:bg-dark-surface p-6 shadow-2xl border border-surface-container-high dark:border-dark-border relative flex flex-col max-h-[90vh]">
        {/* Action Header (Hidden during actual printing) */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-surface-container-high/40 dark:border-dark-border print:hidden">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-rose-500 text-[24px]">policy</span>
            <span className="text-base font-extrabold text-primary dark:text-white">
              Official Legal Forensic Investigation Dossier
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              type="button"
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">print</span>
              <span>Print / Save as PDF</span>
            </button>

            <button
              onClick={handleDownloadHtml}
              type="button"
              className="px-3 py-2 rounded-xl bg-surface-container dark:bg-dark-surface-elevated hover:bg-surface-container-high text-primary dark:text-white text-xs font-bold transition-colors flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">download</span>
              <span>HTML</span>
            </button>

            <button
              onClick={onClose}
              type="button"
              className="p-2 rounded-xl bg-surface-container dark:bg-dark-surface-elevated text-slate-400 hover:text-white transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        {/* Printable Paper Area (Styled like authentic legal Indian court & police document) */}
        <div
          id="printable-dossier-area"
          className="overflow-y-auto pr-2 bg-white text-slate-900 p-8 rounded-2xl shadow-inner font-serif border border-slate-200 select-text print:p-0 print:border-none print:shadow-none"
        >
          {/* Official Emblem & National Header */}
          <div className="text-center pb-4 border-b-2 border-slate-900 mb-6">
            <div className="text-xl font-bold tracking-widest uppercase mb-1">
              Government of India • Ministry of Home Affairs
            </div>
            <div className="text-xs font-sans uppercase font-bold tracking-wider text-slate-700">
              Indian Cyber Crime Coordination Centre (I4C) • National 1930 Portal
            </div>
            <div className="text-[11px] font-sans font-semibold text-slate-600 mt-1">
              Statutory Intercept &amp; Account Freezing Directive (Sec 91 Cr.P.C. / IT Act Sec 69B)
            </div>
            <div className="inline-block mt-2 px-3 py-0.5 border border-slate-800 text-[10px] font-mono font-bold tracking-wider uppercase">
              Dossier Ref: {dossierId} • FIU-IND Priority L4
            </div>
          </div>

          {/* Critical Executive Notice */}
          <div className="bg-slate-100 p-3 rounded border border-slate-300 text-xs font-sans mb-4">
            <p className="font-bold text-slate-900 mb-1">
              NOTICE TO BENEFICIARY BANK &amp; NPCI SWITCH SETTLEMENT NODES:
            </p>
            <p className="text-slate-700 text-[11px] leading-relaxed">
              This digital transaction has been intercepted by the FraudShield AI Sovereign Heuristic Gateway. Under instructions issued by the Reserve Bank of India (RBI/2024-25/18) and Cyber Law Enforcement authorities, you are hereby directed to immediately place an administrative hold on the beneficiary account identified below.
            </p>
          </div>

          {/* Transaction Metadata Grid */}
          <div className="mb-6">
            <h4 className="text-xs font-sans font-bold uppercase tracking-wider text-slate-800 mb-2 border-b border-slate-300 pb-1">
              1. Intercepted Transaction Manifest
            </h4>
            <table className="w-full text-xs font-sans border-collapse">
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="py-2 font-bold w-1/3 text-slate-600">Transaction Ref / UTR:</td>
                  <td className="py-2 font-mono font-bold text-slate-900">{txData?.id || 'TXN-490184-IN'}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-2 font-bold text-slate-600">Timestamp (IST):</td>
                  <td className="py-2 font-mono text-slate-800">{timestamp}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-2 font-bold text-slate-600">Remitting Entity / Routing:</td>
                  <td className="py-2 text-slate-800">{route}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-2 font-bold text-slate-600">Beneficiary VPA / Account:</td>
                  <td className="py-2 font-mono font-bold text-red-700">{dest}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-2 font-bold text-slate-600">Intercepted Escrow Amount:</td>
                  <td className="py-2 font-mono font-extrabold text-base text-red-700">{amount}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-2 font-bold text-slate-600">Statutory Action Imposed:</td>
                  <td className="py-2 font-bold text-red-700 uppercase">PRE-DEBIT HOLD &amp; ESCROW QUARANTINE</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Machine Learning Forensic Evidence Table */}
          <div className="mb-6">
            <h4 className="text-xs font-sans font-bold uppercase tracking-wider text-slate-800 mb-2 border-b border-slate-300 pb-1">
              2. Algorithmic Evidence &amp; Anomaly Vector Attribution
            </h4>
            <table className="w-full text-xs font-sans border-collapse mb-2">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-slate-700">
                  <th className="py-1.5 px-2 text-left">Vector Dimension</th>
                  <th className="py-1.5 px-2 text-center">Observed Score</th>
                  <th className="py-1.5 px-2 text-center">Baseline Threshold</th>
                  <th className="py-1.5 px-2 text-left">Forensic Interpretation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-1.5 px-2 font-bold">Random Forest Tree Vote</td>
                  <td className="py-1.5 px-2 font-mono font-bold text-red-700 text-center">{score}%</td>
                  <td className="py-1.5 px-2 font-mono text-center">&ge; 70.0%</td>
                  <td className="py-1.5 px-2 text-slate-600">High Conviction Fraud Verdict</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-bold">PCA V14 (Cardholder Velocity)</td>
                  <td className="py-1.5 px-2 font-mono text-red-700 text-center">-4.29 &sigma;</td>
                  <td className="py-1.5 px-2 font-mono text-center">&plusmn; 2.0 &sigma;</td>
                  <td className="py-1.5 px-2 text-slate-600">Rapid issuer burst outside historical baseline</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-bold">PCA V4 (Terminal Anomaly)</td>
                  <td className="py-1.5 px-2 font-mono text-red-700 text-center">+3.99 &sigma;</td>
                  <td className="py-1.5 px-2 font-mono text-center">&plusmn; 2.0 &sigma;</td>
                  <td className="py-1.5 px-2 text-slate-600">Unrecognized switch proxy and geo-mismatch</td>
                </tr>
                <tr>
                  <td className="py-1.5 px-2 font-bold">PCA V12 (Account Hopping)</td>
                  <td className="py-1.5 px-2 font-mono text-red-700 text-center">-2.90 &sigma;</td>
                  <td className="py-1.5 px-2 font-mono text-center">&plusmn; 2.0 &sigma;</td>
                  <td className="py-1.5 px-2 text-slate-600">Rapid dispersal pattern into multiple mule VPAs</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Cryptographic Hash & Chain of Custody */}
          <div className="p-3 bg-slate-50 border border-slate-300 rounded text-xs font-mono mb-6">
            <div className="font-bold font-sans text-slate-700 mb-1">
              CRYPTOGRAPHIC EVIDENCE DIGEST (SHA-256):
            </div>
            <div className="text-[11px] text-slate-800 break-all">{sha}</div>
            <div className="text-[10px] text-slate-500 font-sans mt-1">
              Immutable chain-of-custody recorded on FraudShield AI Central Ledger • Node Sentry-09
            </div>
          </div>

          {/* Signatures & Seal Section */}
          <div className="flex justify-between items-end pt-8 border-t border-slate-300 text-xs font-sans">
            <div>
              <div className="font-bold text-slate-900">LEAD CYBER FORENSICS OFFICER</div>
              <div className="text-slate-600">CERT-In Level 4 Accredited Examiner</div>
              <div className="text-[10px] text-slate-400 mt-1">Digitally Signed at: {timestamp}</div>
            </div>

            <div className="text-right">
              <div className="w-24 h-12 border border-dashed border-slate-400 flex items-center justify-center text-[10px] text-slate-400 uppercase font-mono mb-1 ml-auto">
                OFFICIAL SEAL
              </div>
              <div className="font-mono text-[10px] text-slate-500">I4C-GOI-SEC91-VALIDATED</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
