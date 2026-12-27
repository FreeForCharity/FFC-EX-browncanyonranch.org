import type { Metadata } from 'next'
import { assetPath } from '@/lib/assetPath'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy policy for the Friends of the Brown Canyon Ranch website.',
  alternates: { canonical: '/privacy-policy' },
}

export default function PrivacyPolicy() {
  return (
    <article className="bg-paper">
      <header className="bcr-container pt-16 md:pt-24 pb-10 border-b border-rule">
        <p className="font-(family-name:--font-lato) text-[0.72rem] tracking-[0.22em] uppercase text-stone">
          Policy
        </p>
        <h1 className="mt-3 font-(family-name:--font-cantata-one) text-ink text-[2.2rem] md:text-[2.6rem] leading-[1.1]">
          Privacy Policy
        </h1>
      </header>
      <section className="mx-auto px-4 py-16 bcr-prose max-w-3xl">
        <p>
          The Friends of the Brown Canyon Ranch respects your privacy. This page says what this
          website does with the information you give it. We do not sell, rent, or trade it.
        </p>
        <h2>Joining and writing to us</h2>
        <p>
          The Join form asks for your membership level, name, address, email, and phone. The Contact
          form asks for your name, email, and message. This website does not store what you type. It
          opens your own email app with your answers filled in, and they reach us only when you send
          that email. We use them to handle your membership or answer your question.
        </p>
        <h2>Paying by PayPal</h2>
        <p>
          If you choose to pay for a membership online, you do so on PayPal&apos;s own website.
          PayPal sends us your payment details, such as your name, email, and the amount, but not
          your card or bank number. PayPal&apos;s privacy statement covers what it does with your
          information. You can also pay by check through the mail.
        </p>
        <h2>Cookies</h2>
        <p>
          This website sets one cookie of its own, which remembers your answer to the cookie notice
          for a year. It also uses Google Analytics, loaded through Google Tag Manager, to count
          visits and see which pages people use. Google Analytics sets its own cookies. In the
          European Economic Area, the UK, and Switzerland, it sets them only if you accept.
          Elsewhere, it sets them unless you decline. We use no advertising cookies. You can change
          your answer with the &quot;Cookie settings&quot; link at the bottom of the page.
        </p>
        <h2>Hosting and other websites</h2>
        <p>
          The site is hosted as a charitable contribution by{' '}
          <a
            href="https://freeforcharity.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-adobe-deep underline underline-offset-4 decoration-rule hover:decoration-adobe"
          >
            Free For Charity
          </a>
          . Standard web server logs at the hosting provider may briefly record IP addresses and
          requested URLs for operational and security purposes; these logs are not used to identify
          visitors.
        </p>
        <p>
          We link to other websites, such as Google Maps, Facebook, and the Forest Service. Their
          own privacy policies apply there.
        </p>
        <p>
          Questions about this policy? Please{' '}
          <a
            href={assetPath('/contact/')}
            className="text-adobe-deep underline underline-offset-4 decoration-rule hover:decoration-adobe"
          >
            contact us
          </a>
          .
        </p>
      </section>
    </article>
  )
}
