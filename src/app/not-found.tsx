import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
}

// Styled by the captured site's own CSS once ffc-wrap-policy-pages.mjs has put
// it inside the site's header and footer.
export default function NotFound() {
  return (
    <div>
      <h1>No Results Found</h1>
      <p>
        The page you requested could not be found. Use the navigation above to find it, or go back
        to the <Link href="/">home page</Link>.
      </p>
    </div>
  )
}
