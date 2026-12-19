import React, { useState, useEffect } from 'react';
import { Api } from '../lib/api';
import {
  applyPersonNameInput,
  applyPhoneInput,
  blockNonIntegerKeys,
  validateEmail,
  validateMessage,
  validatePersonName,
  validatePhone
} from '../lib/validation';
import {
  buildSocialLinks,
  resolveContactInfo,
  EmailIcon,
  PhoneIcon
} from '../components/SocialContactIcons';

export default function ContactPage({ categories = [], settings = {}, edition = 'standard' }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    sport: categories[0]?.name || '',
    qty: 20,
    message: ''
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    if (!formData.sport && categories.length > 0) {
      setFormData((prev) => ({ ...prev, sport: categories[0].name }));
    }
  }, [categories, formData.sport]);

  const setFieldError = (field, message) => {
    setFieldErrors((prev) => {
      if (!message && !prev[field]) return prev;
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const validateAllContactFields = (data = formData) => {
    const qtyNum = Math.floor(Number(data.qty));
    const errs = {
      name: validatePersonName(data.name, 'Full name'),
      email: validateEmail(data.email, { required: true, label: 'Email address' }),
      phone: validatePhone(data.phone, { required: false, label: 'Phone / WhatsApp' }),
      qty: !Number.isFinite(qtyNum) || qtyNum < 10 || qtyNum > 100000
        ? 'Estimated quantity must be between 10 and 100,000.'
        : '',
      message: validateMessage(data.message, { required: true, minLength: 10, maxLength: 2000, label: 'Message' })
    };
    const cleaned = {};
    for (const [k, v] of Object.entries(errs)) {
      if (v) cleaned[k] = v;
    }
    return cleaned;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const errs = validateAllContactFields();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setErrorMsg(Object.values(errs)[0]);
      return;
    }

    setSubmitting(true);
    try {
      const saved = await Api.submitInquiry({
        type: 'Contact Form',
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        sport: formData.sport || categories[0]?.name || 'Custom Teamwear',
        qty: Math.floor(Number(formData.qty)),
        subject: `${formData.sport || 'Team'} (${Math.floor(Number(formData.qty))} units)`,
        message: formData.message.trim()
      });
      setSubmittedRecord(saved);
      setFieldErrors({});
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const contactInfo = resolveContactInfo(settings);
  const socialLinks = buildSocialLinks(settings);
  const waDigits = contactInfo.waDigits;

  return (
    <div className="flex-1 bg-surface-container-low min-h-screen pb-16">
      <section className="bg-surface-dark text-on-surface-dark border-b border-outline-dark py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <p className="font-label text-label-md uppercase tracking-widest text-primary-container mb-2">
            TEAM &amp; FACTORY SUPPORT
          </p>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-surface-dark">
            CONTACT {settings.site_name || 'SNOWTOP SPORTS'}
          </h1>
          <p className="font-body text-body-lg text-on-surface-dark-variant mt-2 max-w-2xl leading-relaxed">
            Need custom team pricing, artwork help, or rush tournament production? Reach our specialists directly.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div
          className={`lg:col-span-7 bg-surface border border-outline ${
            edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
          } p-6 md:p-8 shadow-sm`}
        >
          <h2 className="font-headline text-headline-md uppercase text-on-surface mb-2">
            Send a Team Inquiry
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mb-6">
            Saved directly to our factory CRM — we respond within one business day.
          </p>

          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-xl bg-error/10 border border-error text-error text-sm font-medium">
              {errorMsg}
            </div>
          )}

          {submittedRecord ? (
            <div className="p-6 rounded-2xl bg-green-500/10 border border-green-500/30 text-green-700 animate-fadeIn flex flex-col items-center text-center gap-3">
              <span className="material-symbols-outlined text-5xl">mark_email_read</span>
              <h3 className="font-headline text-headline-sm uppercase font-bold">Inquiry Saved Successfully!</h3>
              <p className="font-body text-sm max-w-md">
                Thank you, <strong>{submittedRecord.name}</strong>. Your inquiry #{submittedRecord.id} for{' '}
                {submittedRecord.qty} {submittedRecord.sport} units is now queued with our production desk.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRecord(null);
                  setFormData((prev) => ({ ...prev, message: '' }));
                }}
                className="mt-2 px-6 py-2 rounded-full bg-athletic-red text-pure-white font-label text-xs uppercase"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Full Name *</span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={formData.name}
                    onChange={(e) => {
                      let blockedMsg = '';
                      const clean = applyPersonNameInput(e.target.value, (msg) => {
                        blockedMsg = msg;
                      });
                      setFormData({ ...formData, name: clean });
                      setFieldError('name', blockedMsg);
                    }}
                    onBlur={(e) => setFieldError('name', validatePersonName(e.target.value, 'Full name'))}
                    placeholder="Coach / Coordinator Name (letters only)"
                    aria-invalid={Boolean(fieldErrors.name)}
                    className={`rounded-xl border px-3.5 py-2.5 text-body-md focus:outline-none bg-surface-container-low ${
                      fieldErrors.name ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                    }`}
                  />
                  {fieldErrors.name && (
                    <span className="text-xs text-error font-medium">{fieldErrors.name}</span>
                  )}
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Email Address *</span>
                  <input
                    type="email"
                    required
                    maxLength={254}
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (fieldErrors.email) setFieldError('email', '');
                    }}
                    onBlur={(e) => setFieldError('email', validateEmail(e.target.value))}
                    placeholder="coach@teamclub.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    className={`rounded-xl border px-3.5 py-2.5 text-body-md focus:outline-none bg-surface-container-low ${
                      fieldErrors.email ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                    }`}
                  />
                  {fieldErrors.email && (
                    <span className="text-xs text-error font-medium">{fieldErrors.email}</span>
                  )}
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Phone / WhatsApp (Optional)</span>
                  <input
                    type="tel"
                    inputMode="tel"
                    maxLength={24}
                    value={formData.phone}
                    onChange={(e) => {
                      let blockedMsg = '';
                      const clean = applyPhoneInput(e.target.value, (msg) => {
                        blockedMsg = msg;
                      });
                      setFormData({ ...formData, phone: clean });
                      setFieldError('phone', blockedMsg);
                    }}
                    onBlur={(e) => setFieldError('phone', validatePhone(e.target.value, { required: false, label: 'Phone / WhatsApp' }))}
                    placeholder="+92 312 0678956"
                    aria-invalid={Boolean(fieldErrors.phone)}
                    className={`rounded-xl border px-3.5 py-2.5 text-body-md focus:outline-none bg-surface-container-low ${
                      fieldErrors.phone ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                    }`}
                  />
                  {fieldErrors.phone && (
                    <span className="text-xs text-error font-medium">{fieldErrors.phone}</span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Sport / Category</span>
                  <select
                    value={formData.sport}
                    onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
                    className="rounded-xl border border-outline px-3.5 py-2.5 text-body-md focus:border-athletic-red focus:outline-none bg-surface-container-low cursor-pointer"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id || cat.name} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Estimated Qty (10+)</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="10"
                    max="100000"
                    value={formData.qty}
                    onKeyDown={blockNonIntegerKeys}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setFormData({ ...formData, qty: raw === '' ? '' : parseInt(raw, 10) || '' });
                      if (fieldErrors.qty) setFieldError('qty', '');
                    }}
                    onBlur={() => {
                      const num = Math.floor(Number(formData.qty));
                      if (!Number.isFinite(num) || num < 10) {
                        setFieldError('qty', 'Estimated quantity must be at least 10.');
                      } else {
                        setFieldError('qty', '');
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.qty)}
                    className={`rounded-xl border px-3.5 py-2.5 text-body-md font-mono focus:outline-none bg-surface-container-low ${
                      fieldErrors.qty ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                    }`}
                  />
                  {fieldErrors.qty && (
                    <span className="text-xs text-error font-medium">{fieldErrors.qty}</span>
                  )}
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface">Message / Artwork Notes *</span>
                  <span className="text-[11px] font-mono text-on-surface-variant">
                    {formData.message.trim().length} / 2000
                  </span>
                </div>
                <textarea
                  rows="5"
                  required
                  maxLength={2000}
                  value={formData.message}
                  onChange={(e) => {
                    setFormData({ ...formData, message: e.target.value });
                    if (fieldErrors.message) setFieldError('message', '');
                  }}
                  onBlur={(e) =>
                    setFieldError('message', validateMessage(e.target.value, { required: true, minLength: 10, maxLength: 2000, label: 'Message' }))
                  }
                  placeholder="Detail your colors, tournament dates, size breakdown, or questions for our factory engineers..."
                  aria-invalid={Boolean(fieldErrors.message)}
                  className={`rounded-xl border px-3.5 py-2.5 text-body-md focus:outline-none bg-surface-container-low ${
                    fieldErrors.message ? 'border-athletic-red' : 'border-outline focus:border-athletic-red'
                  }`}
                ></textarea>
                {fieldErrors.message && (
                  <span className="text-xs text-error font-medium">{fieldErrors.message}</span>
                )}
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 py-3.5 px-6 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-dark-red disabled:opacity-60 transition-all shadow-md text-center"
              >
                {submitting ? 'Sending to Factory...' : 'Send Team Inquiry'}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col gap-5">
          {waDigits && (
            <div
              className={`bg-surface-dark text-on-surface-dark border border-outline-dark ${
                edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
              } p-6 flex flex-col gap-4 shadow-md`}
            >
              <span className="font-label text-label-sm uppercase tracking-widest text-primary-container">FASTEST RESPONSE</span>
              <h3 className="font-headline text-headline-sm uppercase text-on-surface-dark">WhatsApp Team Desk</h3>
              <p className="font-body text-body-md text-on-surface-dark-variant">
                {settings.support_hours || 'Chat directly with our factory team for quick quotes, roster checks, and 3D proof updates.'}
              </p>
                <a
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-whatsapp-green text-on-whatsapp font-label text-label-lg uppercase hover:opacity-95 shadow-md font-bold transition-all hover:scale-[1.02]"
                >
                  <PhoneIcon className="w-5 h-5 shrink-0" />
                  <span>WhatsApp {contactInfo.whatsapp}</span>
                </a>
              </div>
            )}

          <div
            className={`bg-surface border border-outline ${
              edition === 'rounded-red' ? 'rounded-3xl' : 'rounded-2xl'
            } p-6 flex flex-col gap-5 shadow-sm`}
          >
            {contactInfo.phone && (
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary inline-flex items-center justify-center shrink-0">
                  <PhoneIcon className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-title text-title-md text-on-surface">Contact Number</h3>
                  <a
                    href={`tel:${contactInfo.telDigits}`}
                    className="font-body text-body-md text-on-surface-variant font-mono hover:text-athletic-red transition-colors"
                  >
                    {contactInfo.phone}
                  </a>
                </div>
              </div>
            )}

            {contactInfo.email && (
              <div className="flex items-start gap-3 border-t border-outline pt-4">
                <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary inline-flex items-center justify-center shrink-0">
                  <EmailIcon className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-title text-title-md text-on-surface">Email Support</h3>
                  <a
                    href={`mailto:${contactInfo.email}`}
                    className="font-body text-body-md text-on-surface-variant font-mono hover:text-athletic-red transition-colors break-all"
                  >
                    {contactInfo.email}
                  </a>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 border-t border-outline pt-4">
              <h3 className="font-title text-title-md text-on-surface">Social Media Channels</h3>
              <div className="flex flex-wrap gap-2.5">
                {socialLinks.map(({ id, label, href, Icon, hoverClass }) => (
                  <a
                    key={id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-outline bg-surface-container-low text-on-surface font-label text-label-sm uppercase tracking-wider transition-colors ${hoverClass}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </div>

            {settings.working_hours_weekday && (
              <div className="flex items-start gap-3 border-t border-outline pt-4">
                <span className="material-symbols-outlined text-primary text-title-lg mt-0.5" aria-hidden="true">schedule</span>
                <div>
                  <h3 className="font-title text-title-md text-on-surface">Business Hours</h3>
                  <p className="font-body text-body-md text-on-surface-variant">{settings.working_hours_weekday}</p>
                </div>
              </div>
            )}

            {settings.worldwide_shipping && (
              <div className="flex items-start gap-3 border-t border-outline pt-4">
                <span className="material-symbols-outlined text-primary text-title-lg mt-0.5" aria-hidden="true">public</span>
                <div>
                  <h3 className="font-title text-title-md text-on-surface">International Shipping</h3>
                  <p className="font-body text-body-md text-on-surface-variant">{settings.worldwide_shipping}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
