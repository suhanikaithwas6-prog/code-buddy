import React, { useState, useRef } from 'react';
import { 
  Code2, 
  Play, 
  RotateCcw, 
  AlertCircle, 
  CheckCircle2, 
  Lightbulb, 
  ChevronRight,
  FileCode,
  Languages,
  Loader2,
  Copy,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { analyzeCode, AnalysisResult, CodeError } from './services/geminiService';

const LANGUAGES = [
  { id: 'python', name: 'Python', icon: '🐍' },
  { id: 'c', name: 'C', icon: 'C' },
  { id: 'cpp', name: 'C++', icon: 'C++' },
  { id: 'java', name: 'Java', icon: '☕' },
];

export default function App() {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (!code.trim()) return;
    
    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeCode(code, language);
      setResult(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setCode('');
    setResult(null);
    setError(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCode(content);
    };
    reader.readAsText(file);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Code2 className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">CodeBuddy</h1>
            <span className="hidden sm:inline-block px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-full border border-indigo-100">
              Beginner Friendly
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center bg-slate-100 rounded-lg p-1">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => setLanguage(lang.id)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                    language === lang.id 
                      ? 'bg-white text-indigo-600 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <span className="mr-1.5">{lang.icon}</span>
                  {lang.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Side: Input */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-600">
                <FileCode className="w-5 h-5" />
                <h2 className="font-semibold">Your Code</h2>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-medium text-slate-500 hover:text-indigo-600 transition-colors flex items-center gap-1"
                >
                  Upload File
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  className="hidden" 
                  accept=".py,.c,.cpp,.java,.txt"
                />
                <span className="text-slate-300">|</span>
                <button 
                  onClick={handleReset}
                  className="text-xs font-medium text-slate-500 hover:text-red-600 transition-colors flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear
                </button>
              </div>
            </div>

            <div className="relative flex-1 min-h-[400px] bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={`Paste your ${language} code here...`}
                className="w-full h-full p-6 code-editor outline-none resize-none bg-transparent"
                spellCheck={false}
              />
              
              <div className="absolute bottom-6 right-6">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !code.trim()}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white shadow-lg transition-all active:scale-95 ${
                    isAnalyzing || !code.trim() 
                      ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                      : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-500/25'
                  }`}
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-current" />
                      Check Code
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* Right Side: Results */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-slate-600">
              <Lightbulb className="w-5 h-5" />
              <h2 className="font-semibold">Analysis & Help</h2>
            </div>

            <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[400px]">
              <AnimatePresence mode="wait">
                {!result && !isAnalyzing && !error && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col items-center justify-center p-12 text-center"
                  >
                    <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
                      <Languages className="w-10 h-10 text-indigo-500" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Ready to help!</h3>
                    <p className="text-slate-500 max-w-xs mx-auto">
                      Paste your code on the left and click "Check Code" to get friendly explanations and fixes.
                    </p>
                  </motion.div>
                )}

                {isAnalyzing && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col items-center justify-center p-12 text-center"
                  >
                    <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-6" />
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Analyzing your code...</h3>
                    <p className="text-slate-500">Our AI is looking for common mistakes and thinking of simple ways to explain them.</p>
                  </motion.div>
                )}

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex-1 flex flex-col items-center justify-center p-12 text-center"
                  >
                    <AlertCircle className="w-12 h-12 text-red-500 mb-6" />
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Oops! Something went wrong</h3>
                    <p className="text-slate-500 mb-6">{error}</p>
                    <button 
                      onClick={handleAnalyze}
                      className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition-colors"
                    >
                      Try Again
                    </button>
                  </motion.div>
                )}

                {result && !isAnalyzing && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex-1 overflow-y-auto p-6 space-y-6"
                  >
                    {/* Overall Feedback */}
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-emerald-900 text-sm">Feedback</h4>
                        <p className="text-emerald-800 text-sm leading-relaxed">{result.overallFeedback}</p>
                      </div>
                    </div>

                    {/* Errors List */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Detected Issues ({result.errors.length})</h4>
                      {result.errors.length === 0 ? (
                        <div className="text-center py-8">
                          <p className="text-slate-500 italic">No errors found! Great job!</p>
                        </div>
                      ) : (
                        result.errors.map((err, idx) => (
                          <ErrorCard key={idx} error={err} />
                        ))
                      )}
                    </div>

                    {/* Corrected Code */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Corrected Version</h4>
                        <button 
                          onClick={() => copyToClipboard(result.correctedCode)}
                          className="text-xs font-medium text-indigo-600 flex items-center gap-1 hover:underline"
                        >
                          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          {copied ? 'Copied!' : 'Copy Code'}
                        </button>
                      </div>
                      <div className="rounded-xl overflow-hidden border border-slate-200 text-sm">
                        <SyntaxHighlighter 
                          language={language} 
                          style={oneLight}
                          customStyle={{ margin: 0, padding: '1.5rem' }}
                        >
                          {result.correctedCode}
                        </SyntaxHighlighter>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-400 text-sm">
            Designed for students to learn from their mistakes. Keep coding! 🚀
          </p>
        </div>
      </footer>
    </div>
  );
}

function ErrorCard({ error }: { error: CodeError }) {
  const typeColors = {
    syntax: 'bg-red-50 text-red-700 border-red-100',
    logical: 'bg-orange-50 text-orange-700 border-orange-100',
    style: 'bg-blue-50 text-blue-700 border-blue-100',
    missing: 'bg-purple-50 text-purple-700 border-purple-100',
  };

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${typeColors[error.type]}`}>
            {error.type}
          </span>
          <span className="text-xs font-medium text-slate-500">Line {error.line}</span>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <p className="text-slate-700 text-sm leading-relaxed">
          {error.explanation}
        </p>
        <div className="bg-slate-900 rounded-lg p-3 flex items-start gap-2">
          <ChevronRight className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <code className="text-emerald-400 text-xs font-mono break-all">
            {error.suggestion}
          </code>
        </div>
      </div>
    </div>
  );
}
