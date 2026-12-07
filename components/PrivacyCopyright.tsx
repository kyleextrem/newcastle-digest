import React from 'react';
import { PrivacyPolicy } from '@/components/PrivacyPolicy';

export const PrivacyCopyright: React.FC = () => {
  return (
    <section className="bg-[#faf9f6] min-h-screen py-20 md:py-28 px-4 md:px-8">
      <div className="container mx-auto max-w-3xl">
        <img src="/nd-logo.png" alt="Newcastle Digest" className="h-16 md:h-20 w-auto object-contain mb-12" />
        <p className="font-mono-main text-xs uppercase tracking-[0.3em] text-[#849bff] mb-4">Legal</p>
        <h1 className="font-sans-main font-black text-5xl md:text-7xl uppercase leading-[0.9] tracking-tighter text-[#251f18] mb-16">
          Privacy & Terms of Use
        </h1>

        <div className="space-y-16 font-sans-main text-lg leading-relaxed text-[#251f18]/85">
          <PrivacyPolicy />

          {/* Terms of Use */}
          <div className="pt-8 border-t border-[#251f18]/10">
            <h2 className="font-sans-main font-black text-2xl md:text-3xl uppercase tracking-tighter text-[#251f18] mb-6">
              Terms of Use
            </h2>
            <p className="mb-6">
              By accessing and using the Newcastle Digest website and newsletter, you agree to these terms.
            </p>

            <h3 className="font-sans-main font-black text-lg uppercase tracking-tight text-[#251f18] mt-8 mb-3">
              Acceptance
            </h3>
            <p className="mb-6">
              Your use of our website, newsletter, and related services constitutes acceptance of these Terms of Use and our Privacy Policy. If you do not agree, please do not use our services.
            </p>

            <h3 className="font-sans-main font-black text-lg uppercase tracking-tight text-[#251f18] mt-8 mb-3">
              Use of services
            </h3>
            <p className="mb-6">
              You agree to use our services only for lawful purposes. You will not use our site or newsletter to transmit harmful content, spam, or violate any laws or third-party rights. We reserve the right to suspend or terminate access at our discretion.
            </p>

            <h3 className="font-sans-main font-black text-lg uppercase tracking-tight text-[#251f18] mt-8 mb-3">
              Accuracy
            </h3>
            <p className="mb-6">
              We strive for accuracy in our content but do not guarantee that all information, including event details, opening hours, or third-party listings, is error-free. Use our content as a guide and verify details directly with venues and organisers.
            </p>

            <h3 className="font-sans-main font-black text-lg uppercase tracking-tight text-[#251f18] mt-8 mb-3">
              Third-party links
            </h3>
            <p className="mb-6">
              Our site and newsletter may link to third-party websites. We are not responsible for their content, privacy practices, or availability. Links do not imply endorsement.
            </p>

            <h3 className="font-sans-main font-black text-lg uppercase tracking-tight text-[#251f18] mt-8 mb-3">
              Changes to terms
            </h3>
            <p>
              We may update these terms from time to time. Continued use after changes constitutes acceptance. We encourage you to review this page periodically.
            </p>
          </div>

          {/* Copyright */}
          <div className="pt-8 border-t border-[#251f18]/10">
            <h2 className="font-sans-main font-black text-2xl md:text-3xl uppercase tracking-tighter text-[#251f18] mb-6">
              Copyright
            </h2>
            <p className="mb-6">
              © {new Date().getFullYear()} Newcastle Digest. All rights reserved.
            </p>

            <h3 className="font-sans-main font-black text-lg uppercase tracking-tight text-[#251f18] mt-8 mb-3">
              Ownership
            </h3>
            <p className="mb-6">
              All content on this website and in the Newcastle Digest newsletter, including text, images, logos, and design, is owned by Newcastle Digest or its licensors and is protected by Australian and international copyright laws.
            </p>

            <h3 className="font-sans-main font-black text-lg uppercase tracking-tight text-[#251f18] mt-8 mb-3">
              Permitted use
            </h3>
            <p className="mb-6">
              You may view, download, and print content for personal, non-commercial use. You may not copy, reproduce, distribute, modify, or create derivative works without our prior written permission.
            </p>

            <h3 className="font-sans-main font-black text-lg uppercase tracking-tight text-[#251f18] mt-8 mb-3">
              Trademarks
            </h3>
            <p className="mb-6">
              “Newcastle Digest” and the Newcastle Digest logo are trademarks of Newcastle Digest. Unauthorised use is prohibited.
            </p>

            <h3 className="font-sans-main font-black text-lg uppercase tracking-tight text-[#251f18] mt-8 mb-3">
              Takedown
            </h3>
            <p>
              If you believe content on our site infringes your copyright or other rights, contact us at kyle@newcastledigest.com with details. We will respond promptly to valid requests.
            </p>
          </div>
        </div>

        <p className="font-sans-main text-[#251f18]/60 mt-16">
          Questions? Contact us at kyle@newcastledigest.com
        </p>
      </div>
    </section>
  );
};
