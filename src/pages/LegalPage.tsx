import React from 'react';
import { Link } from 'react-router-dom';
import privacyPolicy from '../../Thought_Leadership_Business_School_Privacy_Policy.md?raw';
import termsOfUse from '../../THOUGHT_LEADERSHIP_BUSINESS_SCHOOL_TERMS_OF_USE.md?raw';
import { pageSeo } from '../data/seo';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

type LegalDocument = 'terms' | 'privacy' | 'refund';

type LegalPageProps = {
  document: LegalDocument;
};

type LegalSection = {
  id: string;
  number: string;
  title: string;
  depth: number;
  content: string[];
};

const pageDetails: Record<LegalDocument, { route: keyof typeof pageSeo; title: string; eyebrow: string }> = {
  terms: {
    route: '/terms',
    title: 'Terms of Use',
    eyebrow: 'Website & services',
  },
  privacy: {
    route: '/privacy',
    title: 'Privacy Policy',
    eyebrow: 'Your information, handled with care',
  },
  refund: {
    route: '/refund-policy',
    title: 'Refund Policy',
    eyebrow: 'Purchase & programme information',
  },
};

function getDocumentText(document: LegalDocument) {
  if (document !== 'refund') {
    return document === 'terms' ? termsOfUse : privacyPolicy;
  }

  const start = termsOfUse.indexOf('15. Refund Policy');
  const end = termsOfUse.indexOf('16. Amendments', start);
  if (start === -1 || end === -1) {
    throw new Error('Could not locate section 15 of the Terms of Use for the Refund Policy page.');
  }
  return termsOfUse.slice(start, end).replace(/^15\.\s+Refund Policy\s*$/m, '');
}

function getContentLines(document: LegalDocument) {
  let lines = getDocumentText(document)
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^#{1,6}\s+/, ''));
  if (document === 'terms') {
    const contentsIndex = lines.findIndex((line) => line.toUpperCase() === 'CONTENTS');
    const firstSectionIndex = lines.findIndex((line) => /^\d+\.\s/.test(line));
    if (contentsIndex !== -1 && firstSectionIndex > contentsIndex) {
      lines = lines.filter((_, index) => index <= contentsIndex || index >= firstSectionIndex);
      lines = lines.filter((line) => line.toUpperCase() !== 'CONTENTS');
    }
  }
  return lines.filter(Boolean);
}

function slugifyHeading(value: string) {
  return value
    .toLowerCase()
    .replace(/[^\w\s.-]/g, '')
    .trim()
    .replace(/[\s.]+/g, '-');
}

function parseSections(lines: string[], document: LegalDocument) {
  const sections: LegalSection[] = [];
  let currentSection: LegalSection | undefined;
  const introduction: string[] = [];

  for (const line of lines) {
    const heading = line.match(/^(\d+(?:\.\d+)*)(?:\.)?\s+(.+)$/);
    if (!heading) {
      if (currentSection) {
        currentSection.content.push(line);
      } else {
        introduction.push(line);
      }
      continue;
    }

    const [, number, title] = heading;
    currentSection = {
      id: `section-${slugifyHeading(number)}`,
      number,
      title,
      depth: Math.max(1, number.split('.').length - (document === 'refund' ? 1 : 0)),
      content: [],
    };
    sections.push(currentSection);
  }

  return { sections, introduction };
}

function LegalCopy({ lines }: { lines: string[] }) {
  return (
    <div className="space-y-4 text-sm font-light leading-7 text-tlbs-cream/70 md:text-[0.95rem]">
      {lines.map((line, index) => {
        const bullet = line.match(/^(?:[-•])\s+(.+)$/);
        if (bullet) {
          return (
            <div key={`${index}-${line}`} className="flex gap-3 pl-1">
              <span aria-hidden="true" className="mt-3 h-1 w-1 shrink-0 rounded-full bg-tlbs-gold" />
              <p>{bullet[1]}</p>
            </div>
          );
        }
        return <p key={`${index}-${line}`}>{line}</p>;
      })}
    </div>
  );
}

const LegalPage: React.FC<LegalPageProps> = ({ document }) => {
  const details = pageDetails[document];
  const metadata = pageSeo[details.route];
  useDocumentTitle(metadata.title, metadata.description);

  const { sections, introduction } = parseSections(getContentLines(document), document);
  const primarySections = sections.filter((section) => section.depth === 1);
  const updatedDate = introduction.find((line) => /^(Effective Date|This Privacy Policy is effective)/i.test(line));
  const introCopy = introduction.filter(
    (line) =>
      line !== updatedDate &&
      !/^Thought Leadership Business School(?: Privacy Policy| Terms of Use)?$/i.test(line),
  );

  return (
    <div className="border-t border-tlbs-border">
      <header className="relative overflow-hidden border-b border-tlbs-border bg-gradient-to-b from-tlbs-gold/[0.08] to-transparent">
        <div className="mx-auto max-w-[1200px] px-6 pb-12 pt-14 md:px-10 md:pb-16 md:pt-20 lg:px-16">
          <Link to="/" className="text-xs text-tlbs-cream/50 transition-colors hover:text-tlbs-gold">
            Home <span aria-hidden="true" className="px-2">/</span> Legal
          </Link>
          <p className="mt-9 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-tlbs-gold">{details.eyebrow}</p>
          <h1 className="mt-3 font-serif text-5xl font-normal leading-tight text-tlbs-cream md:text-6xl">
            {details.title}
          </h1>
          {updatedDate && <p className="mt-5 text-sm text-tlbs-cream/50">{updatedDate}</p>}
          {introCopy.length > 0 && (
            <div className="mt-7 max-w-3xl space-y-3 text-sm font-light leading-7 text-tlbs-cream/65">
              {introCopy.map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto grid max-w-[1200px] gap-10 px-6 py-10 md:px-10 md:py-14 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16 lg:px-16">
        {primarySections.length > 0 && (
          <aside className="self-start lg:sticky lg:top-24">
            <details className="group rounded-tlbs border border-tlbs-border bg-white/[0.02] p-5 lg:hidden">
              <summary className="cursor-pointer list-none text-sm font-semibold text-tlbs-cream">
                On this page <span className="float-right text-tlbs-gold group-open:rotate-180">⌄</span>
              </summary>
              <nav aria-label="On this page" className="mt-4 flex flex-col gap-3 border-t border-tlbs-border pt-4">
                {primarySections.map((section) => (
                  <a key={section.id} href={`#${section.id}`} className="text-sm text-tlbs-cream/60 hover:text-tlbs-gold">
                    {section.number}. {section.title}
                  </a>
                ))}
              </nav>
            </details>
            <nav aria-label="On this page" className="hidden lg:block">
              <p className="mb-5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-tlbs-gold">On this page</p>
              <div className="flex flex-col gap-4 border-l border-tlbs-border pl-4">
                {primarySections.map((section) => (
                  <a key={section.id} href={`#${section.id}`} className="text-xs leading-5 text-tlbs-cream/55 transition-colors hover:text-tlbs-gold">
                    {section.number}. {section.title}
                  </a>
                ))}
              </div>
            </nav>
          </aside>
        )}

        <article className="min-w-0">
          <div className="divide-y divide-tlbs-border">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-28 py-8 first:pt-0 md:py-10">
                {section.depth === 1 ? (
                  <h2 className="mb-6 font-serif text-3xl font-normal leading-tight text-tlbs-cream md:text-4xl">
                    <span className="mr-3 text-tlbs-gold/75">{section.number}.</span>{section.title}
                  </h2>
                ) : (
                  <h3 className="mb-4 text-base font-semibold leading-6 text-tlbs-cream md:text-lg">
                    <span className="mr-2 text-tlbs-gold/75">{section.number}.</span>{section.title}
                  </h3>
                )}
                <LegalCopy lines={section.content} />
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-tlbs border border-tlbs-border bg-white/[0.025] p-6 md:p-8">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-tlbs-gold">Questions?</p>
            <p className="mt-2 text-sm leading-6 text-tlbs-cream/65">
              If you have a question about this policy, our team is here to help.
            </p>
            <a href="mailto:info@enyconsulting.ca" className="mt-4 inline-block text-sm font-medium text-tlbs-gold hover:text-tlbs-gold-lt">
              info@enyconsulting.ca
            </a>
          </div>

          <nav aria-label="Other legal pages" className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-tlbs-cream/55">
            {document !== 'privacy' && <Link to="/privacy" className="hover:text-tlbs-gold">Privacy Policy</Link>}
            {document !== 'terms' && <Link to="/terms" className="hover:text-tlbs-gold">Terms of Use</Link>}
            {document !== 'refund' && <Link to="/refund-policy" className="hover:text-tlbs-gold">Refund Policy</Link>}
          </nav>
        </article>
      </div>
    </div>
  );
};

export default LegalPage;
