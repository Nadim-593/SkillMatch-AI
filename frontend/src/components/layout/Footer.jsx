import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Brain, Heart, Shield, FileText, Info, Mail, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Footer() {
  const { user } = useAuth();
  const [activeModal, setActiveModal] = useState(null);

  const quickLinksByRole = {
    candidate: [
      { label: 'Dashboard', to: '/candidate/dashboard' },
      { label: 'My Profile', to: '/candidate/profile' },
      { label: 'Browse Jobs', to: '/candidate/jobs' },
      { label: 'CV Upload & Review', to: '/candidate/cv' },
      { label: 'Match Reports', to: '/candidate/matches' },
      { label: 'History', to: '/candidate/history' },
    ],
    recruiter: [
      { label: 'Dashboard', to: '/recruiter/dashboard' },
      { label: 'Job Postings', to: '/recruiter/jobs' },
      { label: 'Ranked Candidates', to: '/recruiter/candidates' },
    ],
    admin: [
      { label: 'Dashboard', to: '/admin/dashboard' },
      { label: 'Users', to: '/admin/users' },
      { label: 'All Jobs', to: '/admin/jobs' },
      { label: 'Skill Taxonomy', to: '/admin/skills' },
      { label: 'Learning Resources', to: '/admin/resources' },
    ],
  };

  const quickLinks = (user?.role && quickLinksByRole[user.role]) || quickLinksByRole.candidate;

  const features = [
    { label: 'AI Job Matching', desc: 'Hybrid 60% skill overlap + 40% dense semantic similarity' },
    { label: 'CV Analysis', desc: 'Automated skill extraction with in-text verifiable evidence' },
    { label: 'Skill Gap Analysis', desc: 'Granular classification into matched, partial, and missing skills' },
    { label: 'Learning Recommendations', desc: 'Curated official documentation and tutorials without LLM hallucination' },
  ];

  const supportItems = [
    { key: 'about', label: 'About Us', icon: Info },
    { key: 'contact', label: 'Contact', icon: Mail },
    { key: 'privacy', label: 'Privacy Policy', icon: Shield },
    { key: 'terms', label: 'Terms & Conditions', icon: FileText },
  ];

  const renderModalContent = () => {
    switch (activeModal) {
      case 'about':
        return (
          <>
            <h3 className="text-base font-bold text-gray-900 mb-2">About SkillMatch AI</h3>
            <p className="text-xs text-gray-600 leading-relaxed mb-3">
              SkillMatch AI is an AI-powered job–candidate matching and skill gap analysis platform.
              It bridges the gap between candidate resumes and modern job requirements using transparent,
              explainable artificial intelligence.
            </p>
            <p className="text-xs text-gray-600 leading-relaxed">
              Our core mission is human empowerment: providing candidates and recruiters with actionable analytics
              while strictly prohibiting automated hiring or rejection decisions.
            </p>
          </>
        );
      case 'contact':
        return (
          <>
            <h3 className="text-base font-bold text-gray-900 mb-2">Contact & Inquiries</h3>
            <p className="text-xs text-gray-600 leading-relaxed mb-3">
              Have questions or feedback about the matching algorithms or learning pathways? Reach out to our team:
            </p>
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-xs text-gray-700 space-y-1">
              <p><strong>Email:</strong> support@skillmatch.ai</p>
              <p><strong>Hours:</strong> Monday – Friday, 9:00 AM – 6:00 PM EST</p>
              <p><strong>Location:</strong> Academic Capstone Project</p>
            </div>
          </>
        );
      case 'privacy':
        return (
          <>
            <h3 className="text-base font-bold text-gray-900 mb-2">Privacy & Data Governance</h3>
            <p className="text-xs text-gray-600 leading-relaxed mb-3">
              SkillMatch AI treats CV documents and career history with strict privacy controls:
            </p>
            <ul className="list-disc list-inside text-xs text-gray-600 space-y-1.5 mb-2">
              <li>Candidate CVs are only accessible to the candidate and recruiters whose jobs the candidate applies to.</li>
              <li>Passwords are cryptographically hashed using bcrypt (10 rounds).</li>
              <li>No personal information is sold, shared with third-party advertisers, or used to train public LLMs.</li>
              <li>You may request complete profile and CV deletion at any time.</li>
            </ul>
          </>
        );
      case 'terms':
        return (
          <>
            <h3 className="text-base font-bold text-gray-900 mb-2">Terms & Conditions</h3>
            <p className="text-xs text-gray-600 leading-relaxed mb-3">
              By utilizing SkillMatch AI, you acknowledge and agree to the following operational parameters:
            </p>
            <ul className="list-disc list-inside text-xs text-gray-600 space-y-1.5">
              <li><strong>Decision-Support Tool:</strong> All match scores, skill gap classifications, and recommendations are advisory. Recruiters must perform human evaluation.</li>
              <li><strong>Content Authenticity:</strong> Users must upload authentic CVs and accurate job descriptions.</li>
              <li><strong>Zero Discrimination:</strong> Matching algorithms evaluate solely technical and soft skills without bias regarding demographic attributes.</li>
            </ul>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <footer className="mt-12 border-t border-gray-200 bg-white text-gray-600 rounded-xl shadow-sm overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Column 1 – Brand */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white shadow-sm">
                  <Brain className="w-5 h-5" />
                </div>
                <span className="font-bold text-base text-gray-900 tracking-tight">SkillMatch AI</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                AI-powered job matching and skill gap analysis to help candidates discover better career opportunities.
              </p>
              <div className="pt-1 flex items-center gap-2 text-[11px] text-gray-400 font-medium">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                AI Inference Service Active
              </div>
            </div>

            {/* Column 2 – Quick Links */}
            <div>
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">
                Quick Links
              </h4>
              <ul className="space-y-2 text-xs">
                {quickLinks.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-gray-500 hover:text-primary-600 transition-colors flex items-center gap-1.5"
                    >
                      <span>•</span>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3 – Features */}
            <div>
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">
                Platform Features
              </h4>
              <ul className="space-y-2.5 text-xs">
                {features.map((feat) => (
                  <li key={feat.label} className="group">
                    <p className="font-medium text-gray-700 group-hover:text-primary-600 transition-colors">
                      {feat.label}
                    </p>
                    <p className="text-[11px] text-gray-400 line-clamp-1">{feat.desc}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4 – Support */}
            <div>
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">
                Support & Legal
              </h4>
              <ul className="space-y-2 text-xs">
                {supportItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.key}>
                      <button
                        onClick={() => setActiveModal(item.key)}
                        className="text-gray-500 hover:text-primary-600 transition-colors flex items-center gap-2 text-left"
                      >
                        <Icon className="w-3.5 h-3.5 text-gray-400" />
                        <span>{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Footer Bottom */}
          <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <p>
              Copyright © 2026 <strong className="text-gray-700">SkillMatch AI</strong>. All rights reserved.
            </p>
            <p className="flex items-center gap-1.5 text-gray-500">
              <span>Built with</span>
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" />
              <span>for smarter career opportunities.</span>
            </p>
          </div>
        </div>
      </footer>

      {/* Info Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 relative border border-gray-100">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            {renderModalContent()}
            <div className="mt-5 pt-3 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setActiveModal(null)}
                className="btn-primary text-xs py-1.5 px-3.5"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
