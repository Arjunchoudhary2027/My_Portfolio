import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { publicApi } from '../../services/endpoints';
import { errorMessage } from '../../services/api';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import SocialIcons, { buildSocials } from '../ui/SocialIcons';

const InfoCard = ({ icon: I, label, value, href }) => (
  <div className="card flex items-center gap-4 p-4">
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-raised text-violet"><I className="h-5 w-5" aria-hidden="true" /></span>
    <div className="min-w-0"><p className="text-xs text-muted">{label}</p>
      {href ? <a href={href} className="block truncate font-medium hover:text-cyan">{value}</a> : <p className="truncate font-medium">{value}</p>}</div>
  </div>
);

export default function Contact() {
  const { data } = usePortfolio();
  const p = data.profile;
  const startedAt = useRef(Date.now());
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: { name: '', email: '', message: '', website: '' } });

  const onSubmit = async (values) => {
    try {
      await publicApi.contact({ ...values, startedAt: startedAt.current });
      toast.success('Message sent. I will get back to you soon.');
      reset();
      startedAt.current = Date.now();
    } catch (err) {
      toast.error(errorMessage(err, 'Your message could not be sent. Please try again.'));
    }
  };

  return (
    <section id="contact" className="section bg-surface/30" aria-labelledby="contact-title">
      <div className="container-x">
        <SectionHeading id="contact-title" title="Let’s talk" subtitle="Have a role, project or idea in mind? Send a message and I will reply by email." />
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <Reveal className="space-y-3">
            {p.email && <InfoCard icon={Mail} label="Email" value={p.email} href={`mailto:${p.email}`} />}
            {p.phone && <InfoCard icon={Phone} label="Phone" value={p.phone} href={`tel:${p.phone.replace(/\s/g, '')}`} />}
            {p.location && <InfoCard icon={MapPin} label="Location" value={p.location} />}
            <SocialIcons items={buildSocials(p, data.social)} className="pt-3" />
          </Reveal>

          <Reveal delay={0.08}>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-5 p-6" aria-label="Contact form">
              {/* Honeypot: hidden from people, filled in by bots */}
              <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
                <label>Website<input tabIndex={-1} autoComplete="off" {...register('website')} /></label>
              </div>
              <div>
                <label htmlFor="c-name" className="label">Full name</label>
                <input id="c-name" className="input" autoComplete="name" aria-invalid={!!errors.name} {...register('name', { required: 'Enter your name', minLength: { value: 2, message: 'Name must be at least 2 characters' }, maxLength: { value: 80, message: 'Name is too long' } })} />
                {errors.name && <p className="error-text" role="alert">{errors.name.message}</p>}
              </div>
              <div>
                <label htmlFor="c-email" className="label">Email address</label>
                <input id="c-email" type="email" className="input" autoComplete="email" aria-invalid={!!errors.email} {...register('email', { required: 'Enter your email address', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' } })} />
                {errors.email && <p className="error-text" role="alert">{errors.email.message}</p>}
              </div>
              <div>
                <label htmlFor="c-message" className="label">Message</label>
                <textarea id="c-message" rows={5} className="input resize-y" aria-invalid={!!errors.message} {...register('message', { required: 'Write a message', minLength: { value: 10, message: 'Message must be at least 10 characters' }, maxLength: { value: 3000, message: 'Message must be under 3000 characters' } })} />
                {errors.message && <p className="error-text" role="alert">{errors.message.message}</p>}
              </div>
              <button className="btn-primary w-full sm:w-auto" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending</> : <><Send className="h-4 w-4" /> Send message</>}
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
