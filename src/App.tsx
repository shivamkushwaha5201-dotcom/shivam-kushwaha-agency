import React, { useState } from 'react';
import { GuidePage } from './components/GuidePage';
import { type Page } from './search/pages';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TrustedByMarquee } from './components/TrustedByMarquee';
import { TrustSection } from './components/TrustSection';
import { ServicesSection } from './components/ServicesSection';
import { ClientSuccessSection } from './components/ClientSuccessSection';
import { AboutSection } from './components/AboutSection';
import { FaqSection } from './components/FaqSection';
import { CtaSection } from './components/CtaSection';
import { Footer } from './components/Footer';
import { LegalPage } from './components/LegalPage';
import { ServicePage } from './components/ServicePage';
import { BackToTop } from './components/BackToTop';
import { ScrollProgressBar } from './components/ui/ScrollProgressBar';
import { AmbientMintBackground } from './components/ui/AmbientMintBackground';
import { SectionTransitionGlow } from './components/ui/SectionTransitionGlow';
import { ContactPanelModal } from './components/ContactPanelModal';

export default function App({ page }: { page: Page }) {
  const [isContactPanelOpen, setIsContactPanelOpen] = useState(false);
  const currentView = page.path === '/about' ? 'about' :
    ['/terms', '/privacy'].includes(page.path) ? 'legal' :
    page.serviceId ? 'service' : 'home';
  const handleOpenContactPanel = () => setIsContactPanelOpen(true);
  const handleCloseContactPanel = () => setIsContactPanelOpen(false);
  const scrollToContact = () => window.location.assign('/#contact');
  const handleBackToHome = () => window.location.assign('/');
  const handleOpenPortfolio = () => window.location.assign('/portfolio');

  return (
      <div className="min-h-screen bg-[#FFFFFF] hero-global-bg text-[#111111] flex flex-col selection:bg-[#459B45]/20 selection:text-[#246B32] font-sans relative">
        {/* Global Continuous Soft Mint Ambient Background & Animated Organic Mesh */}
        <AmbientMintBackground />
        
        <ScrollProgressBar />

        {/* Top Sticky Navbar */}
        <Navbar
          onOpenAudit={scrollToContact}
          onOpenBooking={scrollToContact}
          onOpenContactPanel={handleOpenContactPanel}
          isAboutPage={currentView === 'about'}
          isLegalPage={currentView === 'legal'}
          isServicePage={currentView === 'service'}
        />

        {page.path === '/404' ? (
          <main className="relative mx-auto px-6 pt-32 pb-20"><h1 className="text-4xl font-bold">Page not found</h1><p className="my-4">This address has no page. Browse our <a className="underline" href="/services">marketing services</a> or <a className="underline" href="/contact">contact the team</a>.</p></main>
        ) : page.guide ? <GuidePage guide={page.guide} /> : currentView === 'legal' ? (
          <LegalPage
            initialTab={page.path === '/terms' ? 'terms' : 'privacy'}
            onBackToHome={handleBackToHome}
            onOpenBooking={scrollToContact}
          />
        ) : currentView === 'service' ? (
          <ServicePage
            serviceId={page.serviceId!}
            onBackToHome={handleBackToHome}
            onOpenBooking={scrollToContact}
            onOpenPortfolio={handleOpenPortfolio}
          />
        ) : currentView === 'about' ? (
          <main className="flex-1 relative z-20 pt-20 md:pt-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
              <button
                onClick={handleBackToHome}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFFFF] border border-[#E5E9E5] hover:border-[#459B45] text-xs font-semibold text-[#246B32] hover:text-[#111111] transition-all cursor-pointer shadow-2xs group"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                <span>Back to Home</span>
              </button>
            </div>
            <AboutSection onOpenBooking={scrollToContact} />
          </main>
        ) : (
          /* Main Agency Storytelling Journey */
          <main className="flex-1 relative z-20">
            {/* 01. Hero Section (Strategic Growth, Launch & Positioning) */}
            <HeroSection
              onOpenBooking={scrollToContact}
            />

            {/* 02. Supported Product Launches Marquee */}
            <TrustedByMarquee />

            {/* Transition Glow & Particles */}
            <SectionTransitionGlow />

            {/* 03. Strategic Growth Services — Flagship Product Hunt & Supporting Growth Channels */}
            <ServicesSection />

            {/* Transition Glow & Particles */}
            <SectionTransitionGlow />

            {/* 05. Growth Systems & Brand Architecture (Tiger & Doorway) */}
            <TrustSection onOpenBooking={scrollToContact} />

            {/* Transition Glow & Particles */}
            <SectionTransitionGlow />

            {/* 06. Client Feedback & Verified Outcomes */}
            <ClientSuccessSection
              onOpenBooking={scrollToContact}
              onOpenPortfolio={handleOpenPortfolio}
            />

            {/* Transition Glow & Particles */}
            <SectionTransitionGlow />

            {/* 12. FAQs */}
            <FaqSection onOpenBooking={scrollToContact} />

            {/* 13. Final CTA (Let's Build Your Next Growth Move) */}
            <CtaSection onOpenContactPanel={handleOpenContactPanel} />
          </main>
        )}

        {/* Minimal Premium Footer */}
        <Footer
          onOpenBooking={scrollToContact}
          onOpenContactPanel={handleOpenContactPanel}
        />

        {/* Floating Back to Top Button */}
        <BackToTop />

        {/* Get in Touch Quick Contact Panel / Modal */}
        <ContactPanelModal
          isOpen={isContactPanelOpen}
          onClose={handleCloseContactPanel}
          onOpenBooking={scrollToContact}
        />
      </div>
  );
}
