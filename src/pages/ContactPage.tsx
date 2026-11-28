import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, Mail, MapPin, MessageCircle } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { useStore } from '../context/StoreContext';
import studioContent from '../data/studioContent.json';

interface ContactPageProps {
  prefillProduct?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({ prefillProduct = '' }) => {
  const { products } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [productInterest, setProductInterest] = useState(prefillProduct);
  const [subject, setSubject] = useState(
    prefillProduct ? `Question about ${prefillProduct}` : ''
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 10) {
      setErrorMsg('Please provide your name, a valid email, and at least 10 characters in your message.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim() || 'General Studio Enquiry',
        message: message.trim(),
        productInterest: productInterest.trim() || 'General',
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'enquiries');
      } catch {
        setErrorMsg('Unable to submit enquiry right now. Please try WhatsApp or email directly.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 space-y-12">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-medium tracking-widest uppercase text-[#8E3A59]">
          Contact &amp; Studio Enquiries
        </p>
        <h1 className="font-display text-4xl lg:text-5xl font-semibold text-[#1F171A]">
          Speak with Nail Hub by Mehak
        </h1>
        <p className="text-sm text-[#63565C] leading-relaxed">
          Have a question about UV/LED curing compatibility, bulk salon orders, or shade matching? Reach out via the enquiry form or message our studio directly on WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Enquiry Form */}
        <div className="lg:col-span-7 bg-white border border-[#E6DEE4] rounded-2xl p-7 lg:p-9">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F8EFF3] text-[#8E3A59] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="font-display text-3xl font-semibold text-[#1F171A]">
                Enquiry Received
              </h2>
              <p className="text-sm text-[#63565C] max-w-md mx-auto">
                Thank you for reaching out. Mehak’s studio team will respond within one business day.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 bg-[#1F171A] text-white text-sm font-medium rounded-lg hover:bg-[#3A2B30]"
              >
                Send Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
                Send an Enquiry
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="enquiry-name" className="text-xs font-medium text-[#1F171A]">
                    Your Name
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Mehta"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9FA] border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="enquiry-email" className="text-xs font-medium text-[#1F171A]">
                    Email Address
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9FA] border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="enquiry-product" className="text-xs font-medium text-[#1F171A]">
                    Product of Interest (Optional)
                  </label>
                  <select
                    id="enquiry-product"
                    value={productInterest}
                    onChange={(e) => setProductInterest(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9FA] border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
                  >
                    <option value="">General Studio Enquiry</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="enquiry-subject" className="text-xs font-medium text-[#1F171A]">
                    Subject
                  </label>
                  <input
                    id="enquiry-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Shade advice or salon order"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9FA] border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="enquiry-message" className="text-xs font-medium text-[#1F171A]">
                  Message
                </label>
                <textarea
                  id="enquiry-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your nail goals, salon needs, or product question..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9FA] border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
                />
              </div>

              {errorMsg && <p className="text-xs text-[#8E3A59] font-medium">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#8E3A59] text-white text-sm font-medium rounded-lg hover:bg-[#742C47] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
              </button>
            </form>
          )}
        </div>

        {/* Studio Details & WhatsApp / Google Maps */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#E6DEE4] rounded-2xl p-7 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              Direct Studio Channels
            </h2>

            <a
              href={studioContent.brand.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-4 bg-[#1F171A] text-white rounded-xl hover:bg-[#36282D] transition-colors"
            >
              <div className="flex items-center gap-3">
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">Chat on WhatsApp</p>
                  <p className="text-xs text-white/75">Quick shade &amp; kit guidance</p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>

            <div className="space-y-4 pt-2 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#8E3A59] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#1F171A]">Email</p>
                  <a
                    href={`mailto:${studioContent.brand.email}`}
                    className="text-[#63565C] hover:text-[#8E3A59] transition-colors"
                  >
                    {studioContent.brand.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#8E3A59] shrink-0 mt-1" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p className="font-semibold text-[#1F171A]">Salon Studio Location</p>
                  <p className="text-[#63565C]">{studioContent.brand.address}</p>
                  <a
                    href={studioContent.brand.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8E3A59] hover:underline"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#F3EFF2] border border-[#E6DEE4] rounded-2xl p-6 space-y-2">
            <p className="text-sm font-semibold text-[#1F171A]">Studio Hours</p>
            <p className="text-xs text-[#63565C]">{studioContent.brand.hours}</p>
            <p className="text-xs text-[#63565C]">Salon pickup &amp; wholesale consultations by appointment.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
