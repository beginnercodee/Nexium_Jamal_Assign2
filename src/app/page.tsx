"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast, Toaster } from "sonner";
import { Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DEMO_SAMPLES, DEMO_STORAGE_KEY, isSampleUrl, readHistory, saveSample, deleteSample, type SampleUrl } from "@/lib/demo-history";
import ThemeToggle from "@/components/ThemeToggle";
import ParticlesBG from "@/components/ParticlesBG";

const browserStorage = () => window.localStorage;

export default function Home() {
  const [url, setUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [urduTranslation, setUrduTranslation] = useState("");
  const [showBanner, setShowBanner] = useState(false);
  const [notSaved, setNotSaved] = useState(false);
  const [savedSummaries, setSavedSummaries] = useState<SampleUrl[]>([]);
  const summaryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const refresh = () => {
      const result = readHistory(browserStorage);
      if (result.ok) setSavedSummaries(result.urls);
    };
    refresh();
    const handleStorage = (event: StorageEvent) => {
      if (event.key === DEMO_STORAGE_KEY || event.key === null) refresh();
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (!showBanner) return;
    const timer = window.setTimeout(() => setShowBanner(false), 3000);
    return () => window.clearTimeout(timer);
  }, [showBanner]);

  useEffect(() => {
    if (summary) summaryRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [summary]);

  const handleDelete = (sampleUrl: SampleUrl) => {
    if (!window.confirm("Are you sure you want to delete this summary?")) return;
    const result = deleteSample(browserStorage, sampleUrl);
    if (!result.ok) {
      toast.error("Could not update browser history. Please try again.");
      return;
    }
    setSavedSummaries(result.urls);
    toast.success("Summary deleted from this browser.");
  };

  const handleSubmit = () => {
    const sampleUrl = url.trim();
    if (!isSampleUrl(sampleUrl)) {
      setSummary("");
      setUrduTranslation("");
      setShowBanner(false);
      setNotSaved(false);
      toast.info("Choose one of the two demo URLs. This demo does not fetch live blogs.");
      return;
    }

    const sample = DEMO_SAMPLES[sampleUrl];
    setSummary(sample.summary);
    setUrduTranslation(sample.urdu);
    setUrl("");

    const result = saveSample(browserStorage, sampleUrl);
    if (result.ok) {
      setSavedSummaries(result.urls);
      setNotSaved(false);
      setShowBanner(true);
      toast.success("Sample summary saved in this browser.");
    } else {
      setShowBanner(false);
      setNotSaved(true);
      toast.info("Summary ready. Not saved because browser storage is unavailable.");
    }
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="relative z-10 flex items-center justify-center min-h-screen p-4 sm:p-6 lg:p-8 bg-gradient-to-tr from-sky-500 via-indigo-600 to-purple-800 dark:from-sky-500 dark:via-indigo-600 dark:to-purple-800 light:from-blue-100 light:via-purple-100 light:to-pink-100 overflow-hidden"
    >
      <ParticlesBG />
      <div className="absolute top-4 right-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <ThemeToggle />
        </motion.div>
      </div>
      <Toaster className="animate-fade-in-fast"

        position="top-right"
        richColors
        theme="system"
        toastOptions={{
          classNames: {
            toast: "rounded-lg shadow-lg border dark:border-white/10",
            title: "font-bold",
            description: "text-sm opacity-80",
          },
        }}
      />

      <div className="w-full max-w-2xl space-y-6 px-2 sm:px-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Card className="mt-6 bg-white/80 dark:bg-black/30 backdrop-blur-md rounded-xl shadow-lg animate-glow-border">

            <CardContent className="space-y-4 mt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🧠</span>
                  <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 text-transparent bg-clip-text drop-shadow-md animate-shimmer-text">
                    Nexium Summarizer
                  </h1>
                </div>
              </div>

              {showBanner && (
                <div className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 text-sm px-4 py-2 rounded-lg shadow-md transition">
                  ✅ Sample summary saved in this browser!
                </div>
              )}

              <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                🔗 Enter a demo blog URL:
              </h2>

              <p className="text-sm text-gray-700 dark:text-white/90">Interactive sample demo. Uses two built-in summaries and does not fetch live blogs. History stays in this browser.</p>

              <div className="space-y-4 sm:space-y-2">
                <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  type="url"
                  placeholder="Enter demo blog URL"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                  className="flex-1 bg-white/90 dark:bg-gray-800/50 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                />

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="animate-glow-border rounded-md"
                >
                  <motion.button
                    onClick={handleSubmit}
                    whileTap={{ scale: 0.97 }}
                    className="py-2 px-4 rounded-md bg-gradient-to-r from-purple-600 via-pink-500 to-yellow-400 text-white shadow-md w-full sm:w-auto button font-semibold"
                  >
                    🚀 Summarize
                  </motion.button>
                </motion.div>

                </div>
              </div>

              {/* Demo URLs Section */}
              <Card className="mt-4 bg-white/60 dark:bg-black/30 border border-gray-200 dark:border-white/20 backdrop-blur-sm">

                <CardContent className="p-4">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-white/90 mb-3">🎯 Try These Demo URLs:</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      onClick={() => setUrl("https://example.com/blog1")}
                      className="p-3 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 hover:from-blue-500/30 hover:to-cyan-500/30 border border-blue-300/50 dark:border-blue-300/30 rounded-lg text-left transition-all"
                    >
                      <div className="text-sm font-medium text-blue-800 dark:text-blue-200">📈 Productivity Blog</div>
                      <div className="text-xs text-blue-600 dark:text-blue-200/70 mt-1">Early rising & focus tips</div>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      onClick={() => setUrl("https://example.com/blog2")}
                      className="p-3 bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 border border-purple-300/50 dark:border-purple-300/30 rounded-lg text-left transition-all"
                    >
                      <div className="text-sm font-medium text-purple-800 dark:text-purple-200">🧘 Mindfulness Blog</div>
                      <div className="text-xs text-purple-600 dark:text-purple-200/70 mt-1">Digital detox & mental health</div>
                    </motion.button>
                  </div>
                </CardContent>
              </Card>

            </CardContent>
          </Card>
        </motion.div>

        {/* Show summarized result */}
        <AnimatePresence>
          {summary && (
            <motion.div
              ref={summaryRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.4 }}
            >
              <Card className="mt-6 bg-white/80 dark:bg-black/30 rounded-xl shadow-lg backdrop-blur-md animate-glow-border">
                <CardContent className="space-y-3 p-6">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-white animate-gradient-shimmer">
                    📝 Sample Summary:
                  </h2>
                  <motion.p
                    className="p-3 rounded-md bg-gray-50 dark:bg-white/10 backdrop-blur text-sm text-gray-700 dark:text-gray-100 border border-gray-200 dark:border-white/20"
                  >
                    {summary}
                  </motion.p>
                  <h2 className="text-lg font-semibold mt-4 text-gray-800 dark:text-white animate-gradient-shimmer">
                    🌐 Urdu Translation:
                  </h2>
                  <motion.p
                    className="p-3 rounded-md bg-gray-50 dark:bg-white/10 backdrop-blur text-sm text-gray-700 dark:text-gray-100 border border-gray-200 dark:border-white/20"
                  >
                    {urduTranslation}
                  </motion.p>
                  {notSaved && <p role="status" className="text-sm text-gray-700 dark:text-white/90">Not saved; you can still view this summary.</p>}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {savedSummaries.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8 text-center text-gray-700 dark:text-white/90"
          ></motion.div>
        )}

        {/* Saved summaries */}
        {savedSummaries.length > 0 && (
          <AnimatePresence>
            <motion.div
              key="saved-list"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileHover={{ boxShadow: "0 0 20px rgba(0, 0, 0, 0.1)" }}
                transition={{ duration: 0.6 }}
                className="dark:hover:shadow-white/15"
              >
                <Card className="bg-white/80 dark:bg-black/30 rounded-xl backdrop-blur-md border border-gray-200 dark:border-white/10 shadow-lg transition-shadow animate-glow-border">
                  <CardContent className="p-4 space-y-3">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white animate-gradient-shimmer">
                      📚 Saved in this browser:
                    </h2>

                    <AnimatePresence>
                      {savedSummaries.map((sampleUrl, index) => (
                        <motion.div
                          key={sampleUrl}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.4, delay: index * 0.1 }}
                          className="group relative p-4 border rounded-lg bg-gray-50 dark:bg-gray-900 
                            border-gray-200 dark:border-gray-700
                            hover:shadow-lg hover:shadow-blue-200/50 
                            dark:hover:shadow-indigo-300/40 
                            dark:hover:shadow-pink-500/30 transition-all"
                        >
                          <a
                            href={sampleUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-blue-600 dark:text-blue-400 underline break-words hover:text-blue-800 dark:hover:text-blue-300"
                          >
                            {sampleUrl}
                          </a>
                          <p className="text-sm mt-2 text-gray-800 dark:text-gray-100 transition duration-300 break-words">
                            {DEMO_SAMPLES[sampleUrl].summary}
                          </p>

                          <motion.button
                            onClick={() => handleDelete(sampleUrl)}
                            whileHover={{ scale: 1.2, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 300 }}
                            className="absolute top-2 right-2 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition opacity-0 group-hover:opacity-100"
                            aria-label="Delete summary"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        )}

        {savedSummaries.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8 text-center text-gray-700 dark:text-white/80 space-y-3"
          >
            <p className="text-xl font-semibold">🕊️ No saved summaries yet</p>
            <p className="text-sm animate-pulse">
              Choose a demo URL and hit summarize!
            </p>
          </motion.div>
        )}
      </div>
    </motion.main>
  );
}