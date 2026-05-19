import { useState } from "react";
import { Plus, Trash2, Download, Table, Settings, Facebook } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ExtractedData {
  [key: string]: string | number;
}

export default function FBDataTool() {
  const [links, setLinks] = useState<string[]>([""]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [data, setData] = useState<ExtractedData[] | null>(null);
  const [mode, setMode] = useState<"synthesis" | "deep-scan">("synthesis");
  const [rawHtml, setRawHtml] = useState("");
  const [logs, setLogs] = useState<string[]>([]);
  const [errorStatus, setErrorStatus] = useState<{title: string, msg: string} | null>(null);
  const [isAuthentic, setIsAuthentic] = useState(false);
  const [selectedParams, setSelectedParams] = useState<string[]>([
    "Name",
    "Comment",
    "Reaction Type",
    "Timestamp",
    "Sentiment"
  ]);

  const params = ["Name", "Comment", "Reaction Type", "Timestamp", "Profile Link", "User ID", "Sentiment"];

  const handleAddLink = () => {
    setLinks([...links, ""]);
  };

  const handleLinkChange = (index: number, value: string) => {
    const newLinks = [...links];
    newLinks[index] = value;
    setLinks(newLinks);
  };

  const handleRemoveLink = (index: number) => {
    if (links.length > 1) {
      const newLinks = links.filter((_, i) => i !== index);
      setLinks(newLinks);
    }
  };

  const toggleParam = (param: string) => {
    if (selectedParams.includes(param)) {
      setSelectedParams(selectedParams.filter(p => p !== param));
    } else {
      setSelectedParams([...selectedParams, param]);
    }
  };

  const extractData = async () => {
    const validLinks = links.filter(l => l.trim() !== "");
    if (validLinks.length === 0 && mode === "synthesis") return;
    if (mode === "deep-scan" && !rawHtml.trim() && validLinks.length === 0) return;

    setIsExtracting(true);
    setErrorStatus(null);
    setLogs(["Connection established...", "Identifying target protocol..."]);
    
    try {
      const response = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          links: validLinks,
          parameters: selectedParams,
          mode,
          html: mode === "deep-scan" ? rawHtml : undefined
        })
      });
      
      const result = await response.json();

      if (!response.ok) {
        setLogs(result.logs || []);
        setErrorStatus({
          title: result.error || "Extraction Error",
          msg: result.message || "An unexpected error occurred during extraction."
        });
        setData(null);
        return;
      }

      if (result.data) {
        setData(result.data);
        setLogs(result.logs || []);
        setIsAuthentic(result.authentic || false);
      }
    } catch (error) {
      console.error(error);
      setErrorStatus({
        title: "Connection Error",
        msg: "The extraction server is currently unreachable. Please try again later."
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const downloadCSV = () => {
    if (!data || data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(","),
      ...data.map(row => headers.map(header => `"${row[header]}"`).join(","))
    ];
    
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fb_dataset_${Date.now()}.csv`;
    a.click();
  };

  const downloadJSON = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fb_dataset_${Date.now()}.json`;
    a.click();
  };

  return (
    <section id="fb-tool" className="py-24 bg-academic-bg border-t border-academic-border">
      <div className="container mx-auto px-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-16 text-center">
            <span className="section-label">Research Toolkit</span>
            <h2 className="text-5xl font-serif text-academic-primary mb-6">Facebook Data Extractor</h2>
            <p className="text-academic-muted max-w-xl mx-auto italic font-serif text-lg leading-relaxed">
              A specialized utility for computational social science research, enabling automated structuring of public discourse and interaction data.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Logs & Errors */}
            <div className="lg:col-span-3 space-y-4">
              {errorStatus && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-500/10 border border-red-500/30 p-6 rounded-sm"
                >
                  <h4 className="text-red-400 font-mono text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                    {errorStatus.title}
                  </h4>
                  <p className="text-[11px] text-academic-muted leading-relaxed uppercase">{errorStatus.msg}</p>
                </motion.div>
              )}

              {isExtracting && (
                <div className="bg-black/20 border border-academic-border p-6 font-mono text-[9px] space-y-2 max-h-40 overflow-y-auto">
                  {logs.map((log, i) => (
                    <div key={i} className="flex gap-4">
                      <span className="text-academic-muted opacity-50">[{new Date().toLocaleTimeString()}]</span>
                      <span className={i === logs.length - 1 ? "text-academic-accent" : "text-academic-muted"}>
                        {i === logs.length - 1 ? "> " : "  "} {log}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Input Panel */}
            <div className="lg:col-span-2 space-y-10">
              <div className="bg-academic-surface p-10 border border-academic-border border-grid shadow-2xl">
                <div className="flex justify-between items-start mb-8 border-b border-academic-border pb-6">
                  <div className="flex items-center gap-4 text-academic-primary">
                    <div className="p-2 bg-academic-accent/10 rounded-full">
                      <Facebook size={20} className="text-academic-accent" />
                    </div>
                    <div>
                      <h3 className="font-mono text-xs uppercase tracking-widest">Extraction Method</h3>
                      <p className="text-[10px] text-academic-muted mt-1 uppercase">Source Configuration</p>
                    </div>
                  </div>
                  <div className="flex bg-academic-bg border border-academic-border p-1 rounded-sm">
                    <button 
                      onClick={() => setMode("synthesis")}
                      className={`px-3 py-1.5 text-[9px] font-mono uppercase tracking-widest transition-all ${mode === 'synthesis' ? 'bg-academic-accent text-white' : 'text-academic-muted hover:text-academic-primary'}`}
                    >
                      AI Synthesis
                    </button>
                    <button 
                      onClick={() => setMode("deep-scan")}
                      className={`px-3 py-1.5 text-[9px] font-mono uppercase tracking-widest transition-all ${mode === 'deep-scan' ? 'bg-academic-accent text-white' : 'text-academic-muted hover:text-academic-primary'}`}
                    >
                      Real Data (HTML)
                    </button>
                  </div>
                </div>
                
                <div className="space-y-6">
                  {mode === "synthesis" ? (
                    <AnimatePresence initial={false}>
                      {links.map((link, index) => (
                        <motion.div 
                          key={index}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="flex gap-4 group"
                        >
                          <div className="flex-1 relative">
                            <input
                              type="text"
                              value={link}
                              onChange={(e) => handleLinkChange(index, e.target.value)}
                              placeholder="https://www.facebook.com/posts/..."
                              className="w-full bg-academic-bg border border-academic-border p-4 text-sm font-mono text-academic-primary focus:outline-none focus:border-academic-accent transition-all pl-12"
                            />
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-academic-muted font-mono text-[10px]">
                              {String(index + 1).padStart(2, '0')}
                            </div>
                          </div>
                          <button 
                            onClick={() => handleRemoveLink(index)}
                            className="p-4 text-academic-muted hover:text-red-400 border border-academic-border hover:border-red-400/20 transition-all bg-academic-bg"
                          >
                            <Trash2 size={18} />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="p-4 bg-blue-50/10 border border-blue-500/20 rounded-sm mb-4">
                        <p className="text-[10px] text-blue-400 font-mono uppercase tracking-widest mb-2">Instructions for Real Data:</p>
                        <ul className="text-[10px] text-academic-muted leading-relaxed space-y-1 list-disc pl-4">
                          <li>Open the Facebook post in your browser.</li>
                          <li>Right-click on the page and select "View Page Source" or "Inspect".</li>
                          <li>Copy the entire code (Ctrl+A, Ctrl+C) and paste it below.</li>
                        </ul>
                      </div>
                      <textarea
                        value={rawHtml}
                        onChange={(e) => setRawHtml(e.target.value)}
                        placeholder="Paste Facebook Post HTML source code here..."
                        className="w-full h-48 bg-academic-bg border border-academic-border p-4 text-xs font-mono text-academic-primary focus:outline-none focus:border-academic-accent transition-all resize-none"
                      />
                    </motion.div>
                  )}
                  
                  {mode === "synthesis" && (
                    <button 
                      onClick={handleAddLink}
                      className="w-full py-4 border border-dashed border-academic-border text-academic-muted text-[10px] font-mono uppercase tracking-[0.3em] hover:border-academic-accent hover:text-academic-accent transition-all flex items-center justify-center gap-3 bg-academic-bg/50"
                    >
                      <Plus size={14} /> Add Source Link
                    </button>
                  )}
                </div>
              </div>

              {data && (
                <motion.div 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-academic-surface p-10 border border-academic-border border-grid overflow-hidden"
                >
                  <div className="flex justify-between items-center mb-8 border-b border-academic-border pb-6">
                    <div className="flex items-center gap-4 text-academic-primary">
                      <div className="p-2 bg-academic-accent/10 rounded-full">
                        <Table size={20} className="text-academic-accent" />
                      </div>
                      <div>
                        <h3 className="font-mono text-xs uppercase tracking-widest">Dataset Generation</h3>
                        <div className="flex items-center gap-3 mt-1">
                          <p className="text-[10px] text-academic-muted uppercase">{data.length} Observations Extracted</p>
                          {isAuthentic ? (
                            <span className="px-2 py-0.5 bg-green-500/10 text-green-400 border border-green-500/20 text-[8px] font-mono uppercase tracking-widest rounded-full">
                              Authentic Source
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 text-[8px] font-mono uppercase tracking-widest rounded-full">
                              AI Synthesis
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-6">
                      <button onClick={downloadCSV} className="text-academic-accent text-[10px] font-mono uppercase tracking-[0.2em] flex items-center gap-2 hover:brightness-125 transition-all">
                        <Download size={14} /> Export CSV
                      </button>
                      <button onClick={downloadJSON} className="text-academic-accent text-[10px] font-mono uppercase tracking-[0.2em] flex items-center gap-2 hover:brightness-125 transition-all">
                        <Download size={14} /> Export JSON
                      </button>
                    </div>
                  </div>

                  {/* Sentiment Distribution */}
                  {data[0]?.Sentiment && (
                    <div className="mb-10 p-6 bg-academic-bg border border-academic-border rounded-sm">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-[10px] font-mono uppercase tracking-[0.2em] text-academic-primary">Sentiment Distribution</h4>
                        <div className="flex gap-4 text-[9px] font-mono text-academic-muted">
                          {["good", "bad", "sad", "happy"].map(s => (
                            <div key={s} className="flex items-center gap-1.5">
                              <div className={`w-1.5 h-1.5 rounded-full ${
                                s === 'good' ? 'bg-green-500' : 
                                s === 'bad' ? 'bg-red-500' : 
                                s === 'sad' ? 'bg-blue-400' : 'bg-yellow-400'
                              }`} />
                              <span className="uppercase tracking-tighter">{s}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="h-2 w-full bg-academic-surface rounded-full overflow-hidden flex">
                        {["good", "bad", "sad", "happy"].map(s => {
                          const count = data.filter(d => String(d.Sentiment).toLowerCase() === s).length;
                          const percent = (count / data.length) * 100;
                          if (percent === 0) return null;
                          return (
                            <div 
                              key={s} 
                              style={{ width: `${percent}%` }}
                              className={`${
                                s === 'good' ? 'bg-green-500' : 
                                s === 'bad' ? 'bg-red-500' : 
                                s === 'sad' ? 'bg-blue-400' : 'bg-yellow-400'
                              } h-full border-r border-academic-bg last:border-0`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="overflow-x-auto rounded-sm border border-academic-border">
                    <table className="w-full text-[11px] font-mono whitespace-nowrap">
                      <thead>
                        <tr className="bg-academic-bg text-left">
                          {Object.keys(data[0]).map(header => (
                            <th key={header} className="p-4 border-b border-academic-border font-semibold text-academic-accent uppercase tracking-tighter">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.map((row, i) => (
                          <tr key={i} className="border-b border-academic-border hover:bg-academic-accent/5 transition-all">
                            {Object.values(row).map((val, j) => (
                              <td key={j} className="p-4 text-academic-secondary max-w-[200px] truncate">
                                {val}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Sidebar Controls */}
            <div className="space-y-10">
              <div className="bg-academic-surface p-10 border border-academic-border border-grid sticky top-32">
                <div className="flex items-center gap-4 mb-8 text-academic-primary border-b border-academic-border pb-6">
                  <div className="p-2 bg-academic-accent/10 rounded-full">
                    <Settings size={20} className="text-academic-accent" />
                  </div>
                  <div>
                    <h3 className="font-mono text-xs uppercase tracking-widest">Extraction Logic</h3>
                    <p className="text-[10px] text-academic-muted mt-1 uppercase">Parameter Selection</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {params.map(param => (
                    <label key={param} className="flex items-center justify-between cursor-pointer group py-2">
                      <span className={`text-[11px] font-mono tracking-wider transition-all ${selectedParams.includes(param) ? 'text-academic-primary' : 'text-academic-muted group-hover:text-academic-secondary'}`}>
                        {param}
                      </span>
                      <button 
                        onClick={() => toggleParam(param)}
                        className={`w-10 h-5 rounded-full p-1 transition-all ${selectedParams.includes(param) ? 'bg-academic-accent' : 'bg-academic-border'}`}
                      >
                        <motion.div 
                          animate={{ x: selectedParams.includes(param) ? 20 : 0 }}
                          className="w-3 h-3 bg-white rounded-full shadow-sm"
                        />
                      </button>
                    </label>
                  ))}
                </div>

                <button 
                  onClick={extractData}
                  disabled={isExtracting}
                  className={`w-full mt-12 py-5 bg-academic-primary text-academic-bg text-[10px] font-mono font-bold uppercase tracking-[0.3em] hover:bg-academic-accent transition-all disabled:opacity-20 flex items-center justify-center gap-4`}
                >
                  {isExtracting ? (
                    <>
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        className="w-4 h-4 border-2 border-academic-bg/20 border-t-academic-bg rounded-full"
                      />
                      Processing Data...
                    </>
                  ) : (
                    <>
                      Synthesize Dataset
                    </>
                  )}
                </button>

                <div className="mt-10 p-6 border border-academic-border rounded-sm bg-academic-bg/50">
                  <h4 className="text-[9px] font-mono uppercase tracking-[0.3em] text-academic-accent mb-3 font-bold">Privacy Protocol</h4>
                  <p className="text-[10px] text-academic-muted leading-relaxed italic">
                    All extraction processes adhere to ethical research guidelines. Private profile data is hashed to ensure participant anonymity in qualitative studies.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
