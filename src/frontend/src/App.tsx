import { Toaster } from "@/components/ui/sonner";
import { InstitutionFormPage } from "@/pages/InstitutionFormPage";
import { RecordsPage } from "@/pages/RecordsPage";
import type { InstitutionRecord } from "@/types/institution";
import { Building2, ClipboardList, GraduationCap } from "lucide-react";
import { useState } from "react";

type View = "form" | "records";

export default function App() {
  const [view, setView] = useState<View>("form");
  const [records, setRecords] = useState<InstitutionRecord[]>([]);

  const handleSubmit = (record: InstitutionRecord) => {
    setRecords((prev) => [record, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-primary shadow-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo / Brand */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 bg-accent/20 rounded-lg flex items-center justify-center border border-accent/30">
              <GraduationCap className="w-5 h-5 text-accent" />
            </div>
            <div className="leading-tight">
              <p className="font-display font-bold text-primary-foreground text-base leading-none">
                EduRegistry
              </p>
              <p className="text-primary-foreground/60 text-xs hidden sm:block">
                Institution Data Portal
              </p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-1" aria-label="Main navigation">
            <button
              type="button"
              onClick={() => setView("form")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                view === "form"
                  ? "bg-accent/20 text-accent border border-accent/30"
                  : "text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"
              }`}
              data-ocid="nav.form.link"
            >
              <Building2 className="w-4 h-4" />
              <span className="hidden sm:inline">Submit Form</span>
              <span className="sm:hidden">Form</span>
            </button>
            <button
              type="button"
              onClick={() => setView("records")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                view === "records"
                  ? "bg-accent/20 text-accent border border-accent/30"
                  : "text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"
              }`}
              data-ocid="nav.records.link"
            >
              <ClipboardList className="w-4 h-4" />
              <span className="hidden sm:inline">View Records</span>
              <span className="sm:hidden">Records</span>
              {records.length > 0 && (
                <span className="ml-1 bg-accent text-accent-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {records.length}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === "form" ? (
          <InstitutionFormPage onSubmit={handleSubmit} />
        ) : (
          <RecordsPage records={records} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-8">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <GraduationCap className="w-4 h-4" />
            <span>
              EduRegistry — Educational Institution Data Collection Portal
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>

      <Toaster position="top-right" richColors />
    </div>
  );
}
