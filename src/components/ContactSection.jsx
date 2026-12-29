import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { useLanguage } from '../context/useLanguage';
import { useSiteSettings } from '../context/useSiteSettings';
import { buildWhatsAppUrl, STORE_CONFIG } from '../data/storeConfig';

const INITIAL_FORM = {
  fullName: '',
  phone: '',
  email: '',
  subjectIdx: 0,
  message: '',
};

export default function ContactSection() {
  const { t } = useLanguage();
  const { settings, addEnquiry } = useSiteSettings();
  const [form, setForm] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [submittedData, setSubmittedData] = useState(null);
  const [liveStatus, setLiveStatus] = useState('');

  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const emailRef = useRef(null);
  const messageRef = useRef(null);

  const waNumber = settings.contact.whatsappBusinessNumber;
  const displayPhone = settings.contact.displayPhone;
  const emailAddr = settings.contact.email;
  const storeFullName =
    [settings.brand.brandName, settings.brand.brandSuffix].filter(Boolean).join(' ').trim() ||
    t.brand.fullName;

  // Use custom hours if edited from STORE_CONFIG defaults; otherwise show localized hours
  const hoursUnmodified =
    JSON.stringify(settings.contact.hours) === JSON.stringify(STORE_CONFIG.hours);
  const hoursToDisplay = hoursUnmodified ? t.contact.hoursList : settings.contact.hours;

  const validateField = (name, value) => {
    const trimmed = String(value || '').trim();
    if (name === 'fullName') {
      if (!trimmed) return t.contact.errors.nameRequired;
      if (trimmed.length < 2) return t.contact.errors.nameShort;
    }
    if (name === 'phone') {
      if (!trimmed) return t.contact.errors.phoneRequired;
      const digits = trimmed.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) {
        return t.contact.errors.phoneInvalid;
      }
    }
    if (name === 'email' && trimmed) {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
      if (!emailOk) return t.contact.errors.emailInvalid;
    }
    if (name === 'message') {
      if (!trimmed) return t.contact.errors.messageRequired;
      if (trimmed.length < 10) return t.contact.errors.messageShort;
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'subjectIdx' ? Number(value) : value,
    }));
    setSubmittedData(null);

    if (touched[name]) {
      const err = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: err }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: err }));
    if (err) {
      setLiveStatus(err);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const nextTouched = {
      fullName: true,
      phone: true,
      email: true,
      subjectIdx: true,
      message: true,
    };
    setTouched(nextTouched);

    const nextErrors = {
      fullName: validateField('fullName', form.fullName),
      phone: validateField('phone', form.phone),
      email: validateField('email', form.email),
      message: validateField('message', form.message),
    };
    setErrors(nextErrors);

    const orderedRefs = [
      { key: 'fullName', ref: nameRef },
      { key: 'phone', ref: phoneRef },
      { key: 'email', ref: emailRef },
      { key: 'message', ref: messageRef },
    ];
    const firstInvalid = orderedRefs.find((item) => nextErrors[item.key]);
    if (firstInvalid) {
      setLiveStatus(nextErrors[firstInvalid.key]);
      firstInvalid.ref.current?.focus();
      return;
    }

    const selectedSubject = t.contact.subjects[form.subjectIdx] || t.contact.subjects[0];
    addEnquiry({
      fullName: form.fullName,
      phone: form.phone,
      email: form.email,
      subject: selectedSubject,
      message: form.message,
    });
    setSubmittedData({
      ...form,
      subject: selectedSubject,
    });
    setLiveStatus(t.contact.livePrepared);
    setForm(INITIAL_FORM);
    setTouched({});
    setErrors({});
  };

  const whatsappSummaryMessage = submittedData
    ? `Hello, my name is ${submittedData.fullName}. Topic: ${submittedData.subject}. Phone: ${submittedData.phone}. Enquiry: ${submittedData.message}`
    : undefined;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-white py-20 transition-colors duration-300 dark:bg-[#07101d] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-800 uppercase dark:border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-300">
            <MapPin className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            {t.contact.badge}
          </span>
          <h2
            id="contact-heading"
            className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            {settings.brand.brandName ? storeFullName : t.contact.heading}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            {t.contact.subtitle}
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          {/* Left Column: Store Info + Map */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45 }}
            className="space-y-6 lg:col-span-5"
          >
            {/* Store Details Card */}
            <div className="premium-card-ring rounded-3xl border border-slate-200/90 bg-gradient-to-br from-slate-50 to-white p-7 dark:border-slate-800 dark:from-[#0d1829] dark:to-[#0a1424]">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {storeFullName}
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {t.contact.storeSubtitle}
              </p>

              <dl className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <dt className="brand-primary-text flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                    <span className="visually-hidden">{t.contact.addressLabel}</span>
                  </dt>
                  <dd>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {t.contact.addressLabel}
                    </p>
                    <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                      {settings.contact.addressLine1}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      {settings.contact.addressLine2}
                    </p>
                    <a
                      href={settings.contact.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300"
                    >
                      {t.contact.openInMaps}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </dd>
                </div>

                <div className="flex items-start gap-3.5">
                  <dt className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                    <span className="visually-hidden">{t.contact.phoneLabel}</span>
                  </dt>
                  <dd>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {t.contact.phoneLabel}
                    </p>
                    <a
                      href={`tel:${displayPhone.replace(/[^+\d]/g, '')}`}
                      className="mt-0.5 inline-block font-medium text-slate-700 hover:text-emerald-700 dark:text-slate-200 dark:hover:text-emerald-400"
                    >
                      {displayPhone}
                    </a>
                  </dd>
                </div>

                <div className="flex items-start gap-3.5">
                  <dt className="brand-primary-text flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    <span className="visually-hidden">{t.contact.whatsappLabel}</span>
                  </dt>
                  <dd>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {t.contact.whatsappLabel}
                    </p>
                    <a
                      href={buildWhatsAppUrl(undefined, waNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="brand-primary-bg mt-1 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.contact.chatOnWhatsapp}
                    </a>
                  </dd>
                </div>

                <div className="flex items-start gap-3.5">
                  <dt className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                    <span className="visually-hidden">{t.contact.emailLabel}</span>
                  </dt>
                  <dd>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {t.contact.emailLabel}
                    </p>
                    <a
                      href={`mailto:${emailAddr}`}
                      className="mt-0.5 inline-block break-all font-medium text-slate-700 hover:text-sky-700 dark:text-slate-200 dark:hover:text-sky-400"
                    >
                      {emailAddr}
                    </a>
                  </dd>
                </div>

                <div className="flex items-start gap-3.5 border-t border-slate-200/70 pt-5 dark:border-slate-800">
                  <dt className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                    <span className="visually-hidden">{t.contact.hoursLabel}</span>
                  </dt>
                  <dd className="w-full">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {t.contact.hoursLabel}
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {hoursToDisplay.map((item) => (
                        <li
                          key={item.day}
                          className="flex items-center justify-between gap-4 text-xs sm:text-sm"
                        >
                          <span className="text-slate-600 dark:text-slate-400">{item.day}</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {item.time}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Embedded Google Maps Location */}
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <iframe
                title={t.contact.mapTitle}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.contact.embedQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-64 w-full border-0 dark:opacity-90 dark:brightness-90 dark:contrast-110"
              />
            </div>
          </motion.div>

          {/* Right Column: Validated Contact Enquiry Form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-7"
          >
            <div className="premium-card-ring rounded-3xl border border-slate-200/90 bg-white p-7 dark:border-slate-800 dark:bg-[#0d1829] sm:p-10">
              <h3
                id="contact-form-title"
                className="font-display text-2xl font-bold text-slate-900 dark:text-white"
              >
                {t.contact.formTitle}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                {t.contact.formSubtitle}
              </p>

              {/* Polite Live Region for Screen Readers */}
              <div aria-live="polite" className="visually-hidden">
                {liveStatus}
              </div>

              {submittedData && (
                <div
                  role="status"
                  className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-5 text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-100"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="brand-primary-text mt-0.5 h-5 w-5 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="flex-1">
                      <p className="font-display text-base font-semibold">
                        {t.contact.submittedTitle.replace('{name}', submittedData.fullName)}
                      </p>
                      <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-200">
                        {t.contact.submittedDesc}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <a
                          href={buildWhatsAppUrl(whatsappSummaryMessage, waNumber)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="brand-primary-bg inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          {t.contact.continueWhatsapp}
                        </a>
                        <button
                          type="button"
                          onClick={() => setSubmittedData(null)}
                          className="inline-flex min-h-[44px] items-center rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/60 dark:border-emerald-500/40 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-slate-800"
                        >
                          {t.contact.sendAnother}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                noValidate
                aria-labelledby="contact-form-title"
                className="mt-7 space-y-5"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Full Name */}
                  <div className="flex flex-col">
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100"
                    >
                      {t.contact.fields.fullName}{' '}
                      <span className="text-rose-600 dark:text-rose-400" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      ref={nameRef}
                      id="contact-name"
                      name="fullName"
                      type="text"
                      required
                      minLength={2}
                      autoComplete="name"
                      enterKeyHint="next"
                      value={form.fullName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={errors.fullName ? 'true' : 'false'}
                      aria-describedby={errors.fullName ? 'contact-name-error' : undefined}
                      placeholder={t.contact.fields.fullNamePlaceholder}
                      className={`med-input w-full rounded-2xl border px-4 py-3 text-slate-900 placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500 ${
                        errors.fullName
                          ? 'user-invalid-fallback border-red-500 bg-red-50/40 dark:bg-red-950/30'
                          : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900/90'
                      }`}
                    />
                    {errors.fullName && (
                      <p
                        id="contact-name-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>

                  {/* Mobile / WhatsApp Number */}
                  <div className="flex flex-col">
                    <label
                      htmlFor="contact-phone"
                      className="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-100"
                    >
                      {t.contact.fields.phone}{' '}
                      <span className="text-rose-600 dark:text-rose-400" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <span
                      id="contact-phone-hint"
                      className="mb-1.5 text-xs text-slate-500 dark:text-slate-400"
                    >
                      {t.contact.fields.phoneHint}
                    </span>
                    <input
                      ref={phoneRef}
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      required
                      inputMode="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      value={form.phone}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={errors.phone ? 'true' : 'false'}
                      aria-describedby={
                        errors.phone
                          ? 'contact-phone-hint contact-phone-error'
                          : 'contact-phone-hint'
                      }
                      placeholder={t.contact.fields.phonePlaceholder}
                      className={`med-input w-full rounded-2xl border px-4 py-3 text-slate-900 placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500 ${
                        errors.phone
                          ? 'user-invalid-fallback border-red-500 bg-red-50/40 dark:bg-red-950/30'
                          : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900/90'
                      }`}
                    />
                    {errors.phone && (
                      <p
                        id="contact-phone-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Email (Optional) */}
                  <div className="flex flex-col">
                    <label
                      htmlFor="contact-email"
                      className="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-100"
                    >
                      {t.contact.fields.email}{' '}
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                        {t.contact.fields.optional}
                      </span>
                    </label>
                    <span
                      id="contact-email-hint"
                      className="mb-1.5 text-xs text-slate-500 dark:text-slate-400"
                    >
                      {t.contact.fields.emailHint}
                    </span>
                    <input
                      ref={emailRef}
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      value={form.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={errors.email ? 'true' : 'false'}
                      aria-describedby={
                        errors.email
                          ? 'contact-email-hint contact-email-error'
                          : 'contact-email-hint'
                      }
                      placeholder={t.contact.fields.emailPlaceholder}
                      className={`med-input w-full rounded-2xl border px-4 py-3 text-slate-900 placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500 ${
                        errors.email
                          ? 'user-invalid-fallback border-red-500 bg-red-50/40 dark:bg-red-950/30'
                          : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900/90'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  {/* Enquiry Topic */}
                  <div className="flex flex-col">
                    <label
                      htmlFor="contact-subject"
                      className="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-100"
                    >
                      {t.contact.fields.subject}
                    </label>
                    <span className="mb-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {t.contact.fields.subjectHint}
                    </span>
                    <select
                      id="contact-subject"
                      name="subjectIdx"
                      value={form.subjectIdx}
                      onChange={handleChange}
                      className="med-input w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 dark:border-slate-700 dark:bg-slate-900/90 dark:text-white"
                    >
                      {t.contact.subjects.map((subj, idx) => (
                        <option key={subj} value={idx}>
                          {subj}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Message */}
                <div className="flex flex-col">
                  <label
                    htmlFor="contact-message"
                    className="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-100"
                  >
                    {t.contact.fields.message}{' '}
                    <span className="text-rose-600 dark:text-rose-400" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <span
                    id="contact-message-hint"
                    className="mb-1.5 text-xs text-slate-500 dark:text-slate-400"
                  >
                    {t.contact.fields.messageHint}
                  </span>
                  <textarea
                    ref={messageRef}
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    minLength={10}
                    value={form.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={errors.message ? 'true' : 'false'}
                    aria-describedby={
                      errors.message
                        ? 'contact-message-hint contact-message-error'
                        : 'contact-message-hint'
                    }
                    placeholder={t.contact.fields.messagePlaceholder}
                    className={`med-input w-full resize-y rounded-2xl border px-4 py-3 text-slate-900 placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500 ${
                      errors.message
                        ? 'user-invalid-fallback border-red-500 bg-red-50/40 dark:bg-red-950/30'
                        : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900/90'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.message}</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    className="brand-gradient-bg inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full px-8 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:opacity-95 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {t.contact.submitBtn}
                  </button>

                  <a
                    href={buildWhatsAppUrl(undefined, waNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-6 py-3 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                  >
                    <MessageCircle className="brand-primary-text h-4 w-4" aria-hidden="true" />
                    {t.contact.orWhatsappBtn}
                  </a>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
