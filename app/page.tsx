'use client';

import { useState } from 'react';
import { 
  Sparkles, 
  Search, 
  BookOpen, 
  Clock, 
  MonitorPlay, 
  ArrowUpRight, 
  CheckCircle2, 
  Layers, 
  Compass,
  AlertCircle,
  Loader2,
  ChevronRight,
  Download
} from 'lucide-react';

interface RoadmapData {
  technology: string;
  explanation: string;
  roadmapMilestones: Array<{
    phaseName: string;
    estimatedWeeks: number;
    description: string;
  }>;
  syllabus: Array<{
    module: string;
    moduleDescription: string;
    topics: Array<{
      topicName: string;
      detail: string;
    }>;
  }>;
  youtubeResources: Array<{
    channelName: string;
    recommendedSearchQuery: string;
    reason: string;
  }>;
}

export default function RoadmapGenerator() {
  const [topic, setTopic] = useState('');
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);
    setRoadmap(null);

    try {
      const response = await fetch('/api/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate roadmap');
      }

      // CRITICAL: This updates the state so the UI renders the roadmap
      setRoadmap(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
const handleDownloadPDF = async () => {
    if (!roadmap) return;
    setIsDownloading(true);

    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const element = document.getElementById('roadmap-content');
      
      if (!element) {
        throw new Error('Roadmap content not found!');
      }

      // Clone the element to avoid modifying the DOM
      const clonedElement = element.cloneNode(true) as HTMLElement;
      
      // Remove all Tailwind classes to prevent oklab color parsing
      const removeClasses = (node: Element) => {
        node.removeAttribute('class');
        Array.from(node.children).forEach(child => removeClasses(child));
      };
      removeClasses(clonedElement);
      
      // Add basic PDF-safe inline styles
      clonedElement.style.backgroundColor = '#ffffff';
      clonedElement.style.color = '#000000';
      clonedElement.style.padding = '32px';
      clonedElement.style.fontFamily = 'Arial, sans-serif';
      clonedElement.style.lineHeight = '1.6';

      const options: any = {
        margin: 10,
        filename: `${roadmap.technology.toLowerCase().replace(/\s+/g, '-')}-roadmap.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
          scale: 2, 
          useCORS: true, 
          logging: false,
          backgroundColor: '#ffffff'
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      await html2pdf().from(clonedElement).set(options).save();
      
    } catch (err) {
      console.error('Failed to download PDF:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50/50 text-slate-900 selection:bg-blue-500 selection:text-white">
      <div className="absolute inset-0 -z-10 h-[500px] w-full bg-gradient-to-b from-blue-50/60 via-indigo-50/30 to-transparent" />

      <div className="max-w-5xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        
        {/* Hero Section */}
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-100/80 text-blue-700 border border-blue-200/60 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            <span>AI-Powered Learning Intelligence</span>
          </div>

          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Your Personal <br />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Learning Roadmap
            </span>
          </h1>

          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Get comprehensive, personalized learning paths with structured syllabus, milestone phases, and curated resources for any technology you want to master.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSubmit} className="relative max-w-2xl mx-auto pt-2">
            <div className="relative flex items-center">
              <Search className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="What do you want to master? (e.g., Next.js App Router)"
                className="w-full pl-12 pr-36 py-4 rounded-2xl bg-white border border-slate-200/80 text-slate-900 placeholder:text-slate-400 shadow-lg shadow-slate-200/40 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm sm:text-base disabled:opacity-60"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !topic.trim()}
                className="absolute right-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium text-sm rounded-xl hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition shadow-md shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <span>Generate</span>
                    <Compass className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="max-w-2xl mx-auto p-4 rounded-2xl bg-red-50 border border-red-200/80 text-red-700 flex items-center gap-3 text-sm shadow-xs">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
            <p><strong>Error:</strong> {errorMessage}</p>
          </div>
        )}

        {/* Skeleton Loader */}
        {isLoading && (
          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-8 animate-pulse max-w-4xl mx-auto">
            <div className="space-y-3">
              <div className="h-8 bg-slate-200 rounded-lg w-1/3" />
              <div className="h-4 bg-slate-100 rounded-md w-3/4" />
            </div>
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="h-5 bg-slate-200 rounded-md w-1/4" />
              <div className="h-20 bg-slate-100 rounded-xl w-full" />
              <div className="h-20 bg-slate-100 rounded-xl w-full" />
            </div>
          </div>
        )}

        {/* Generated Roadmap Output */}
        {roadmap && (
          <div className="space-y-6">
            {/* Download Action Bar */}
            <div className="flex justify-end max-w-5xl mx-auto px-2">
              <button
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white font-medium text-sm rounded-xl hover:bg-slate-800 transition shadow-sm disabled:opacity-50"
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating PDF...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                  </>
                )}
              </button>
            </div>

            {/* This container will be captured and converted to PDF */}
            <div 
              id="roadmap-content" 
              className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-xl shadow-slate-200/50 space-y-12 transition-all"
            >
              
              {/* Header Summary */}
              <div className="space-y-3 border-b border-slate-100 pb-8">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Curriculum Overview</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                  {roadmap.technology}
                </h2>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed pt-1">
                  {roadmap.explanation}
                </p>
              </div>

              {/* Timeline Section */}
              {roadmap.roadmapMilestones && roadmap.roadmapMilestones.length > 0 && (
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Learning Path & Timeline</h3>
                      <p className="text-xs text-slate-500">Step-by-step sequential milestones</p>
                    </div>
                  </div>

                  <div className="relative border-l-2 border-slate-200 ml-4 sm:ml-6 space-y-8 pl-6 sm:pl-8">
                    {roadmap.roadmapMilestones.map((milestone, i) => (
                      <div key={i} className="relative group">
                        <div className="absolute -left-[31px] sm:-left-[39px] top-1 h-5 w-5 rounded-full bg-white border-4 border-blue-600 shadow-xs" />
                        <div className="bg-slate-50/80 border border-slate-200/70 p-5 rounded-2xl shadow-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <h4 className="text-lg font-semibold text-slate-900">
                              {milestone.phaseName}
                            </h4>
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200/60">
                              <Clock className="w-3 h-3" />
                              ~{milestone.estimatedWeeks} {milestone.estimatedWeeks === 1 ? 'Week' : 'Weeks'}
                            </span>
                          </div>
                          <p className="text-slate-600 text-sm leading-relaxed">
                            {milestone.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Detailed Syllabus Section */}
              {roadmap.syllabus && roadmap.syllabus.length > 0 && (
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Comprehensive Syllabus</h3>
                      <p className="text-xs text-slate-500">Granular module-by-module breakdown of all technical concepts</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {roadmap.syllabus.map((mod, i) => (
                      <div
                        key={i}
                        className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-6"
                      >
                        <div className="border-b border-slate-100 pb-4">
                          <div className="flex items-center gap-3 mb-1">
                            <span className="flex items-center justify-center w-7 h-7 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-xs">
                              0{i + 1}
                            </span>
                            <h4 className="font-bold text-slate-900 text-lg sm:text-xl">
                              {mod.module}
                            </h4>
                          </div>
                          {mod.moduleDescription && (
                            <p className="text-sm text-slate-500 pl-10">
                              {mod.moduleDescription}
                            </p>
                          )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 pt-2">
                          {mod.topics?.map((topic, j) => (
                            <div 
                              key={j}
                              className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-1.5"
                            >
                              <div className="flex items-start gap-2">
                                <ChevronRight className="w-4 h-4 text-indigo-600 shrink-0 mt-1" />
                                <h5 className="font-semibold text-slate-900 text-sm">
                                  {topic.topicName}
                                </h5>
                              </div>
                              <p className="text-xs text-slate-600 pl-6 leading-relaxed">
                                {topic.detail}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* YouTube Resources Section */}
              {roadmap.youtubeResources && roadmap.youtubeResources.length > 0 && (
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-red-50 text-red-600 border border-red-100">
                      <MonitorPlay className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Recommended Video Resources</h3>
                      <p className="text-xs text-slate-500">Curated YouTube search queries and references</p>
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {roadmap.youtubeResources.map((resource, i) => (
                      <div
                        key={i}
                        className="group flex flex-col justify-between p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs"
                      >
                        <div className="space-y-3">
                          <span className="text-xs font-semibold text-slate-400">
                            Channel Suggestion
                          </span>
                          <h4 className="font-bold text-slate-900 text-base">
                            {resource.channelName}
                          </h4>
                          <p className="text-xs text-slate-500 leading-relaxed">
                            {resource.reason}
                          </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-slate-100">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 bg-red-50 px-3 py-1.5 rounded-lg w-full truncate">
                            <Search className="w-3 h-3 shrink-0" />
                            <span className="truncate">"{resource.recommendedSearchQuery}"</span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}