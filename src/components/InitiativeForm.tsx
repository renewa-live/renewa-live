import { useId, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Send } from 'lucide-react';
import { CITIES } from '../data/cities';
import LeafBurst from '../fx/LeafBurst';
import { backend } from '../lib/backend';
import { message } from '../lib/format';

const CATEGORIES = ['School or college', 'Apartment or housing society', 'Office or business', 'Neighbourhood clean-up', 'Something else'];
const BLANK = { name: '', email: '', phone: '', city: '', category: CATEGORIES[0], message: '' };
const INPUT = 'w-full bg-slate-950/60 focus:bg-slate-950 text-white text-sm px-3.5 py-2.5 rounded-xl border transition-all duration-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500';
const LABEL = 'text-[10px] font-bold uppercase tracking-widest text-slate-400 block';

/** Schools, offices and buildings register here. It feeds Initiatives in the console. */
export default function InitiativeForm() {
  const id = useId();
  const [v, setV] = useState(BLANK);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [failed, setFailed] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (state === 'sending') return;
    const bad: Record<string, string> = {};
    if (v.name.trim().length < 2) bad.name = 'Enter the name of the place or group.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) bad.email = 'Enter an email address, like name@example.com.';
    if (v.phone.replace(/\D/g, '').length < 10) bad.phone = 'Enter a phone number with at least 10 digits.';
    if (v.city.trim().length < 2) bad.city = 'Enter your city.';
    setErrors(bad);
    setFailed('');
    const first = Object.keys(bad)[0];
    if (first) return document.getElementById(id + first)?.focus();
    setState('sending');
    try {
      await backend.submitInitiative(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x.trim()])) as typeof BLANK);
      setState('sent');
    } catch (err) {
      setFailed(message(err));
      setState('idle');
    }
  }

  const field = (key: 'name' | 'email' | 'phone' | 'city', label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="space-y-1.5">
      <label htmlFor={id + key} className={LABEL}>{label} *</label>
      <input id={id + key} {...props} maxLength={key === 'phone' ? 30 : 120} value={v[key]} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? id + key + 'e' : undefined}
        onChange={(e) => { setV({ ...v, [key]: e.target.value }); setErrors({ ...errors, [key]: '' }); }}
        className={`${INPUT} ${errors[key] ? 'border-red-500/70' : 'border-white/10'}`} />
      {errors[key] && <p id={id + key + 'e'} className="text-xs text-red-400 font-semibold">{errors[key]}</p>}
    </div>
  );

  return (
    <motion.div id="register" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="fx-border relative max-w-3xl mx-auto p-6 md:p-10 rounded-3xl bg-slate-900/70 border border-white/5 shadow-2xl">
      {state === 'sent' ? (
        <div className="text-center space-y-4 py-8" role="status">
          <LeafBurst />
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
          <h2 className="text-2xl font-bold">{v.name} is registered</h2>
          <p className="text-slate-400 text-sm">We’ll contact you at {v.email}.</p>
          <button type="button" onClick={() => { setV(BLANK); setState('idle'); }} className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold">Register another</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <div className="space-y-2">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Register Your Initiative</h2>
            <p className="text-slate-400 text-sm">Tell us where you are starting and our team will get in touch.</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {field('name', 'Place or group name', { autoComplete: 'organization' })}
            {field('email', 'Email address', { type: 'email', autoComplete: 'email' })}
            {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
            {field('city', 'City', { list: id + 'cities', autoComplete: 'address-level2' })}
            <datalist id={id + 'cities'}>{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <div className="space-y-1.5">
            <label htmlFor={id + 'cat'} className={LABEL}>Kind of place</label>
            <select id={id + 'cat'} value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })} className={`${INPUT} border-white/10`}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor={id + 'msg'} className={LABEL}>Anything we should know? (optional)</label>
            <textarea id={id + 'msg'} rows={3} maxLength={2000} value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} className={`${INPUT} border-white/10`} />
          </div>
          {failed && <p role="alert" className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-300">Your form was not sent. {failed}</p>}
          <button disabled={state === 'sending'} className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/10 uppercase tracking-wider text-xs flex items-center justify-center gap-2 disabled:opacity-60">
            <Send className="w-3.5 h-3.5" /> {state === 'sending' ? 'Sending...' : 'Register initiative'}
          </button>
        </form>
      )}
    </motion.div>
  );
}
