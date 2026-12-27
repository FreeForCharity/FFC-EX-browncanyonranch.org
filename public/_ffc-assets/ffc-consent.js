/*
 * The cookie notice and visitor statistics for every page of this site.
 *
 * Google tags follow Google Consent Mode. In the EEA, the UK and Switzerland
 * they set no cookies until the visitor accepts. Elsewhere they start on the
 * first page and stop when the visitor declines. Advertising storage is always
 * off. Declining deletes the cookies Google Analytics set on this site.
 */
;(function () {
  // Google Tag Manager container. It carries the Google Analytics tag.
  var GTM = 'GTM-WS5PW4BP'
  var OPT_IN =
    'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'

  var w = window
  var d = document
  var layer = (w.dataLayer = w.dataLayer || [])
  w.gtag =
    w.gtag ||
    function () {
      layer.push(arguments)
    }

  function consent(kind, analytics, extra) {
    var state = {
      analytics_storage: analytics ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    }
    for (var k in extra) state[k] = extra[k]
    w.gtag('consent', kind, state)
  }

  function saved() {
    var m = /(?:^|;\s*)cookie-consent=([^;]*)/.exec(d.cookie)
    if (!m) return null
    try {
      return JSON.parse(decodeURIComponent(m[1]))
    } catch (e) {
      return null
    }
  }

  function forgetAnalytics() {
    var host = location.hostname.replace(/^www\./, '')
    d.cookie.split(/;\s*/).forEach(function (pair) {
      var name = pair.split('=')[0]
      if (!/^_ga(_|$)|^_gid$/.test(name)) return
      ;['', '; domain=' + location.hostname, '; domain=.' + host].forEach(function (domain) {
        d.cookie = name + '=; path=/; max-age=0' + domain
      })
    })
  }

  function apply(analytics) {
    consent('update', analytics)
    if (!analytics) forgetAnalytics()
  }

  // The regional defaults come first, then the visitor's saved choice, then Google's tag.
  consent('default', false, { wait_for_update: 500, region: OPT_IN.split(' ') })
  consent('default', true, { wait_for_update: 500 })
  var choice = saved()
  if (choice) apply(!!choice.analytics)
  layer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' })
  var tag = d.createElement('script')
  tag.async = true
  tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM
  d.head.appendChild(tag)

  function setUpNotice() {
    var notice = d.getElementById('ffc-cookie-notice')
    if (!notice) return
    var footer = d.getElementById('ffc-standard-footer')
    function show(on) {
      notice.hidden = !on
      if (footer) footer.style.paddingBottom = on ? notice.offsetHeight + 28 + 'px' : '14px'
    }
    notice.addEventListener('click', function (e) {
      var what = e.target.getAttribute && e.target.getAttribute('data-ffc-consent')
      if (!what) return
      var yes = what === 'accept'
      var p = { necessary: true, functional: yes, analytics: yes, marketing: false }
      d.cookie =
        'cookie-consent=' +
        encodeURIComponent(JSON.stringify(p)) +
        '; path=/; max-age=31536000; SameSite=Lax' +
        (location.protocol === 'https:' ? '; Secure' : '')
      show(false)
      apply(yes)
    })
    var link = d.getElementById('ffc-cookie-settings')
    if (link)
      link.addEventListener('click', function (e) {
        e.preventDefault()
        show(true)
      })
    if (!saved()) show(true)
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', setUpNotice)
  else setUpNotice()
})()
