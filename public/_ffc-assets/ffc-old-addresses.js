/* WordPress forwarded near-miss and old addresses; GitHub Pages shows the
   not-found page. That page loads this script, which sends the visitor on. */
;(function () {
  var base = document.currentScript.src.split('_ffc-assets/')[0]
  var here = window.location.href.split(/[?#]/)[0]
  if (here.indexOf(base) !== 0) return
  var PAGES = ['join', 'visitors', 'news', 'programs', 'gallery', 'contact', 'donate']
  var EXTRA = ['privacy-policy', 'terms-of-service', 'membership-application']
  var OLD = {
    home: '',
    index: '',
    feed: 'feed.xml',
    'beta/visitors': 'visitors/',
    'wp-content/uploads/2023/04/fbcr-membership-brochure-feb-2023v1.pdf': 'membership-application/',
  }
  var path = here
    .slice(base.length)
    .toLowerCase()
    .replace(/index\.(html?|php)$/, '')
    .replace(/^\/+|\/+$/g, '')
  // An empty path is the home page, unless the address named index.php.
  if (!path && (here === base || /index\.html$/i.test(here))) return
  var to = path ? OLD[path] : ''
  if (to === undefined) {
    var last = path.split('/').pop()
    var hit = PAGES.concat(EXTRA).filter(function (page) {
      return page === last || (last.length > 2 && page.indexOf(last) === 0)
    })[0]
    if (hit) to = hit + '/'
  }
  if (to !== undefined && base + to !== here && base + to !== here + '/') {
    window.location.replace(base + to + window.location.hash)
  }
})()
