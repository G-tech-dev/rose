import { useState, useRef } from "react";
import api from "../api";
import { Search, Printer, Calendar, Download, FileText, DollarSign, ShoppingCart, TrendingUp, AlertCircle } from "lucide-react";

export default function DailyReport() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const reportRef = useRef(null);

  const generateReport = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/daily/${selectedDate}`);
      setReport(res.data);
    } catch (err) {
      console.log(err);
      alert("Error generating report");
    } finally {
      setLoading(false);
    }
  };

  const printReport = () => {
    if (!reportRef.current) return;
    
    const reportContent = reportRef.current.innerHTML;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Daily Sales Report - ${new Date(report.reportDate).toLocaleDateString()}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Courier New', 'Monaco', monospace; padding: 40px; background: #0a0a0f; color: #00f3ff; }
            .report-container { max-width: 1200px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #00f3ff; }
            .company-name { font-size: 28px; font-weight: 900; color: #ff00e6; text-shadow: 0 0 5px #ff00e6; }
            .company-details { color: #00ff88; margin-top: 5px; font-family: monospace; }
            .report-title { font-size: 22px; font-weight: 900; margin-top: 20px; margin-bottom: 10px; color: #00f3ff; }
            .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
            .stat-card { border: 1px solid #00f3ff; padding: 20px; text-align: center; background: rgba(0,243,255,0.05); }
            .stat-label { font-size: 12px; font-weight: bold; margin-bottom: 10px; font-family: monospace; color: #00ff88; }
            .stat-value { font-size: 32px; font-weight: 900; color: #00f3ff; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { border: 1px solid #00f3ff; padding: 10px; text-align: left; font-weight: 900; background: rgba(0,243,255,0.1); color: #00ff88; }
            td { border: 1px solid #00f3ff; padding: 8px; color: white; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #00f3ff; text-align: center; font-size: 12px; font-family: monospace; color: #666; }
            .signature { margin-top: 40px; text-align: center; }
            .signature-line { width: 200px; border-top: 1px solid #ff00e6; margin: 30px auto 10px; }
            @media print { body { padding: 20px; } .stat-card { break-inside: avoid; } }
          </style>
        </head>
        <body>
          <div class="report-container">
            ${reportContent}
            <div class="signature">
              <div class="signature-line"></div>
              <p style="margin-top: 10px; color: #ff00e6;">Authorized Signature</p>
              <p style="margin-top: 20px; font-size: 12px; color: #666;">Generated: ${new Date().toLocaleString()}</p>
            </div>
          </div>
          <script>window.onload = () => { window.print(); window.onafterprint = () => window.close(); };<\/script>
        </body>
      </html>
    `);
    
    printWindow.document.close();
  };

  const exportToCSV = () => {
    if (!report || !report.soldItems.length) return;
    
    const headers = ['Item Name', 'Specification', 'Unit Measure', 'Unit Price (RWF)', 'Quantity Sold', 'Subtotal (RWF)'];
    const rows = report.soldItems.map(item => [
      item.ItemName,
      item.Specification || '-',
      item.UnitMeasure || '-',
      item.UnitPrice,
      item.QuantitySold,
      item.SubTotalPrice
    ]);
    
    rows.push(['', '', '', '', 'Total:', report.totalAmount]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `sales_report_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2">
          <div className="w-1 h-8 bg-gradient-to-b from-[#ffd700] to-[#ff00e6]"></div>
          <h1 className="text-4xl font-black tracking-wider text-[#ffd700]" style={{ textShadow: "0 0 10px #ffd700, 0 0 20px #ffd700" }}>
            DAILY REPORT
          </h1>
        </div>
        <p className="text-[#00f3ff]/70 mt-2 font-mono text-sm tracking-wider pl-4">
          &gt; GENERATE SALES REPORTS // ANALYTICS
        </p>
        <div className="w-full h-px bg-gradient-to-r from-[#ffd700] to-transparent mt-4"></div>
      </div>

      {/* Control Panel */}
      <div className="border p-6 mb-8" style={{ backgroundColor: "rgba(0,243,255,0.03)", borderColor: "#00f3ff", boxShadow: "0 0 20px rgba(0,243,255,0.1)" }}>
        <div className="flex flex-col lg:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-xs font-mono mb-2 flex items-center gap-2" style={{ color: "#00f3ff" }}>
              <Calendar size={14} /> SELECT DATE
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border p-3 outline-none font-mono text-sm"
              style={{ backgroundColor: "transparent", borderColor: "#00f3ff", color: "white" }}
            />
          </div>
          <button
            onClick={generateReport}
            disabled={loading}
            className="px-8 py-3 font-bold flex items-center gap-2 transition-all duration-300 hover:scale-105 disabled:opacity-50"
            style={{ backgroundColor: "#00f3ff", color: "#000", boxShadow: "0 0 20px #00f3ff" }}
          >
            <Search size={18} /> {loading ? "LOADING..." : "GENERATE"}
          </button>
          {report && (
            <>
              <button
                onClick={printReport}
                className="px-6 py-3 border font-bold flex items-center gap-2 transition-all duration-300 hover:bg-[#00ff88] hover:text-black hover:border-[#00ff88]"
                style={{ borderColor: "#00ff88", color: "#00ff88" }}
              >
                <Printer size={18} /> PRINT
              </button>
              <button
                onClick={exportToCSV}
                className="px-6 py-3 border font-bold flex items-center gap-2 transition-all duration-300 hover:bg-[#ffd700] hover:text-black hover:border-[#ffd700]"
                style={{ borderColor: "#ffd700", color: "#ffd700" }}
              >
                <Download size={18} /> CSV
              </button>
            </>
          )}
        </div>
      </div>

      {/* Report Content */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-2 border-[#00f3ff] border-t-transparent rounded-full animate-spin" style={{ boxShadow: "0 0 10px #00f3ff" }}></div>
        </div>
      ) : report && (
        <div className="border overflow-hidden" style={{ borderColor: "#ffd700", boxShadow: "0 0 20px rgba(255,215,0,0.15)" }}>
          <div ref={reportRef}>
            {/* Report Header */}
            <div className="p-8 border-b text-center" style={{ borderColor: "#ffd700", backgroundColor: "rgba(255,215,0,0.03)" }}>
              <div className="inline-flex items-center justify-center w-16 h-16 border-2 rounded-full mb-4" style={{ borderColor: "#ff00e6", boxShadow: "0 0 20px #ff00e6" }}>
                <FileText size={32} style={{ color: "#ff00e6", filter: "drop-shadow(0 0 5px #ff00e6)" }} />
              </div>
              <h2 className="text-3xl font-black tracking-wider" style={{ color: "#ff00e6", textShadow: "0 0 10px #ff00e6" }}>DAB ENTERPRISE LTD</h2>
              <p className="text-[#00ff88] font-mono text-sm mt-1">Building Tools and Construction Materials</p>
              <p className="text-[#00f3ff]/60 font-mono text-xs">Kigali City, Rwanda</p>
              
              <div className="mt-6">
                <h3 className="text-2xl font-black text-[#ffd700]" style={{ textShadow: "0 0 5px #ffd700" }}>DAILY SALES REPORT</h3>
                <p className="text-[#00f3ff] font-mono text-sm mt-2 flex items-center justify-center gap-2">
                  <Calendar size={14} />
                  {new Date(report.reportDate).toLocaleDateString('en-GB', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8">
              <div className="border p-6 text-center" style={{ borderColor: "#00f3ff", backgroundColor: "rgba(0,243,255,0.03)" }}>
                <div className="flex items-center justify-center gap-2 mb-3">
                  <ShoppingCart size={24} style={{ color: "#00f3ff", filter: "drop-shadow(0 0 5px #00f3ff)" }} />
                  <p className="text-[#00f3ff] text-xs font-mono">TOTAL SALES</p>
                </div>
                <p className="text-4xl font-black text-white">{report.totalSales}</p>
              </div>
              
              <div className="border p-6 text-center" style={{ borderColor: "#00ff88", backgroundColor: "rgba(0,255,136,0.03)" }}>
                <div className="flex items-center justify-center gap-2 mb-3">
                  <DollarSign size={24} style={{ color: "#00ff88", filter: "drop-shadow(0 0 5px #00ff88)" }} />
                  <p className="text-[#00ff88] text-xs font-mono">TOTAL REVENUE</p>
                </div>
                <p className="text-4xl font-black text-[#00ff88]">RWF {report.totalAmount.toLocaleString()}</p>
              </div>
            </div>

            {/* Items Table */}
            <div className="p-8 pt-0">
              <h3 className="font-black mb-4 flex items-center gap-2 text-[#ffd700]">
                <TrendingUp size={18} style={{ filter: "drop-shadow(0 0 3px #ffd700)" }} /> SOLD ITEMS DETAILS
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border" style={{ borderColor: "#ffd700" }}>
                  <thead style={{ backgroundColor: "rgba(255,215,0,0.1)" }}>
                    <tr className="border-b" style={{ borderColor: "#ffd700" }}>
                      <th className="p-3 text-xs font-mono text-[#ffd700]">ITEM NAME</th>
                      <th className="p-3 text-xs font-mono text-[#ffd700]">SPEC</th>
                      <th className="p-3 text-xs font-mono text-[#ffd700]">UNIT</th>
                      <th className="p-3 text-xs font-mono text-[#ffd700]">UNIT PRICE</th>
                      <th className="p-3 text-xs font-mono text-[#ffd700]">QTY</th>
                      <th className="p-3 text-xs font-mono text-[#ffd700]">SUBTOTAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.soldItems.length > 0 ? (
                      report.soldItems.map((item, idx) => (
                        <tr key={idx} className="border-t transition-colors hover:bg-white/5" style={{ borderColor: "rgba(255,215,0,0.2)" }}>
                          <td className="p-3 text-sm font-medium text-white">{item.ItemName}</td>
                          <td className="p-3 text-gray-400 text-sm font-mono">{item.Specification || "-"}</td>
                          <td className="p-3 text-gray-400 text-sm">{item.UnitMeasure || "-"}</td>
                          <td className="p-3 font-mono text-sm text-[#00f3ff]">RWF {item.UnitPrice.toLocaleString()}</td>
                          <td className="p-3 font-mono text-sm font-bold text-[#ff00e6]">{item.QuantitySold}</td>
                          <td className="p-3 font-mono text-sm font-bold text-[#00ff88]">RWF {item.SubTotalPrice.toLocaleString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="p-8 text-center text-gray-500 font-mono">
                          <AlertCircle className="mx-auto mb-2" size={32} style={{ color: "#ff00e6" }} />
                          NO SALES RECORDED FOR THIS DATE
                        </td>
                      </tr>
                    )}
                  </tbody>
                  {report.soldItems.length > 0 && (
                    <tfoot style={{ backgroundColor: "rgba(255,215,0,0.05)" }}>
                      <tr className="border-t" style={{ borderColor: "#ffd700" }}>
                        <td colSpan="5" className="p-3 text-right font-black text-white">GRAND TOTAL:</td>
                        <td className="p-3 font-black text-xl text-[#ffd700]" style={{ textShadow: "0 0 5px #ffd700" }}>RWF {report.totalAmount.toLocaleString()}</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              {/* Footer */}
              <div className="mt-6 pt-4 border-t text-center" style={{ borderColor: "rgba(255,215,0,0.3)" }}>
                <p className="font-mono text-xs" style={{ color: "#00f3ff" }}>Report ID: SRMS-{new Date().getTime()}</p>
                <p className="font-mono text-xs text-gray-500 mt-2">
                  &lt; This is a computer-generated report /&gt;
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}