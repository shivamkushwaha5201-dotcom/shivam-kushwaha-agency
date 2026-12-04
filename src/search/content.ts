export interface Guide {
  path: string;
  heading: string;
  description: string;
  sections: [string, string][];
  faq: [string, string];
  links: [string, string][];
  kind?: 'Service' | 'Article' | 'ContactPage';
}

export const guides: Guide[] = [
  {
    path: '/product-hunt-hunter', heading: 'Choosing a Product Hunt hunter',
    description: 'Decide who should post your product, what to ask a prospective hunter and which launch-day responsibilities stay with the maker.',
    sections: [
      ['Who should post the launch?', 'A hunter submits the listing. A maker built the product and can answer questions about it. Makers can post their own launches. Ask a prospective hunter to explain the product in their own words before agreeing to work together.'],
      ['What to agree before scheduling', 'Write down who will submit the listing, who will check the gallery and tagline, and who can correct a broken link. Give the maker the final review. Share drafts and public product links instead of account passwords.'],
      ['What to ask on a discovery call', 'Bring your draft listing and target date. Ask which preparation, launch-day coverage and follow-up are included. A public launch record lets you inspect past products and conversations before you choose support.']
    ],
    faq: ['Do I need a hunter to launch?', 'You can submit your own product. A hunter can help introduce it, while the maker is best placed to demonstrate the product and answer community questions.'],
    links: [['Product Hunt’s guidance for makers', 'https://help.producthunt.com/en/articles/17734646-8-launch-faq-and-myths'], ['Shivam Kushwaha on Product Hunt', 'https://www.producthunt.com/@shivam_kushwaha16'], ['Explore the launch portfolio', '/portfolio'], ['Compare launch support', '/product-hunt-launch']]
  },
  {
    path: '/product-hunt-launch-strategy', heading: 'Plan your Product Hunt launch', kind: 'Service',
    description: 'Build a launch plan around your product demo, announcement, maker coverage and the first action you want a new visitor to take.',
    sections: [
      ['Start with one user action', 'Choose the first meaningful action for your product, such as importing a file or completing a first project. Walk a new user through that action before sending an audience to the signup page.'],
      ['Prepare the handoff', 'Agree on the tagline, gallery order, maker comment and destination URL. Assign a reviewer to test the journey on a phone. Schedule coverage across the time zones where your team can answer questions.'],
      ['Learn from launch day', 'Capture recurring questions and where visitors stop during onboarding. After launch, turn the most common question into a product explanation and compare activated signups with your normal baseline.']
    ],
    faq: ['What should I bring to a planning session?', 'A working demo, your intended user, a draft listing and any deadline. Those inputs show which decisions need work before a launch date is set.'],
    links: [['Launch management deliverables', '/product-hunt-launch'], ['Product Hunt’s product page guide', 'https://help.producthunt.com/en/articles/17834537-4-build-your-product-page'], ['Read the launch checklist', '/blogs/complete-product-hunt-launch-checklist-for-startups']]
  },
  {
    path: '/saas-marketing', heading: 'SaaS marketing for founder-led teams', kind: 'Service',
    description: 'Connect a SaaS launch to founder-led distribution on LinkedIn and X, with a clear audience, channel and next step for potential customers.',
    sections: [
      ['Choose a narrow audience', 'Start with the person who feels the problem most often. Describe their existing workflow and the moment when switching tools would pay off. Use those details in the landing page and the founder’s introduction.'],
      ['Match the channel to the buying decision', 'Use founder posts to explain trade-offs buyers ask about. Use the company page for release notes, examples and onboarding resources. When a creator is involved, agree on audience fit and a brief before producing assets.'],
      ['Review acquisition quality', 'Trace a tagged link from a post to a signup and one activation event. Review which topics lead to product use before increasing publishing frequency. A post with fewer clicks can still reach more qualified buyers.']
    ],
    faq: ['Can this continue after a launch?', 'Yes. Launch questions can become founder posts, onboarding examples and follow-up material for buyers who need more time to evaluate.'],
    links: [['Founder LinkedIn services', '/services/linkedin-personal-branding'], ['Company page management', '/services/linkedin-company-page-management'], ['AI startup marketing', '/ai-startup-marketing']]
  },
  {
    path: '/ai-startup-marketing', heading: 'Marketing an AI startup with a working demo', kind: 'Service',
    description: 'Show buyers what your AI product does with a representative input, a reviewable output and an honest account of its limits.',
    sections: [
      ['Demonstrate one real workflow', 'Pick an input your target buyer recognizes and show the output they would actually use. For a meeting tool, show how a short excerpt becomes a task that a teammate can review. Use examples you have permission to share.'],
      ['Explain the evaluation criteria', 'Tell buyers what a good result looks like, which steps need human review and where the product struggles. Link to your own documentation for data handling, supported formats and usage limits.'],
      ['Distribute the demonstration', 'Adapt the same workflow into a short gallery walkthrough, a founder post and an onboarding example. Track which example leads to a completed first task and collect questions that reveal gaps in the explanation.']
    ],
    faq: ['What if our model or interface changes?', 'Keep a dated demo and review its claims before each campaign. Replace examples when the product behaves differently.'],
    links: [['SaaS growth services', '/saas-marketing'], ['AI marketing playbook', '/blogs/the-ai-product-marketing-playbook-for-early-stage-founders'], ['Plan a launch', '/product-hunt-launch-strategy']]
  },
  {
    path: '/startup-directory-submission', heading: 'A founder’s guide to startup directory submissions', kind: 'Article',
    description: 'Assess directory fit, prepare an accurate product listing and measure referrals before spending time or money on another submission.',
    sections: [
      ['Check where your buyers look', 'Inspect the directory category, its latest listings and how visitors filter products. For a developer tool, language and integration filters may matter more than the total number of listings. Skip listings that require a reciprocal review or promise ranking gains.'],
      ['Build a reusable listing sheet', 'Record your canonical URL, short description, audience, pricing model, logo rights and support contact. Check each directory’s rules and tailor the description to its category. Keep the submitted URL and the date in the sheet.'],
      ['Decide whether to renew', 'Track referral visits and activation by source. Revisit paid listings when the renewal is due and update product facts as plans change. Ask the agency to confirm coverage and fees before including directory work in your scope.']
    ],
    faq: ['How many directories should I submit to?', 'Start with the few listings your buyers would actually use. Expand when you can maintain accurate entries and see evidence of relevant referrals.'],
    links: [['Plan SaaS distribution', '/saas-marketing'], ['Scope and pricing', '/pricing'], ['More founder guides', '/blogs']]
  },
  {
    path: '/pricing', heading: 'Product Hunt launch cost and project scope',
    description: 'Prepare a comparable launch quote by separating strategy, creative review, launch-day coverage and follow-up work.',
    sections: [
      ['What changes the scope?', 'A team with a finished gallery may need only a listing review. A team entering a new category may need positioning, clearer demo assets and coordinated announcements. Say which work your team can own and where it needs a partner.'],
      ['What to ask for in writing', 'Ask for deliverables, revision rounds, coverage hours, responsible people and any third-party costs. Separate one-time launch work from ongoing social publishing so you can compare proposals on the same basis.'],
      ['Request a quote', 'Send your product URL, target date, audience, available assets and budget range. AxentAI Labs can use that brief to discuss a project-specific scope. An approved public rate card is not available here.']
    ],
    faq: ['Is launch management the same as a platform fee?', 'Agency fees cover agreed preparation and coordination work. Ask the provider to identify any separate promotional or creator spend before you approve the proposal.'],
    links: [['Review the launch service', '/product-hunt-launch'], ['Choose a hunter', '/product-hunt-hunter'], ['Send a project brief', '/contact']]
  },
  {
    path: '/contact', heading: 'Contact AxentAI Labs', kind: 'ContactPage',
    description: 'Talk to Shivam Kushwaha’s team about a Product Hunt launch, founder-led SaaS marketing or a working AI product demo.',
    sections: [
      ['Send a launch brief', 'Include your public product link, the audience you serve, your target date and one decision you need help with. A draft listing or short demo gives the team something concrete to review.'],
      ['Plan a conversation', 'Use the booking link to choose a time in your time zone. For a short scheduling question, contact the team on WhatsApp. Keep credentials and private customer data out of an initial inquiry.']
    ],
    faq: ['Can we discuss a launch without a date?', 'Yes. Share your product stage and which assets are ready so the conversation can focus on the next preparation step.'],
    links: [['Email hello@axentailabs.com', 'mailto:hello@axentailabs.com'], ['Book a growth strategy call', 'https://app.cal.com/shivam-kushwaha-2fovpp/book-a-growth-strategy-call-with-shivam'], ['Message the team on WhatsApp', 'https://wa.me/919111183136'], ['Meet the founder', '/about']]
  }
];
