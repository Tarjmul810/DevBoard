import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Workflow } from "@/components/landing/Workflow";
import { Features } from "@/components/landing/Features";
import { Collaboration } from "@/components/landing/Collaboration";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[color:var(--bg)] text-[color:var(--text)] relative selection:bg-[color:var(--accent)]/30 selection:text-white">
      <Navbar />

      <main>
        <Hero />
        <Workflow />
        <Features />
        <Collaboration />
      </main>

      <Footer />
    </div>
  );
}