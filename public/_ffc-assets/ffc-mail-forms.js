/* The WordPress server that received these forms is gone. Sending opens the
   visitor's own email app with the answers filled in, addressed to the charity,
   and a panel under the form says what is left to do. */
;(function () {
  // The WordPress Join form wrote to the secretary, the Contact form to info@.
  var JOIN_TO = 'secretary@browncanyonranch.org'
  var CONTACT_TO = 'info@browncanyonranch.org'
  var ACCENT = '#c9511b'
  // Same PayPal payment as the WordPress Join form: account, item name, donation type.
  var PAYPAL_ACCOUNT = 'membership@browncanyonranch.org'

  function visible(el) {
    return !!(el.offsetWidth || el.offsetHeight)
  }
  function byId(id) {
    var el = document.getElementById(id)
    return el ? el.value.trim() : ''
  }
  function make(tag, text, css) {
    var el = document.createElement(tag)
    if (text) el.textContent = text
    if (css) el.style.cssText = css
    return el
  }
  function closePanel(form) {
    var old = form.parentNode.querySelector('.ffc-mail-note')
    if (old) old.remove()
  }
  function panel(form) {
    closePanel(form)
    var box = make(
      'div',
      '',
      'clear:both;margin:20px 0 0;line-height:1.6;outline:none;padding:18px 20px;background:#f4f4f4;border-left:4px solid ' +
        ACCENT
    )
    box.className = 'ffc-mail-note'
    box.setAttribute('role', 'status')
    box.tabIndex = -1
    form.parentNode.insertBefore(box, form.nextSibling)
    return box
  }
  function button(text, href) {
    var css =
      'display:inline-block;margin:10px 10px 0 0;padding:8px 16px;border:1px solid ' +
      ACCENT +
      ';background:#fff;color:#a63f12;font:inherit;font-weight:600;cursor:pointer;text-decoration:none'
    var el = make(href ? 'a' : 'button', text, css)
    if (href) el.href = href
    else el.type = 'button'
    return el
  }
  function copyText(text, done) {
    function fallback() {
      var area = make('textarea', '', 'position:fixed;top:0;opacity:0')
      area.value = text
      document.body.appendChild(area)
      area.select()
      var ok = document.execCommand('copy')
      area.remove()
      done(ok)
    }
    if (!navigator.clipboard) return fallback()
    navigator.clipboard.writeText(text).then(function () {
      done(true)
    }, fallback)
  }
  function heading(text) {
    return make('p', text, 'margin:0 0 6px;padding:0;font-weight:700;font-size:1.15em')
  }
  function sendStep(message, thing) {
    var step = make('div')
    step.appendChild(make('strong', 'Send your ' + thing + '. '))
    step.appendChild(
      document.createTextNode(
        'Your email app should open with it filled in. Press send there. If nothing opens, copy it and email it to ' +
          message.to +
          '.'
      )
    )
    var row = make('div')
    var open = button('Open my email app')
    open.addEventListener('click', function () {
      window.location.href = message.href
    })
    var copy = button('Copy the ' + thing)
    copy.addEventListener('click', function () {
      copyText('To: ' + message.to + '\nSubject: ' + message.subject + '\n\n' + message.lines.join('\n'), function (ok) {
        copy.textContent = ok ? 'Copied' : 'Copying did not work'
      })
    })
    row.appendChild(open)
    row.appendChild(copy)
    step.appendChild(row)
    return step
  }
  function payPalUrl(message) {
    var query = {
      cmd: '_donations',
      business: PAYPAL_ACCOUNT,
      item_name: 'Brown Canyon Membership',
      amount: message.total.replace(/[^0-9.]/g, ''),
      currency_code: 'USD',
      no_shipping: '1',
      return: 'https://browncanyonranch.org/',
      cancel_return: 'https://browncanyonranch.org/',
    }
    return (
      'https://www.paypal.com/cgi-bin/webscr?' +
      Object.keys(query)
        .map(function (key) {
          return key + '=' + encodeURIComponent(query[key])
        })
        .join('&')
    )
  }
  function payStep(message) {
    var step = make('div')
    step.appendChild(make('strong', 'Pay ' + message.total + '. '))
    step.appendChild(
      document.createTextNode(
        "PayPal's own page should be open in a new tab. You can pay there with PayPal or a card. If it isn't open, use this button."
      )
    )
    var row = make('div')
    var pay = button('Pay ' + message.total + ' on PayPal', payPalUrl(message))
    pay.target = '_blank'
    pay.rel = 'noopener'
    pay.style.background = '#a63f12'
    pay.style.color = '#fff'
    row.appendChild(pay)
    step.appendChild(row)
    return step
  }
  function showNext(form, message, isJoin) {
    var box = panel(form)
    if (!isJoin) {
      box.appendChild(heading('One step left'))
      box.appendChild(sendStep(message, 'message'))
    } else {
      var free = !/[1-9]/.test(message.total)
      box.appendChild(heading(free ? 'One step left' : 'Two steps left'))
      var list = make('ol', '', 'margin:0;padding:0 0 0 1.3em;list-style:decimal')
      var steps = [sendStep(message, 'application')]
      if (!free) steps.push(payStep(message))
      steps.forEach(function (step, i) {
        var li = make('li', '', i ? 'margin-top:16px' : '')
        li.appendChild(step)
        list.appendChild(li)
      })
      box.appendChild(list)
      if (free) {
        box.appendChild(
          make('p', 'Student membership is free, so there is nothing to pay.', 'margin:12px 0 0;padding:0')
        )
      }
    }
    box.focus({ preventScroll: true })
    box.scrollIntoView({ block: 'center' })
  }
  // [field, message] for everything that needs fixing, in page order.
  function problems(form, isJoin) {
    var found = []
    var email = isJoin ? 'field_vwfe6' : 'et_pb_contact_email_0'
    form.querySelectorAll('input,select,textarea').forEach(function (f) {
      if (!visible(f)) return
      var value = f.value.trim()
      var required =
        f.getAttribute('aria-required') === 'true' || f.getAttribute('data-required_mark') === 'required'
      if (required && !value) {
        found.push([f, f.getAttribute('data-reqmsg') || f.placeholder + ' cannot be blank.'])
      } else if (f.id === email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        found.push([f, 'Please check the email address.'])
      } else if (f.id === 'field_conf_vwfe6' && value !== byId(email)) {
        found.push([f, 'The two email addresses do not match.'])
      } else if (f.id === 'field_kze2u' && !/^(\$?\s*(\d[\d,]*(\.\d{0,2})?|\.\d{1,2}))?$/.test(value)) {
        found.push([f, 'Please enter the donation as an amount, like 25.'])
      } else if (
        f.id === 'field_dytvs' &&
        (!/^[\d\s().+\-]+(\s*(x|ext\.?)\s*\d+)?$/i.test(value) || value.replace(/\D/g, '').length < 7)
      ) {
        found.push([f, 'Please check the phone number.'])
      }
    })
    return found
  }
  function clearError(field) {
    var note = document.getElementById(field.id + '_ffc_error')
    if (note) note.remove()
    field.removeAttribute('aria-describedby')
    field.setAttribute('aria-invalid', 'false')
    field.style.removeProperty('box-shadow')
  }
  function showErrors(found) {
    found.forEach(function (problem) {
      var field = problem[0]
      var note = make('span', problem[1], 'display:block;margin:6px 0 0;color:#b3261e;font-weight:600;line-height:1.4')
      note.id = field.id + '_ffc_error'
      note.className = 'ffc-field-error'
      field.insertAdjacentElement('afterend', note)
      field.setAttribute('aria-describedby', note.id)
      field.setAttribute('aria-invalid', 'true')
      field.style.boxShadow = '0 0 0 2px #b3261e'
    })
    var first = found[0][0]
    first.focus({ preventScroll: true })
    first.scrollIntoView({ block: 'center' })
  }
  function joinMessage() {
    var totalEl = document.querySelector('.frm_total_formatted')
    var total = totalEl ? totalEl.textContent.trim() : ''
    var place = [byId('field_hcx5e_city'), byId('field_hcx5e_state'), byId('field_hcx5e_zip')]
    var name = byId('field_bqxm2') + ' ' + byId('field_olbwm')
    return {
      to: JOIN_TO,
      total: total,
      subject: 'Membership application: ' + name,
      lines: [
        'Membership level: ' + byId('field_2p8so'),
        'Additional donation: ' + (byId('field_kze2u') || 'none'),
        'Total: ' + total,
        'Payment: ' + (/[1-9]/.test(total) ? 'by PayPal or check' : 'none needed'),
        '',
        'Name: ' + name,
        'Address: ' + [byId('field_hcx5e_line1'), byId('field_hcx5e_line2')].filter(Boolean).join(', '),
        'City, state, zip: ' + place.filter(Boolean).join(', '),
        'Email: ' + byId('field_vwfe6'),
        'Phone: ' + byId('field_dytvs'),
      ],
    }
  }
  function contactMessage() {
    return {
      to: CONTACT_TO,
      subject: 'Website message from ' + byId('et_pb_contact_name_0'),
      lines: [
        byId('et_pb_contact_message_0'),
        '',
        'Name: ' + byId('et_pb_contact_name_0'),
        'Email: ' + byId('et_pb_contact_email_0'),
      ],
    }
  }

  function isOurs(form) {
    return !!form && (form.id === 'form_join' || form.classList.contains('et_pb_contact_form'))
  }

  // The WordPress pattern turns down common ways to write a US number.
  var phone = document.getElementById('field_dytvs')
  if (phone) phone.removeAttribute('pattern')

  // A changed answer makes the finished message, and any PayPal amount, out of date.
  ;['input', 'change'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (!isOurs(e.target.form)) return
      closePanel(e.target.form)
      clearError(e.target)
      var again = e.target.id === 'field_vwfe6' && document.getElementById('field_conf_vwfe6')
      if (again) clearError(again)
    })
  })

  // Capture on window, so the old plugin scripts never see the submit.
  window.addEventListener(
    'submit',
    function (e) {
      var form = e.target
      var isJoin = form.id === 'form_join'
      if (!isOurs(form)) return
      e.preventDefault()
      e.stopImmediatePropagation()
      closePanel(form)
      form.querySelectorAll('input,select,textarea').forEach(clearError)
      var found = problems(form, isJoin)
      if (found.length) return showErrors(found)
      var message = isJoin ? joinMessage() : contactMessage()
      message.href =
        'mailto:' +
        message.to +
        '?subject=' +
        encodeURIComponent(message.subject) +
        '&body=' +
        encodeURIComponent(message.lines.join('\r\n'))
      window.location.href = message.href
      // Like the WordPress form, Join goes on to PayPal. A new tab keeps the
      // application on this page in case the email app did not open.
      if (isJoin && /[1-9]/.test(message.total)) {
        var tab = window.open(payPalUrl(message), '_blank')
        if (tab) tab.opener = null
      }
      showNext(form, message, isJoin)
    },
    true
  )
})()
