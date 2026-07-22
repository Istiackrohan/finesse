import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  ChevronRight,
  Film,
  Gift,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star
} from 'lucide-react';
import { BookingForm } from '../components/BookingForm';
import { ContactForm } from '../components/ContactForm';
import { CustomerPortal } from '../components/CustomerPortal';
import { Section } from '../components/Section';
import { FRONTEND_CONTENT_KEY } from '../config/auth';
import { API_BASE } from '../config/api';
// Data folder removed — fall back to empty defaults and rely on API
const packageGroups = [];
const reviews = [];
const locations = [];
const merch = [];
const offers = [];
const posts = [];
const setupPoints = [];
const videos = [];
const faqs = [];

const differenceIcons = [Star, ShoppingCart, ShieldCheck, Phone];

export function PublicSite({ addPackage, selectedPackages }) {
  const [managedSections, setManagedSections] = useState(() => {
    const saved = localStorage.getItem(FRONTEND_CONTENT_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [managedServiceGroups, setManagedServiceGroups] = useState(packageGroups);

  useEffect(() => {
    const loadManagedSections = async () => {
      try {
        const response = await fetch(`${API_BASE}/frontend`);
        if (!response.ok) return;
        const payload = await response.json();
        setManagedSections(payload.sections || []);
        setManagedServiceGroups(payload.serviceGroups?.length ? payload.serviceGroups : packageGroups);
        localStorage.setItem(FRONTEND_CONTENT_KEY, JSON.stringify(payload.sections || []));
      } catch {
        // Keep the local snapshot when the API is unavailable.
      }
    };
    loadManagedSections();
  }, []);

  const isVisible = (sectionId) => {
    const section = managedSections.find((item) => item.id === sectionId);
    return section ? section.visible : true;
  };

  const managedSection = (sectionId) => managedSections.find((item) => item.id === sectionId);
  const managedItems = (sectionId, fallback) => {
    const section = managedSection(sectionId);
    return section?.items?.length ? section.items : fallback;
  };

  const heroItem = managedItems('hero', [{ title: 'Detailing, correction, and protection for cars that deserve the room.', body: 'Book premium auto detailing, ceramic coating, paint correction, merch, and maintenance support from one polished storefront.', image: '/Logo.jpg' }])[0];
  const setupItems = managedItems('setup', setupPoints.map(([title, body]) => ({ title, body })));
  const reviewItems = managedItems('reviews', reviews.map((review) => ({ title: review.name, body: review.text })));
  const locationItems = managedItems('locations', locations.map((location) => ({ title: location.name, body: `${location.address} - ${location.hours}` })));
  const differenceItems = managedItems('difference', [
    { title: 'Finish-first standards', body: 'Every package is built around clean inspection, careful prep, and a polished handoff.' },
    { title: 'Simple package booking', body: 'Clients can select multiple services and schedule them together from one cart.' },
    { title: 'Protection expertise', body: 'Paint correction and coating services are handled with the patience high-gloss work requires.' },
    { title: 'Clear communication', body: 'Booking requests, messages, and follow-ups flow into the admin dashboard for faster replies.' }
  ]);
  const merchItems = managedItems('merch', merch.map((product) => ({ title: product.item, body: product.price, image: '/Logo.jpg' })));
  const giftItem = managedItems('gift-cards', [{ title: 'Give a spotless ride.', body: 'Offer a detail, coating contribution, or maintenance package as a gift. Gift cards can be added to checkout in a future payment integration.' }])[0];
  const offerItems = managedItems('offers', offers.map((offer) => ({ title: offer })));
  const videoItems = managedItems('videos', videos.map((video) => ({ title: video, video_url: '' })));
  const blogItems = managedItems('blog', posts.map((post) => ({ title: post.title, body: post.tag, image: '/Insta_QR.jpg' })));
  const faqItems = managedItems('faq', faqs.map(([title, body]) => ({ title, body })));
  const contactItems = managedItems('contact', [{ title: 'Phone', body: '445-322-9830' }, { title: 'Instagram', body: '@finesseautostudio' }, { title: 'Email', body: 'bookings@finesseauto.studio' }]);

  return (
    <main>
      {isVisible('hero') && <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <img src={heroItem.image || '/Logo.jpg'} alt="" />
        </div>
        <div className="hero-content">
          <p className="eyebrow">Finesse Auto Studio</p>
          <h1>{heroItem.title}</h1>
          <p className="hero-copy">{heroItem.body}</p>
          <div className="hero-actions">
            <a className="primary-btn" href="#booking"><CalendarDays size={18} /> Schedule booking</a>
            <a className="secondary-btn" href="tel:4453229830"><Phone size={18} /> 445-322-9830</a>
          </div>
          <div className="hero-proof">
            <span><strong>100%</strong> appointment focused</span>
            <span><strong>8+</strong> service packages</span>
            <span><strong>5 star</strong> finish standard</span>
          </div>
        </div>
        <div className="hero-strip">
          <span>Paint correction</span>
          <span>Ceramic coating</span>
          <span>Interior revival</span>
        </div>
      </section>}

      {isVisible('services') && <Section id="services" title="Services" kicker="Studio menu">
        <div className="pricing-intro">
          <p>Transparent starting prices for standard vehicles. Final quotes depend on size, condition, and selected add-ons.</p>
        </div>
        <div className="package-stack">
          {managedServiceGroups.map((group) => (
            <div className="package-group" key={group.label}>
              <h3>{group.label}</h3>
              <div className={`service-grid package-grid count-${group.packages.length}`}>
                {group.packages.map((service) => (
                  <article className="tile service-tile" key={service.name}>
                    <div className="card-image">
                      <img src={service.image} alt={service.name} />
                      {service.badge && <span>{service.badge}</span>}
                    </div>
                    <div className="service-body">
                      <Sparkles size={22} />
                      <h3>{service.name}</h3>
                      <p>{service.detail}</p>
                      <ul>
                        {service.features.map((feature) => <li key={feature}>{feature}</li>)}
                      </ul>
                      <div className="service-footer">
                        <strong>{service.price}</strong>
                        <button onClick={() => addPackage(service)}><Plus size={16} /> Add package</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>}

      {isVisible('setup') && <Section id="setup" title="Mobile Setup" kicker="Prepared for the job">
        <div className="split-layout setup-layout">
          <div className="setup-media">
            <img src="/Insta_QR.jpg" alt="Finesse booking poster" />
          </div>
          <div className="setup-points">
            {setupItems.map(({ title, body }) => (
              <article key={title}>
                <ShieldCheck size={20} />
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Section>}

      {isVisible('booking') && <Section id="booking" title="Online Booking" kicker="Schedule or estimate">
        <div className="split-layout booking-layout">
          <BookingForm selectedPackages={selectedPackages} />
          <div className="booking-aside">
            <img src="/Insta_QR.jpg" alt="Finesse Instagram booking poster" />
            <div>
              <h3>Fast quotes through the studio desk.</h3>
              <p>Request a slot and the admin dashboard receives the booking instantly. Supabase can store it once credentials are connected.</p>
            </div>
          </div>
        </div>
      </Section>}

      {isVisible('track') && <Section id="track" title="Track Booking & Chat" kicker="Customer portal">
        <CustomerPortal />
      </Section>}

      {isVisible('reviews') && <Section id="reviews" title="Reviews" kicker="Client finish">
        <div className="review-grid">
          {reviewItems.map((review) => (
            <article className="tile" key={review.title}>
              <div className="stars">{Array.from({ length: 5 }).map((_, index) => <Star key={index} size={16} fill="currentColor" />)}</div>
              <p>{review.body}</p>
              <strong>{review.title}</strong>
            </article>
          ))}
        </div>
      </Section>}

      {isVisible('locations') && <Section id="locations" title="Locations" kicker="Where to find us">
        <div className="location-list">
          {locationItems.map((location) => (
            <article className="location-row" key={location.title}>
              <MapPin size={22} />
              <div>
                <h3>{location.title}</h3>
                <p>{location.body}</p>
              </div>
              <span>By appointment</span>
            </article>
          ))}
        </div>
      </Section>}

      {isVisible('difference') && <Section id="difference" title="Why Choose Finesse" kicker="The studio difference">
        <div className="difference-grid">
          {differenceItems.map((item, index) => (
            <article key={item.title}>
              {React.createElement(differenceIcons[index % differenceIcons.length], { size: 24 })}
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </Section>}

      {isVisible('merch') && <Section id="merch" title="Merch" kicker="Shop essentials">
        <div className="merch-grid">
          {merchItems.map((product) => (
            <article className="tile merch-tile" key={product.title}>
              <div className="merch-image">
                <img src={product.image || '/Logo.jpg'} alt="" />
              </div>
              <ShoppingBag size={24} />
              <h3>{product.title}</h3>
              <span>{product.body}</span>
              <button>Reserve <ChevronRight size={16} /></button>
            </article>
          ))}
        </div>
      </Section>}

      {isVisible('gift-cards') && <Section id="gift-cards" title="Gift Cards" kicker="The perfect gift">
        <div className="gift-panel">
          <Gift size={34} />
          <div>
            <h3>{giftItem.title}</h3>
            <p>{giftItem.body}</p>
          </div>
          <a className="primary-btn" href="#contact"><Mail size={18} /> Request gift card</a>
        </div>
      </Section>}

      {isVisible('offers') && <Section id="offers" title="Offers" kicker="Current specials">
        <div className="offer-band">
          {offerItems.map((offer) => <p key={offer.title}>{offer.title}</p>)}
        </div>
      </Section>}

      {isVisible('videos') && <Section id="videos" title="Videos" kicker="Watch the process">
        <div className="video-grid">
          {videoItems.map((video) => (
            <article className="video-tile" key={video.id || video.title}>
              {video.video_url ? <iframe src={video.video_url} title={video.title} loading="lazy" allowFullScreen /> : <Film size={30} />}
              <p>{video.title}</p>
            </article>
          ))}
        </div>
      </Section>}

      {isVisible('blog') && <Section id="blog" title="Blog" kicker="Detail notes">
        <div className="blog-list">
          {blogItems.map((post) => (
            <article key={post.title}>
              <img src={post.image || '/Insta_QR.jpg'} alt="" />
              <span>{post.body}</span>
              <h3>{post.title}</h3>
              <button>Read article <ChevronRight size={16} /></button>
            </article>
          ))}
        </div>
      </Section>}

      {isVisible('faq') && <Section id="faq" title="Frequently Asked" kicker="Questions">
        <div className="faq-list">
          {faqItems.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </Section>}

      {isVisible('contact') && <Section id="contact" title="Contact" kicker="Talk to Finesse">
        <div className="split-layout">
          <ContactForm />
          <div className="contact-panel">
            {contactItems.map((item) => (
              <p key={item.title}>{item.title.toLowerCase().includes('instagram') ? <Instagram size={18} /> : item.title.toLowerCase().includes('email') ? <Mail size={18} /> : <Phone size={18} />} {item.body}</p>
            ))}
            <a className="secondary-btn" href="#booking"><CalendarDays size={18} /> Book schedule</a>
          </div>
        </div>
      </Section>}
    </main>
  );
}
