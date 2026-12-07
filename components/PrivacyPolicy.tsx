import React from 'react';
import { CookiePreferencesButton } from '@/components/analytics/CookiePreferencesButton';

// Update this whenever the policy changes. It must not be generated at render time.
const PRIVACY_POLICY_LAST_UPDATED = '7 December 2026';
const PRIVACY_CONTACT = 'kyle@newcastledigest.com';

const Heading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="font-sans-main font-black text-lg uppercase tracking-tight text-[#251f18] mt-10 mb-3">
    {children}
  </h3>
);

const Subheading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h4 className="font-sans-main font-bold text-base uppercase tracking-tight text-[#251f18] mt-6 mb-2">
    {children}
  </h4>
);

const List: React.FC<{ items: React.ReactNode[] }> = ({ items }) => (
  <ul className="mb-6 list-disc space-y-2 pl-6">
    {items.map((item, index) => (
      <li key={index}>{item}</li>
    ))}
  </ul>
);

const ContactLink = () => (
  <a href={`mailto:${PRIVACY_CONTACT}`} className="underline hover:text-[#849bff]">
    {PRIVACY_CONTACT}
  </a>
);

export const PrivacyPolicy: React.FC = () => {
  return (
    <div id="privacy">
      <h2 className="font-sans-main font-black text-2xl md:text-3xl uppercase tracking-tighter text-[#251f18] mb-6">
        Privacy Policy
      </h2>
      <p className="mb-6">
        This policy explains how Newcastle Digest (&quot;we&quot;, &quot;our&quot; or &quot;us&quot;) collects, uses,
        stores and discloses personal information. It applies to newcastledigest.com (including
        Getaways, the Journal and the Shop), the Newcastle Digest newsletter, and our associated
        platforms: Newcastle Digest Jobs (jobs.newcastledigest.com), Newcastle Digest Events
        (events.newcastledigest.com) and Newcastle Digest Experiences
        (experiences.newcastledigest.com). We handle personal information in line with the
        Australian Privacy Principles in the Privacy Act 1988 (Cth).
      </p>
      <p className="mb-6">
        Last updated: {PRIVACY_POLICY_LAST_UPDATED}. Privacy contact: <ContactLink />.
      </p>

      <Heading>What we collect and why</Heading>

      <Subheading>Newsletter</Subheading>
      <p className="mb-6">
        When you subscribe we collect your email address. After subscribing you can choose to tell
        us your postcode, whether you run a local business, and your interests. We use this to
        send the newsletter and to make it more relevant to you. Our newsletter platform, Beehiiv,
        stores your subscription and records how emails are opened and clicked, and may record
        which page or campaign led to your sign-up.
      </p>

      <Subheading>Contact and advertising enquiries</Subheading>
      <p className="mb-6">
        If you use our contact form we receive your name, email address and message by email. If
        you enquire about advertising we also collect your business details and enquiry, and store
        them in our customer relationship system (HubSpot) so we can respond and manage the
        enquiry.
      </p>

      <Subheading>Shop and support contributions</Subheading>
      <p className="mb-6">
        When you buy from the Shop we collect your name, email address, phone number and shipping
        address, and keep a record of your order, payment, any refund and delivery. When you make
        a support contribution we keep a record of the payment and your email address. Payments
        are processed by Stripe. We do not receive or store your full card details.
      </p>

      <Subheading>Jobs</Subheading>
      <p className="mb-6">
        When an employer posts a job we collect the contact name and email address, the business
        name, the listing details and how applicants should apply (an application link or email
        address, which is published with the listing). Paid listings are processed by Stripe.
        Recruitment agencies with an account also give us an agency name, contact name and email
        address, which are used to sign in. If you sign up for job alerts we store your email
        address and chosen job category. Job applications go directly to the employer through the
        method shown in the listing. We do not receive them.
      </p>

      <Subheading>Events</Subheading>
      <p className="mb-6">
        When you submit an event we collect the event details and image, the organiser&apos;s name,
        email address, phone number and website, and the submitter&apos;s name and email address.
        Event details and images are published once approved. Contact details are used to review
        the submission and tell you about its status, and are not published unless they form part
        of the event details you provide. If you purchase a featured listing or claim an event we
        collect your name, business or organisation, email address and phone number, and payments
        are processed by Stripe. Event pages may show a map from Google Maps or OpenStreetMap.
      </p>

      <Subheading>Experiences</Subheading>
      <p className="mb-6">
        If you join the Experiences waitlist we collect your first name, email address, any ideas
        you share and whether you agree to receive marketing. Businesses that enquire about
        partnering with us give us their contact and business details. If you apply for Dinner
        Club we collect your name, email address, phone number, gender, year of birth and answers
        about your goals and preferences. We also ask about dietary requirements, allergies and
        alcohol preferences. Allergy and dietary information can be health information, which is
        sensitive information. We collect it only with your consent and use it only to plan the
        dinner and keep you safe. Tickets are sold through Humanitix, which handles your ticket
        purchase under its own privacy policy.
      </p>

      <Subheading>Website usage</Subheading>
      <p className="mb-6">
        Our websites record limited technical information, such as IP address and browser type, to
        operate the service, prevent abuse and keep it secure. With your consent we also use the
        analytics and advertising measurement tools described below.
      </p>

      <Heading>Cookies, analytics and advertising</Heading>
      <p className="mb-6">
        We use a small number of essential cookies and browser storage items that our sites need to
        work, such as remembering your shopping cart, your newsletter sign-up progress, your cookie
        choices and that you have dismissed a pop-up. Shop administrators also use a sign-in
        cookie.
      </p>
      <p className="mb-6">Optional tools only run if you allow them:</p>
      <List
        items={[
          <>
            <strong>Analytics (Google Analytics 4).</strong> Helps us understand which pages are
            visited and how people use our sites. Google signals and ad personalisation are turned
            off. Analytics data is kept for 14 months.
          </>,
          <>
            <strong>Advertising measurement (Meta Pixel).</strong> Lets us measure whether our ads
            on Facebook and Instagram lead to newsletter sign-ups. Meta may use this information in
            line with its own policies.
          </>,
        ]}
      />
      <p className="mb-6">
        These are off until you choose. You can accept or reject each one separately, and change or
        withdraw your choice at any time using{' '}
        <CookiePreferencesButton className="underline hover:text-[#849bff]" /> in the footer of
        our sites. Your choice is stored in a cookie on newcastledigest.com so it applies across
        our sites, and lasts for 12 months. When you withdraw consent we stop the tool and remove
        its cookies from our domain. We never send your name, email address, phone number or other
        contact details to analytics or advertising tools.
      </p>

      <Heading>Who we share information with</Heading>
      <p className="mb-6">
        We do not sell personal information. We share it only with service providers that help us
        run our platforms, and only as needed for the purposes above:
      </p>
      <List
        items={[
          'Beehiiv (newsletter delivery and subscriber management)',
          'Stripe (payments)',
          'Vercel (website hosting)',
          'Supabase (databases and accounts for Jobs, Events and Experiences)',
          'Neon (Shop order database, hosted in Sydney)',
          'Resend (sending emails)',
          'HubSpot (enquiry and partner management)',
          'Airtable (Dinner Club applications)',
          'Humanitix (Experiences ticketing)',
          'Sanity (website content management)',
          'Google (Analytics with your consent, website fonts, maps and Shop administrator sign-in)',
          'Meta (advertising measurement with your consent)',
        ]}
      />
      <p className="mb-6">
        We may also disclose information where required or authorised by law. Jobs and Events
        content you submit for publication, such as a job listing or event details, is public once
        published.
      </p>

      <Heading>Overseas storage</Heading>
      <p className="mb-6">
        Some of these providers store or process information outside Australia, including in the
        United States and Japan. Our Jobs and Events databases are hosted in Japan. We use
        reputable providers and take reasonable steps to ensure they protect your information.
      </p>

      <Heading>How long we keep it</Heading>
      <p className="mb-6">
        We keep personal information only for as long as we need it for the purposes above or to
        meet legal, tax and accounting obligations, after which we delete or de-identify it.
        Newsletter subscriptions are kept until you unsubscribe. Payment and order records are kept
        as required for business records. Analytics data is kept for 14 months.
      </p>

      <Heading>Security</Heading>
      <p className="mb-6">
        We take reasonable steps to protect personal information from misuse, loss and unauthorised
        access, including access controls on our databases and encrypted connections. No system is
        completely secure, so we cannot guarantee the security of information sent to us.
      </p>

      <Heading>Your choices and rights</Heading>
      <List
        items={[
          'You can unsubscribe from the newsletter at any time using the link in every email.',
          'You can change your cookie choices at any time using Cookie preferences in the footer.',
          <>
            You can ask to access or correct the personal information we hold about you, or ask us
            to delete it, by emailing <ContactLink />. We will respond within 30 days.
          </>,
        ]}
      />

      <Heading>Complaints</Heading>
      <p className="mb-6">
        If you have a concern about how we handle your personal information, please contact us at{' '}
        <ContactLink /> and we will respond within 30 days. If you are not satisfied with our
        response, you can contact the Office of the Australian Information Commissioner at{' '}
        <a
          href="https://www.oaic.gov.au"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-[#849bff]"
        >
          oaic.gov.au
        </a>
        .
      </p>

      <Heading>Changes to this policy</Heading>
      <p>
        We may update this policy from time to time. We will post the updated policy on this page
        and change the date above.
      </p>
    </div>
  );
};
