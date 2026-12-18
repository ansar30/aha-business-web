import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Hammer,
  ClipboardList,
  MessagesSquare,
  Wrench,
} from "lucide-react";
import { HeroMotion } from "@/components/home/hero-motion";
import { ServiceIcon } from "@/components/home/service-icon";
import { ServiceCard } from "@/components/services/service-card";
import { SectionHeading } from "@/components/layout/section-heading";
import { ContactActions } from "@/components/layout/contact-actions";
import { FaqList } from "@/components/layout/faq-list";
import { getSiteContent } from "@/lib/sanity/content";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const {
    services,
    faqs: generalFaqs,
    locations,
    projects,
    reviews,
  } = await getSiteContent();
  return (
    <main id="main">
      <section className="hero">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <span />
              Chennai home services
            </p>
            <h1>
              Home repairs,
              <br />
              handled with <em>care.</em>
            </h1>
            <p>
              Electrical, AC, plumbing and everyday maintenance. Find the right
              service for your home and get in touch to discuss the work.
            </p>
            <div className="action-row">
              <Button asChild>
                <Link href="/contact/">
                  Request a service <ArrowRight size={18} />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/services/">Explore services</Link>
              </Button>
            </div>
            <div className="hero-direct">
              <ContactActions directOnly />
            </div>
          </div>
          <HeroMotion>
            <figure className="hero-image">
              <Image
                src="/images/handyman.webp"
                alt="Craftsperson carefully working on a wooden fitting"
                fill
                priority
                sizes="(max-width: 800px) 100vw, 55vw"
              />
              <figcaption className="hero-image-caption">
                <Hammer size={18} /> Home maintenance
              </figcaption>
            </figure>
          </HeroMotion>
        </div>
      </section>
      <nav className="quick-services" aria-label="Explore service categories">
        <div className="shell quick-grid">
          {services.map((service) => (
            <Link key={service.slug} href={`/services/${service.slug}/`}>
              <ServiceIcon slug={service.slug} />
              {service.shortTitle}
            </Link>
          ))}
        </div>
      </nav>
      <section className="section shell">
        <SectionHeading
          eyebrow="Our services"
          title="What does your home need?"
          link={{ href: "/services/", label: "All services" }}
        />
        <div className="service-grid">
          {services.map((service, index) => (
            <ServiceCard key={service.slug} service={service} index={index} />
          ))}
        </div>
      </section>
      <section className="section soft-section">
        <div className="shell split-section">
          <div>
            <p className="eyebrow">
              <span />
              How it works
            </p>
            <h2 className="section-title">From enquiry to next steps</h2>
            <p className="content-copy" style={{ marginTop: 14 }}>
              Tell us what needs attention. The business will discuss
              availability and the scope of work with you.
            </p>
          </div>
          <div className="feature-list">
            {[
              [
                Wrench,
                "Choose a service",
                "Explore the service that fits your repair or maintenance need.",
              ],
              [
                ClipboardList,
                "Share the details",
                "Include your locality and a short description of the issue.",
              ],
              [
                MessagesSquare,
                "Discuss the work",
                "The business contacts you to discuss the next steps.",
              ],
            ].map(([Icon, title, description]) => {
              const StepIcon = Icon as typeof Wrench;
              return (
                <div className="feature-item" key={title as string}>
                  <StepIcon size={23} />
                  <div>
                    <h3>{title as string}</h3>
                    <p>{description as string}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      {projects.length > 0 && (
        <section className="section shell">
          <SectionHeading
            eyebrow="Project gallery"
            title="Recent work"
            link={{ href: "/gallery/", label: "View gallery" }}
          />
          <div className="service-grid">
            {projects.slice(0, 4).map((project) => (
              <article className="service-card" key={project.title}>
                <div className="service-image">
                  <Image
                    src={project.image}
                    alt={project.alt}
                    fill
                    sizes="(max-width: 800px) 100vw, 25vw"
                  />
                </div>
                <div className="service-card-body">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {reviews.length > 0 && (
        <section className="section soft-section">
          <div className="shell">
            <SectionHeading
              eyebrow="Customer reviews"
              title="From our customers"
              link={{ href: "/reviews/", label: "View reviews" }}
            />
            <div className="feature-list">
              {reviews.slice(0, 3).map((review, index) => (
                <figure className="feature-item" key={index}>
                  <div>
                    <blockquote>{review.quote}</blockquote>
                    <figcaption>{review.displayName}</figcaption>
                  </div>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="section shell split-section">
        <div>
          <p className="eyebrow">
            <span />
            Service areas
          </p>
          <h2 className="section-title">Around Chennai</h2>
          <p className="content-copy" style={{ marginTop: 14 }}>
            Share your locality when you enquire so coverage can be confirmed.
          </p>
        </div>
        <div className="area-links">
          {locations.map((area) => (
            <Link href={`/locations/${area.slug}/`} key={area.slug}>
              <MapPin size={18} />
              {area.title}
              <ArrowRight size={17} />
            </Link>
          ))}
        </div>
      </section>
      <section className="section soft-section">
        <div className="shell split-section">
          <div>
            <p className="eyebrow">
              <span />
              Common questions
            </p>
            <h2 className="section-title">Before you enquire</h2>
            <Link href="/faq/" className="text-link" style={{ marginTop: 18 }}>
              View FAQs <ArrowRight size={17} />
            </Link>
          </div>
          <FaqList items={generalFaqs.slice(0, 3)} />
        </div>
      </section>
      <section className="section contact-band">
        <div className="shell split-section">
          <div>
            <p className="eyebrow">
              <span />
              Get in touch
            </p>
            <h2 className="section-title">Have a repair in mind?</h2>
          </div>
          <div>
            <p>
              Share the details and request a callback to discuss your service
              needs.
            </p>
            <div style={{ marginTop: 18 }}>
              <ContactActions />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
