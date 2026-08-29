import { useState } from 'react';
import { Mail, Phone, MapPin, Send, Clock } from 'lucide-react';

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const contactInfo = [
    {
      icon: Phone,
      title: 'Phone',
      detail: '+255 715 713 930',
      sub: 'Mon–Sat, 9am–6pm',
    },
    {
      icon: Mail,
      title: 'Email',
      detail: 'hello@elanstore.co.tz',
      sub: 'We reply within 24 hours',
    },
    {
      icon: MapPin,
      title: 'Store',
      detail: 'Dar es Salaam, Tanzania',
      sub: 'Visit our showroom',
    },
    {
      icon: Clock,
      title: 'Hours',
      detail: '9:00 AM – 6:00 PM',
      sub: 'Monday – Saturday',
    },
  ];

  return (
    <div className="min-h-screen bg-white font-sans">
      <section className="bg-[#fefaf6] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#111827] mb-4">
            Contact Us
          </h1>
          <p className="text-[#64748b] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Have a question about a product, order, or delivery? Our team is here to help. Reach out and we will get back to you as soon as possible.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-12">
            
            {/* Contact Form */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-6 sm:p-8">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#111827] mb-1">
                  Send Us a Message
                </h2>
                <p className="text-sm text-[#64748b] mb-6">
                  Fill out the form below and we will respond within one business day.
                </p>

                {submitted ? (
                  <div className="bg-[#fff7ed] border border-orange-100 rounded-xl p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-[#f97316] text-white flex items-center justify-center mx-auto mb-3">
                      <Send size={20} />
                    </div>
                    <h3 className="font-bold text-[#111827] text-lg mb-1">Message Sent</h3>
                    <p className="text-sm text-[#64748b]">
                      Thank you for reaching out. We will get back to you shortly.
                    </p>
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({ name: '', email: '', subject: '', message: '' });
                      }}
                      className="mt-4 px-5 py-2 bg-[#f97316] text-white text-sm font-bold rounded-full hover:bg-[#ea580c] transition-colors"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full border border-gray-200 px-4 py-3 text-sm rounded-xl focus:outline-none focus:border-[#f97316] focus:ring-2 focus:ring-orange-100"
                          placeholder="Your name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#111827] mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full border border-gray-200 px-4 py-3 text-sm rounded-xl focus:outline-none focus:border-[#f97316] focus:ring-2 focus:ring-orange-100"
                          placeholder="you@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#111827] mb-2">
                        Subject
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full border border-gray-200 px-4 py-3 text-sm rounded-xl focus:outline-none focus:border-[#f97316] focus:ring-2 focus:ring-orange-100"
                        placeholder="How can we help?"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#111827] mb-2">
                        Message
                      </label>
                      <textarea
                        rows="5"
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full border border-gray-200 px-4 py-3 text-sm rounded-xl focus:outline-none focus:border-[#f97316] focus:ring-2 focus:ring-orange-100 resize-none"
                        placeholder="Tell us more about your inquiry..."
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 bg-[#f97316] text-white px-8 py-3.5 text-sm font-bold rounded-full shadow-lg shadow-orange-200 hover:bg-[#ea580c] transition-all active:scale-95"
                    >
                      <Send size={16} />
                      Send Message
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Contact Info Sidebar */}
            <div className="lg:col-span-2 space-y-5">
              {contactInfo.map((item) => (
                <div
                  key={item.title}
                  className="bg-[#fefaf6] rounded-2xl p-5 border border-gray-100 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-full bg-[#fff7ed] text-[#f97316] flex items-center justify-center shrink-0">
                    <item.icon size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#111827]">{item.title}</h3>
                    <p className="text-sm text-[#111827] font-medium mt-0.5">{item.detail}</p>
                    <p className="text-xs text-[#64748b] mt-0.5">{item.sub}</p>
                  </div>
                </div>
              ))}

              <div className="bg-[#111827] rounded-2xl p-6 text-white">
                <h3 className="font-bold text-base mb-2">Follow Us</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Stay updated with our latest collections, offers, and style tips by following us on social media.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
