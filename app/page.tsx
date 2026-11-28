import Link from 'next/link';
import { Seal } from '@/components/ui';
import { OpenLinkForm } from './OpenLinkForm';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button } from '@/components/ui';

const MEETING_PLACES = [
  'Instagram',
  'WhatsApp',
  'Facebook',
  'Telegram',
  'A physical shop',
  'Your own website',
];

const STEPS = [
  {
    n: '01',
    title: 'You strike a deal, anywhere',
    body: 'On Instagram, WhatsApp, in person — wherever buyer and seller already talk.',
  },
  {
    n: '02',
    title: 'Seller requests secure payment',
    body: 'One form: what’s being sold, the price, how long delivery takes. PactPay turns it into a link.',
  },
  {
    n: '03',
    title: 'Buyer pays into escrow',
    body: 'The buyer sees exactly what they’re paying for before sending anything. Funds are held, not handed over.',
  },
  {
    n: '04',
    title: 'Seller ships, buyer tracks',
    body: 'The seller adds tracking. The buyer watches the order move, in the open.',
  },
  {
    n: '05',
    title: 'Confirm — or raise it',
    body: 'Buyer confirms delivery and funds release. If something’s wrong, either side can open a dispute instead.',
  },
];

export default function LandingPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16 sm:py-24 pt-20">
      <section className="grid sm:grid-cols-[1fr_auto] gap-12 items-center mb-24">
        <Card className="elevated p-10 sm:p-14">
          <CardHeader className="mb-8">
            <p className="font-mono text-xs tracking-[0.2em] text-brass uppercase mb-3">
              Escrow for deals made anywhere
            </p>
            <CardTitle className="text-4xl sm:text-5xl leading-[1.1] mb-5">
              Pay securely, <em className="italic">wherever</em> you do business.
            </CardTitle>
            <CardDescription className="text-lg leading-relaxed max-w-md mb-8">
              Strike the deal on {MEETING_PLACES.slice(0, 3).join(
                ', '
              )}, or anywhere else. PactPay holds the money until the buyer
              actually has the goods.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/create"
                className="flex items-center justify-center gap-2 bg-ink text-vault px-8 py-4 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98]"
              >
                Create a payment request
              </Link>
            </div>
          </CardContent>
        </Card>
        <div className="hidden sm:block shrink-0">
          <Seal label="Funds Secured" tone="seal" size={160} className="mx-auto" />
        </div>
      </section>

      <section className="mb-24 relative">
        <div className="absolute -inset-px bg-rule rounded-xl -z-10 blur-sm" />
        <Card className="outline p-10 sm:p-14">
          <CardHeader className="text-center mb-10">
            <p className="font-mono text-xs tracking-[0.2em] text-ink-light uppercase mb-3">
              Have a payment link?
            </p>
            <CardTitle className="text-2xl sm:text-3xl">Open a secure payment</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <OpenLinkForm />
          </CardContent>
        </Card>
      </section>

      <section className="mb-24">
        <div className="flex items-baseline justify-between mb-10">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-ink-light uppercase mb-3">
              How a deal moves through PactPay
            </p>
            
          </div>
        </div>
        <ol className="space-y-0">
          {STEPS.map((step) => (
            <li
              key={step.n}
              className="grid grid-cols-[2.75rem_1fr] gap-6 py-6 ledger-rule first:border-t-0"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-brass bg-brass/5 text-brass-dark font-mono text-sm">
                {step.n}
              </div>
              <div>
                <h3 className="font-display text-lg mb-1 text-ink">{step.title}</h3>
                <p className="text-ink-light leading-relaxed">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="relative pb-8">
        <div className="absolute -inset-px bg-rule rounded-2xl -z-10 blur-sm" />
        <Card className="outline p-10 sm:p-12 text-center">
          <p className="font-mono text-xs tracking-[0.2em] text-ink-light uppercase mb-4">
            Works wherever you already sell
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {MEETING_PLACES.map((place) => (
              <span
                key={place}
                className="text-sm border border-rule rounded-lg px-4 py-2 text-ink-light bg-vault hover:bg-paper/dim transition-colors"
              >
                {place}
              </span>
            ))}
          </div>
        </Card>
      </section>
    </main>
  );
}
