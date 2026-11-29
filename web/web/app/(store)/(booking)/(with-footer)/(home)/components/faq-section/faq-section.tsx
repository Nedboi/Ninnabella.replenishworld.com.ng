"use client";

import { SectionHeader } from "@/components/design-system/section-header";
import { FAQAccordion } from "@/components/design-system/faq-accordion";
import { Translate } from "@/components/translate";

import React from "react";

interface FAQItem {
  question: string | React.ReactNode;
  answer: string | React.ReactNode;
}

const faqs: FAQItem[] = [
  {
    question: <Translate value="faq.book.spa" />,
    answer: <Translate value="faq.book.spa.answer" />,
  },
  {
    question: <Translate value="faq.book.masseuse" />,
    answer: <Translate value="faq.book.masseuse.answer" />,
  },
  {
    question: <Translate value="faq.book.taxi" />,
    answer: <Translate value="faq.book.taxi.answer" />,
  },
  {
    question: <Translate value="faq.verify.provider" />,
    answer: <Translate value="faq.verify.provider.answer" />,
  },
  {
    question: <Translate value="faq.payment.methods" />,
    answer: <Translate value="faq.payment.methods.answer" />,
  },
  {
    question: <Translate value="faq.cancel.booking" />,
    answer: <Translate value="faq.cancel.booking.answer" />,
  },
];

export const FAQSection = () => (
  <section className="px-4 py-20">
    <div className="max-w-3xl mx-auto">
      <SectionHeader
        title={<Translate value="frequently.asked" />}
        subtitle={<Translate value="common.questions" />}
      />

      <FAQAccordion items={faqs} />
    </div>
  </section>
);

export default FAQSection;
