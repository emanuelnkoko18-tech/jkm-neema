'use client';

import { useState } from 'react';
import { faqs } from '../../data/faq';

interface FAQProps {
  onContactOpen: () => void;
}

export default function FAQ({
  onContactOpen,
}: FAQProps) {
  const [opened, setOpened] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="scroll-mt-24 border-t border-white/10 bg-[#17120E] px-6 py-24 text-white md:py-28"
    >
      <div className="mx-auto max-w-3xl">
        <div className="mb-16 space-y-4 text-center">
          <span className="text-sm font-bold uppercase tracking-[0.3em] text-[#c5a880]">
            Questions
          </span>

          <h2 className="font-serif text-4xl text-white md:text-5xl">
            Foire Aux Questions
          </h2>

          <div className="mx-auto h-px w-20 bg-[#c5a880]" />
        </div>

        <div className="space-y-5">
          {faqs.map((faq, index) => (
            <div
              key={faq.question}
              className="rounded-sm border border-white/10 bg-white/[0.03] px-6 transition duration-300 hover:border-[#c5a880]/60"
            >
              <button
                type="button"
                onClick={() =>
                  setOpened(opened === index ? null : index)
                }
                aria-expanded={opened === index}
                className="group flex w-full items-center justify-between py-5 text-left"
              >
                <span className="pr-6 text-lg font-medium text-white transition group-hover:text-[#c5a880]">
                  {faq.question}
                </span>

                <span className="ml-6 text-2xl font-light text-[#c5a880] transition-transform duration-300 group-hover:scale-110">
                  {opened === index ? '−' : '+'}
                </span>
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ${
                  opened === index
                    ? 'max-h-60 pb-5 opacity-100'
                    : 'max-h-0 opacity-0'
                }`}
              >
                <p className="pr-8 text-base leading-7 text-zinc-300">
                  {faq.answer}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-sm text-zinc-400">
            Vous ne trouvez pas la réponse à votre question ?
          </p>

          <button
            type="button"
            onClick={onContactOpen}
            className="mt-6 inline-flex items-center justify-center border border-[#c5a880] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-[#c5a880] transition hover:bg-[#c5a880] hover:text-black"
          >
            Nous contacter
          </button>
        </div>
      </div>
    </section>
  );
}