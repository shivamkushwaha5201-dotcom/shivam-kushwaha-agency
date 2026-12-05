import React from 'react';
import { servicePath } from '../search/pages';
import { guides } from '../search/content';
import { ArrowUp, Mail, Phone } from 'lucide-react';
import { CONTACT_INFO, SERVICES_DATA } from '../data/portfolioData';
import brandLogo from '../assets/images/0BB3492B-F314-44D3-BEB0-48FA1559EF8C.png';
import brandLogoWebp from '../assets/images/brand_logo_opt.webp';

interface FooterProps {
  onOpenBooking: () => void;
  onOpenAudit?: () => void;
  onOpenLegal?: (tab: 'privacy' | 'terms') => void;
  onOpenContactPanel?: () => void;
}

export const Footer: React.FC<FooterProps> = React.memo(({ onOpenContactPanel }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#F7F9F7]/75 backdrop-blur-[1.5px] text-[#555B55] pt-16 pb-12 border-t border-[#E5E9E5] relative overflow-hidden font-sans z-20">
      {/* Soft Ambient Mint Glow with Continuous Breathing Motion */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 bg-radial-mint-ambient animate-section-glow opacity-75"
        />
        <div
          className="absolute -bottom-10 left-1/3 w-[500px] h-[500px] rounded-full animate-ambient-float-1 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(69, 155, 69, 0.12) 0%, rgba(229, 245, 229, 0.40) 45%, transparent 70%)',
            filter: 'blur(70px)',
          }}
        />
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E5E9E5]">
          
          {/* Agency Logo & Description (Col 1-5) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-[#459B45] p-0.5 bg-[#FFFFFF] flex items-center justify-center shrink-0">
                <picture className="w-full h-full block">
                  <source srcSet={brandLogoWebp} type="image/webp" />
                  <img
                    src={brandLogo}
                    alt="AxentAI Labs"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover rounded-full"
                    referrerPolicy="no-referrer"
                  />
                </picture>
              </div>
              <div>
                <span className="font-bold text-lg text-[#111111] tracking-tight">
                  AxentAI Labs
                </span>
                <span className="block text-[10px] uppercase font-semibold tracking-wider text-[#555B55]">
                  AI &amp; SaaS Growth Marketing Agency
                </span>
              </div>
            </div>

            <p className="text-xs text-[#555B55] leading-relaxed max-w-sm">
              Growth systems for AI and SaaS founders, startups, and modern brands. We combine flagship Product Hunt launch support with ongoing LinkedIn personal branding, company page management, X operations, and creator partnerships.
            </p>

            <div className="text-xs text-[#246B32] font-semibold">
              Direct founder-to-founder strategic execution.
            </div>
          </div>

          {/* Core Services (Col 6-8) */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
              Services
            </h4>
            <ul className="space-y-2 text-xs">
              {SERVICES_DATA.map((srv) => (
                <li key={srv.id}>
                  <a 
                    href={servicePath(srv.id)}
                    className="text-[#555B55] hover:text-[#246B32] transition-colors"
                  >
                    {srv.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social Links (Col 9-12) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
              Contact & Social
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a 
                  href={`mailto:${CONTACT_INFO.email}`} 
                  className="text-[#111111] hover:text-[#246B32] transition-colors flex items-center gap-2 group"
                >
                  <Mail className="w-3.5 h-3.5 text-[#246B32] shrink-0" />
                  <span className="font-semibold group-hover:underline">{CONTACT_INFO.email}</span>
                </a>
                <span className="text-[10px] text-[#555B55] pl-5.5 block">Official Agency Contact</span>
              </li>
              <li>
                <a 
                  href={CONTACT_INFO.whatsapp} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-[#555B55] hover:text-emerald-600 transition-colors flex items-center gap-2"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{CONTACT_INFO.phone}</span>
                </a>
              </li>
              <li className="pt-1">
                <a 
                  href={CONTACT_INFO.agencyLinkedIn} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-[#555B55] hover:text-[#246B32] transition-colors"
                >
                  LinkedIn — AxentAI Labs
                </a>
              </li>
              <li>
                <a 
                  href={CONTACT_INFO.founderX}
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-[#555B55] hover:text-[#246B32] transition-colors"
                >
                  Founder on X
                </a>
              </li>
              {onOpenContactPanel && (
                <li className="pt-1.5">
                  <button
                    type="button"
                    onClick={onOpenContactPanel}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF7EA] hover:bg-[#D8F0D8] border border-[#CDECCF] text-[11px] font-semibold text-[#246B32] transition-colors cursor-pointer"
                  >
                    <span>Get in Touch</span>
                    <span>→</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

        </div>

        <nav aria-label="Founder resources" className="flex flex-wrap gap-x-5 gap-y-3 py-5 border-b border-[#E5E9E5] text-sm text-[#246B32]">
          <a href="/services">All services</a><a href="/portfolio">Launch portfolio</a><a href="/blogs">Blog</a>
          {guides.map(guide => <a key={guide.path} href={guide.path}>{guide.heading}</a>)}
        </nav>
        {/* Bottom Bar: Copyright & Legal */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#555B55]">
          <div>
            © {new Date().getFullYear()} AxentAI Labs. All rights reserved.
          </div>

          <div className="flex items-center gap-6">
            <a href="/privacy"
              className="text-[#555B55] hover:text-[#246B32] transition-colors cursor-pointer"
            >
              Privacy Policy
            </a>
            <a href="/terms"
              className="text-[#555B55] hover:text-[#246B32] transition-colors cursor-pointer"
            >
              Terms of Service
            </a>
            <button
              onClick={scrollToTop}
              className="text-[#555B55] hover:text-[#246B32] inline-flex items-center gap-1 transition-colors cursor-pointer"
              aria-label="Back to top"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
});
