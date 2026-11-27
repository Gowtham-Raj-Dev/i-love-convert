"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function FAQAccordion({ faqs = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  if (!faqs || faqs.length === 0) return null;

  return (
    <div className="ilc-faq-list">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={idx} className={`ilc-faq-item ${isOpen ? "is-open" : ""}`}>
            <button
              type="button"
              className="ilc-faq-btn"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
            >
              <span>{faq.q}</span>
              <ChevronDown size={17} className="ilc-faq-chevron" aria-hidden="true" />
            </button>
            {isOpen && (
              <div className="ilc-faq-answer">
                <p>{faq.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
