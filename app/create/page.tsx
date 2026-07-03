import Link from 'next/link';
import { CreateForm } from './CreateForm';

export default function CreatePage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-16 sm:py-20">
      <Link href="/" className="text-sm text-ink-light hover:text-ink underline-offset-4 hover:underline">
        ← PactPay
      </Link>
      <h1 className="font-display text-3xl sm:text-4xl mt-6 mb-2">Create a payment request</h1>
      <p className="text-ink-light mb-10 leading-relaxed">
        Describe what you&apos;re selling. We&apos;ll turn it into a secure link you can send the buyer
        anywhere — Instagram, WhatsApp, wherever the deal is happening.
      </p>
      <CreateForm />
    </main>
  );
}
