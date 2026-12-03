import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, X as CloseIcon, Music, Music4, CalendarDays, ImageIcon, Ticket, Clock, MapPin, Banknote, AlertCircle } from 'lucide-react';
import { Button } from '../components/UI';

// ─────────────────────────────────────────────────────────────────────────────
// HOW TO ADD YOUR BANNERS / IMAGES
// 1. Put the image in your project's  public/  folder (e.g. public/golf-banner.jpg)
//    or use a direct image link (e.g. an imgur link).
// 2. Paste it into the `banner` field of the event below, e.g.  banner: '/golf-banner.jpg'
// While `banner` is empty ('') a placeholder box is shown instead.
//
// TICKET LINKS: add a `ticketUrl` to any event and its popup will show a
// "Buy Tickets" button that opens that link in a new tab.
//
// POSTPONED EVENTS: set `postponed: true` and fill in `postponedNotice`.
// The date and ticket button are replaced by the notice. When a new date is
// announced, delete `postponed` / `postponedNotice`, set `date`, and re-add `ticketUrl`.
// ─────────────────────────────────────────────────────────────────────────────

type EventItem = {
  id: string;
  title: string;
  date: string;
  shortDate: string;
  time?: string; // e.g. '5:00 PM – 8:00 PM'
  venue?: string;
  price?: string;
  banner: string; // <-- ADD BANNER IMAGE HERE
  ticketUrl?: string; // <-- ADD TICKET LINK HERE (optional)
  postponed?: boolean;
  postponedNotice?: string[];
  icon: React.ReactNode;
  summary: string;
  about: string;
  howItHelps: string;
};

const events: EventItem[] = [
  {
    id: 'waridi-bloom',
    title: 'Waridi Bloom',
    date: 'Date to be announced',
    shortDate: 'TBA',
    banner: 'https://i.imgur.com/TGMQy0L.jpeg',
    // Ticket link removed while the event is postponed
    postponed: true,
    postponedNotice: [
      'Waridi Bloom, originally scheduled for Friday, 4th December 2026, has been postponed until further notice.',
      'All ticket holders are eligible for a full refund. The Waridi Bloom team will share details on the refund process and timelines.',
      'This is a postponement, not the end of Waridi Bloom. A new date will be shared once the necessary arrangements have been made.',
    ],
    icon: <Music size={22} />,
    summary: 'Postponed until further notice. Full refunds for all ticket holders.',
    about: 'Waridi Bloom is a live music night presented by fundED futures.',
    howItHelps: 'Ticket sales go toward school fees, uniforms, books and materials for the students we support.',
  },
  {
    id: 'orchestra-concert',
    title: 'Christmas Orchestra Concert',
    date: 'Sunday, December 6, 2026',
    shortDate: 'Dec 6',
    time: '5:00 PM – 8:00 PM',
    venue: 'Braeside Lavington Auditorium',
    price: 'KSh 1,500',
    banner: '/christmas-orchestra-concert.jpeg',
    ticketUrl: 'https://kenyabuzz.com/events/event/funded-futures-presents-christman-orchestra-concert',
    icon: <Music4 size={22} />,
    summary: 'An evening of Christmas orchestral music in support of education.',
    about:
      'A Christmas charity concert presented by fundED futures in collaboration with the Kenyatta University Orchestra. Join families, students and the wider community for an evening of festive orchestral music in support of education.',
    howItHelps:
      'Proceeds from ticket sales, sponsorships and donations at the concert help us fund school fees, materials and mentorship for students who would otherwise be forced to leave school.',
  },
];

export default function Events() {
  const [selected, setSelected] = useState<EventItem | null>(null);
  const navigate = useNavigate();

  // Lock page scroll and allow Esc to close while the popup is open
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  // Shows the poster at its natural proportions: full width, no cropping, no side bars
  const Banner = ({ event, className }: { event: EventItem; className: string }) =>
    event.banner ? (
      <img
        src={event.banner}
        alt={`${event.title} banner`}
        className={`${className} h-auto block`}
        referrerPolicy="no-referrer"
      />
    ) : (
      <div className={`${className} min-h-48 bg-forest-green/10 flex flex-col items-center justify-center text-forest-green/60 gap-2`}>
        <ImageIcon size={32} />
        <span className="text-xs font-medium">Banner coming soon</span>
      </div>
    );

  return (
    <div className="min-h-screen bg-snow px-[5%] py-12 md:py-16">
      <div className="max-w-6xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-forest-green font-bold text-sm mb-10 hover:underline">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <h1 className="text-5xl md:text-6xl font-display font-bold text-deep-slate mb-5">Events</h1>
        <p className="text-base md:text-lg text-muted-text max-w-2xl leading-relaxed mb-14">
          Join us at one of our upcoming fundraising events. Every ticket, sponsorship and donation helps keep a child in
          school. Select an event to see more details.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((event) => (
            <div key={event.id} className="bg-white rounded-3xl border border-gray-100 overflow-hidden hover:border-forest-green/30 transition-colors flex flex-col">
            <button
              key={event.id}
              type="button"
              data-analytics-action="event_open" onClick={() => setSelected(event)}
              className="group block w-full text-left flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest-green"
            >
              <div className="relative">
                <Banner event={event} className="w-full" />
                <div className="absolute top-4 right-4 w-11 h-11 rounded-xl bg-white/90 flex items-center justify-center text-forest-green">
                  {event.icon}
                </div>
                {event.postponed && (
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 text-red-700 text-xs font-bold">
                    Postponed
                  </div>
                )}
              </div>
              <div className="p-6">
                <p className="flex items-center gap-2 text-forest-green font-bold text-sm mb-2">
                  <CalendarDays size={16} /> {event.postponed ? 'New date to be announced' : event.date}
                </p>
                {event.time && (
                  <p className="flex items-center gap-2 text-muted-text text-sm mb-1">
                    <Clock size={14} /> {event.time}
                  </p>
                )}
                {event.venue && (
                  <p className="flex items-center gap-2 text-muted-text text-sm mb-1">
                    <MapPin size={14} /> {event.venue}
                  </p>
                )}
                {event.price && (
                  <p className="flex items-center gap-2 text-muted-text text-sm mb-1">
                    <Banknote size={14} /> Tickets: {event.price}
                  </p>
                )}
                <h2 className="text-2xl font-display font-bold text-deep-slate mt-3 mb-2">{event.title}</h2>
                <p className="text-sm text-muted-text leading-relaxed">{event.summary}</p>
              </div>
            </button>
            <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3 mt-auto">
              <button
                type="button"
                data-analytics-action="event_open"
                onClick={() => setSelected(event)}
                className="inline-flex items-center justify-center w-full px-6 py-3 rounded-full border-2 border-forest-green text-forest-green font-bold hover:bg-forest-green/5 transition-colors"
              >
                Learn More Details
              </button>
              {event.ticketUrl && !event.postponed && (
                <a
                  href={event.ticketUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-analytics-action="event_buy_tickets"
                  className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 rounded-full bg-forest-green text-white font-bold hover:opacity-90 transition-opacity"
                >
                  <Ticket size={18} /> Buy a Ticket
                </a>
              )}
            </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Popup (about 3/4 of the screen on desktop, nearly full on mobile) ── */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-deep-slate/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelected(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selected.title}
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white rounded-[2rem] w-full h-[90vh] md:w-3/4 md:h-3/4 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center text-deep-slate hover:bg-white"
              >
                <CloseIcon size={18} />
              </button>

              <Banner event={selected} className="w-full max-w-2xl mx-auto md:mt-8 md:rounded-2xl" />

              <div className="p-6 md:p-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-forest-green text-white flex items-center justify-center">{selected.icon}</div>
                  <p className="flex items-center gap-2 text-forest-green font-bold">
                    <CalendarDays size={18} /> {selected.postponed ? 'Postponed – new date to be announced' : selected.date}
                  </p>
                </div>
                <h3 className="text-3xl md:text-4xl font-display font-bold text-deep-slate mb-6">{selected.title}</h3>

                {selected.postponed && selected.postponedNotice && (
                  <div className="max-w-3xl mb-8 rounded-2xl border border-red-200 bg-red-50 p-5">
                    <h4 className="flex items-center gap-2 font-bold text-red-800 mb-3">
                      <AlertCircle size={18} /> Postponement notice
                    </h4>
                    <div className="space-y-3">
                      {selected.postponedNotice.map((line) => (
                        <p key={line} className="text-deep-slate leading-relaxed">{line}</p>
                      ))}
                    </div>
                  </div>
                )}

                {(selected.time || selected.venue || selected.price) && (
                  <div className="max-w-3xl mb-8 flex flex-col gap-2 text-deep-slate">
                    {selected.time && (
                      <p className="flex items-center gap-2"><Clock size={18} className="text-forest-green" /> {selected.time}</p>
                    )}
                    {selected.venue && (
                      <p className="flex items-center gap-2"><MapPin size={18} className="text-forest-green" /> {selected.venue}</p>
                    )}
                    {selected.price && (
                      <p className="flex items-center gap-2"><Banknote size={18} className="text-forest-green" /> Tickets: {selected.price}</p>
                    )}
                  </div>
                )}

                <div className="space-y-6 max-w-3xl">
                  <div>
                    <h4 className="font-bold text-deep-slate mb-2">What is it?</h4>
                    <p className="text-muted-text leading-relaxed">{selected.about}</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-deep-slate mb-2">How it helps us raise money</h4>
                    <p className="text-muted-text leading-relaxed">{selected.howItHelps}</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 mt-10">
                  {selected.postponed ? null : selected.ticketUrl ? (
                    <a
                      href={selected.ticketUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-analytics-action="event_buy_tickets"
                      className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3 rounded-full bg-forest-green text-white font-bold hover:opacity-90 transition-opacity"
                    >
                      <Ticket size={18} /> Buy a Ticket
                    </a>
                  ) : (
                    <Button variant="primary" className="w-full sm:w-auto px-8" onClick={() => navigate('/donate')}>
                      Support This Event
                    </Button>
                  )}
                  <Button variant="ghost" className="w-full sm:w-auto px-8 border-forest-green text-forest-green" onClick={() => setSelected(null)}>
                    Close Details
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
