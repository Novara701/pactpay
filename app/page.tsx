import Link from 'next/link';
import { Seal } from '@/components/Seal';
import { OpenLinkForm } from './OpenLinkForm';

const MEETING_PLACES = ['Instagram', 'WhatsApp', 'Facebook', 'Telegram', 'A physical shop', 'Your own website'];

const STEPS = [
  {
    n: '01',
    title: 'You strike a deal, anywhere',
    body: 'On Instagram, WhatsApp, in person — wherever buyer and seller already talk.',
  },
  {
    n: '02',
    title: 'Seller requests secure payment',
    body: 'One form: what\u2019s being sold, the price, how long delivery takes. PactPay turns it into a link.',
  },
  {
    n: '03',
    title: 'Buyer pays into escrow',
    body: 'The buyer sees exactly what they\u2019re paying for before sending anything. Funds are held, not handed over.',
  },
  {
    n: '04',
    title: 'Seller ships, buyer tracks',
    body: 'The seller adds tracking. The buyer watches the order move, in the open.',
  },
  {
    n: '05',
    title: 'Confirm — or raise it',
    body: 'Buyer confirms delivery and funds release. If something\u2019s wrong, either side can open a dispute instead.',
  },
];

export default function LandingPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
      <header className="flex items-center justify-between mb-16 sm:mb-24">
        <span className="font-display font-semibold text-lg tracking-tight">PactPay</span>
        <Link href="/admin" className="text-sm text-ink-light hover:text-ink underline-offset-4 hover:underline">
          Admin
        </Link>
      </header>

      <section className="grid sm:grid-cols-[1fr_auto] gap-10 items-center mb-20">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-brass-dark mb-4 uppercase">
            Escrow for deals made anywhere
          </p>
          <h1 className="font-display text-4xl sm:text-5xl leading-[1.08] mb-5">
            Pay securely, <em className="italic">wherever</em> you do business.
          </h1>
          <p className="text-ink-light text-lg leading-relaxed max-w-md mb-8">
            Strike the deal on {MEETING_PLACES.slice(0, 3).join(', ')}, or anywhere else. PactPay holds the
            money until the buyer actually has the goods.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/create"
              className="inline-flex items-center justify-center bg-ink text-paper px-6 py-3 font-medium hover:bg-ink/90 transition-colors"
            >
              Create a payment request
            </Link>
          </div>
        </div>
        <div className="hidden sm:block shrink-0">
          <Seal label="Funds Secured" tone="seal" size={150} />
        </div>
      </section>

      <section className="mb-20 ledger-rule pt-8">
        <h2 className="font-mono text-xs tracking-[0.2em] text-ink-light uppercase mb-6">Have a payment link?</h2>
        <OpenLinkForm />
      </section>

      <section className="mb-20">
        <h2 className="font-mono text-xs tracking-[0.2em] text-ink-light uppercase mb-6">How a deal moves through PactPay</h2>
        <ol>
          {STEPS.map((step) => (
            <li key={step.n} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5 ledger-rule">
              <span className="font-mono text-sm text-brass-dark pt-0.5">{step.n}</span>
              <div>
                <h3 className="font-display text-lg mb-1">{step.title}</h3>
                <p className="text-ink-light leading-relaxed">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="ledger-rule pt-8 pb-2">
        <h2 className="font-mono text-xs tracking-[0.2em] text-ink-light uppercase mb-4">Works wherever you already sell</h2>
        <div className="flex flex-wrap gap-2">
          {MEETING_PLACES.map((place) => (
            <span key={place} className="text-sm border border-rule px-3 py-1.5 text-ink-light">
              {place}
            </span>
          ))}
        </div>
      </section>
    </main>
  );
}
