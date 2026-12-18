export type Service = {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  image: string;
  imageAlt: string;
  scope: string[];
  faqs: { question: string; answer: string }[];
};

export const services: Service[] = [
  {
    slug: "electrical",
    title: "Electrical services",
    shortTitle: "Electrical",
    summary:
      "From switchboards to lighting, get help with everyday electrical issues.",
    description:
      "Enquire about electrical repairs, fitting replacements and troubleshooting for your home.",
    image: "/images/electrical.webp",
    imageAlt: "Hands working on an electrical socket with pliers",
    scope: [
      "Switches and socket repairs",
      "Lighting and fan installation",
      "Electrical fault investigation",
    ],
    faqs: [
      {
        question: "What should I mention about an electrical fault?",
        answer:
          "Describe which fitting or circuit is affected and when the issue started. Keep clear of exposed wiring and leave inspection to a qualified professional.",
      },
    ],
  },
  {
    slug: "air-conditioning",
    title: "AC services",
    shortTitle: "Air conditioning",
    summary:
      "Installation, servicing and repair for your air conditioning systems.",
    description:
      "Request help with AC installation, routine servicing or a unit that is not cooling as expected.",
    image: "/images/technician.webp",
    imageAlt: "Technician checking gauges on an air conditioning unit",
    scope: [
      "AC installation enquiries",
      "Indoor and outdoor unit servicing",
      "Cooling and drainage fault checks",
    ],
    faqs: [
      {
        question: "What information helps with an AC enquiry?",
        answer:
          "Share the unit type, approximate model if known, and symptoms such as weak cooling, noise or water leakage.",
      },
    ],
  },
  {
    slug: "plumbing",
    title: "Plumbing services",
    shortTitle: "Plumbing",
    summary:
      "Practical help with leaking taps, blocked drains and plumbing repairs.",
    description:
      "Enquire about leaks, fixtures, drainage problems and other household plumbing work.",
    image: "/images/plumbing.webp",
    imageAlt: "Plumber using a wrench on an indoor pipe",
    scope: [
      "Tap and fixture repairs",
      "Leak investigation",
      "Drainage and pipework enquiries",
    ],
    faqs: [
      {
        question: "What if a pipe is leaking now?",
        answer:
          "If it is safe to do so, shut off the relevant water supply. Describe the location and extent of the leak when you contact the business.",
      },
    ],
  },
  {
    slug: "home-maintenance",
    title: "Home maintenance",
    shortTitle: "Home maintenance",
    summary:
      "Help with the smaller repairs and maintenance tasks around your home.",
    description:
      "Discuss general household repairs, fitting adjustments and routine maintenance needs in one enquiry.",
    image: "/images/maintenance.webp",
    imageAlt: "Craftsperson holding a drill while working indoors",
    scope: [
      "Minor fitting and fixture repairs",
      "Door and cabinet adjustments",
      "General maintenance enquiries",
    ],
    faqs: [
      {
        question: "Can I enquire about more than one task?",
        answer:
          "Yes. Include the tasks and their locations in your enquiry so the business can discuss the scope with you.",
      },
    ],
  },
];

export type Location = { slug: string; title: string; description: string };
export const locations: Location[] = [
  {
    slug: "palavakkam",
    title: "Palavakkam",
    description:
      "For homes in Palavakkam, share your street or nearby landmark when enquiring so coverage can be confirmed.",
  },
  {
    slug: "neelankarai",
    title: "Neelankarai",
    description:
      "If you are in Neelankarai, include your locality and the type of work needed when requesting a callback.",
  },
  {
    slug: "thiruvanmiyur",
    title: "Thiruvanmiyur",
    description:
      "For a home repair enquiry in Thiruvanmiyur, describe the issue and share a nearby landmark.",
  },
  {
    slug: "adyar",
    title: "Adyar",
    description:
      "If your home is in Adyar, provide your locality and service details to check availability.",
  },
  {
    slug: "velachery",
    title: "Velachery",
    description:
      "For enquiries in Velachery, share the type of repair and your area so the business can confirm coverage.",
  },
];

export const generalFaqs = [
  {
    question: "How do I request a service?",
    answer:
      "Choose a service and send an enquiry with your locality and a short description. The business will contact you to discuss the next steps.",
  },
  {
    question: "Does an enquiry confirm an appointment?",
    answer:
      "No. The business will discuss availability and the scope of work with you before arranging a visit.",
  },
  {
    question: "How is the final price determined?",
    answer:
      "Pricing depends on the issue, materials and the work required. Ask for an estimate after the details have been reviewed.",
  },
  {
    question: "Which areas are covered?",
    answer:
      "Coverage is confirmed by the business for each enquiry. Include your locality when you get in touch.",
  },
];

export const business = {
  name: "Hearthline Home Services",
  shortName: "Hearthline",
  phone: process.env.NEXT_PUBLIC_PHONE || "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "",
};

export function phoneHref(phone: string) {
  const digits = phone.replace(/[^\d+]/g, "");
  return /^\+?[1-9]\d{9,14}$/.test(digits) ? `tel:${digits}` : null;
}

export function whatsappHref(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  return /^[1-9]\d{9,14}$/.test(digits)
    ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
    : null;
}
