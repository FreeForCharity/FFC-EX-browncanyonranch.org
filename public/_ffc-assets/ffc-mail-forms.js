/* The WordPress server that received these forms is gone. Sending opens the
   visitor's own email app with the answers filled in, addressed to the charity. */
;(function () {
  var TO = 'info@browncanyonranch.org'

  function visible(el) {
    return !!(el.offsetWidth || el.offsetHeight)
  }
  function byId(id) {
    var el = document.getElementById(id)
    return el ? el.value.trim() : ''
  }
  function note(form, text, isError) {
    var box = form.querySelector('.ffc-mail-note')
    if (!box) {
      box = document.createElement('p')
      box.className = 'ffc-mail-note'
      box.setAttribute('role', 'status')
      box.style.cssText = 'clear:both;padding:14px 0 0;font-weight:600'
      // Divi pulls the contact form 3% left of its fields.
      if (form.id !== 'form_join') box.style.paddingLeft = '3%'
      form.appendChild(box)
    }
    box.style.color = isError ? '#b3261e' : ''
    box.textContent = text
  }
  function firstProblem(form, isJoin) {
    var fields = form.querySelectorAll('[aria-required="true"],[data-required_mark="required"]')
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i]
      if (!visible(f)) continue
      if (!f.value.trim()) return [f, 'Please fill in every required field.']
    }
    var email = isJoin ? 'field_vwfe6' : 'et_pb_contact_email_0'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(byId(email))) {
      return [document.getElementById(email), 'Please check the email address.']
    }
    var again = document.getElementById('field_conf_vwfe6')
    if (isJoin && again && again.value.trim() !== byId(email)) {
      return [again, 'The two email addresses do not match.']
    }
    return null
  }
  function joinMessage() {
    var total = document.querySelector('.frm_total_formatted')
    var place = [byId('field_hcx5e_city'), byId('field_hcx5e_state'), byId('field_hcx5e_zip')]
    var name = byId('field_bqxm2') + ' ' + byId('field_olbwm')
    return {
      subject: 'Membership application: ' + name,
      lines: [
        'Membership level: ' + byId('field_2p8so'),
        'Additional donation: ' + (byId('field_kze2u') || 'none'),
        'Total: ' + (total ? total.textContent.trim() : ''),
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
      subject: 'Website message from ' + byId('et_pb_contact_name_0'),
      lines: [
        byId('et_pb_contact_message_0'),
        '',
        'Name: ' + byId('et_pb_contact_name_0'),
        'Email: ' + byId('et_pb_contact_email_0'),
      ],
    }
  }

  // Capture on window, so the old plugin scripts never see the submit.
  window.addEventListener(
    'submit',
    function (e) {
      var form = e.target
      var isJoin = form.id === 'form_join'
      if (!isJoin && !form.classList.contains('et_pb_contact_form')) return
      e.preventDefault()
      e.stopImmediatePropagation()
      var problem = firstProblem(form, isJoin)
      if (problem) {
        note(form, problem[1], true)
        problem[0].focus()
        return
      }
      var m = isJoin ? joinMessage() : contactMessage()
      window.location.href =
        'mailto:' +
        TO +
        '?subject=' +
        encodeURIComponent(m.subject) +
        '&body=' +
        encodeURIComponent(m.lines.join('\r\n'))
      note(
        form,
        'Your email app should open with this message ready. Press send there to finish. ' +
          'If nothing opens, please write to ' + TO + '.'
      )
    },
    true
  )
})()
