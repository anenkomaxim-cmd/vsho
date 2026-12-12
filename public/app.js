(function () {
  var cfg = window.VSHO_CONFIG || {};
  var form = document.getElementById('regForm');
  var region = document.getElementById('region');
  var countryField = document.getElementById('countryField');
  var errBox = document.getElementById('formError');
  var btn = document.getElementById('submitBtn');

  // Calendar link reuse
  var gcal = document.getElementById('gcal');
  document.getElementById('gcal2').href = gcal.href;

  // Deadline
  var deadline = new Date(cfg.DEADLINE || '2026-12-21T18:00:00+02:00');
  if (Date.now() > deadline.getTime()) {
    form.hidden = true;
    document.getElementById('closedBox').hidden = false;
    document.getElementById('deadlineNote').innerHTML = 'Реєстрацію завершено. Трансляція — на YouTube.';
    document.querySelectorAll('a[href="#register"]').forEach(function (a) { a.textContent = 'Про вебінар'; a.href = '#program'; });
  }

  // Country field toggle
  region.addEventListener('change', function () {
    var abroad = region.value === 'Зараз перебуваю за кордоном';
    countryField.hidden = !abroad;
    countryField.querySelector('input').required = abroad;
  });

  // "Other" inputs: typing checks the box
  document.querySelectorAll('.other-input').forEach(function (inp) {
    var box = inp.parentNode.querySelector('input[type=checkbox]');
    inp.addEventListener('input', function () { box.checked = inp.value.trim() !== ''; });
  });

  function groupValue(name) {
    var vals = [];
    form.querySelectorAll('input[name="' + name + '"]:checked').forEach(function (el) {
      if (el.value === '__other') {
        var t = form.elements[el.dataset.other].value.trim();
        if (t) vals.push('Інше: ' + t);
      } else vals.push(el.value);
    });
    return vals.join('; ');
  }

  function clearErrors() {
    form.querySelectorAll('.is-invalid').forEach(function (el) { el.classList.remove('is-invalid'); });
    errBox.hidden = true;
  }

  function validate() {
    var bad = [];
    ['name', 'email', 'phone', 'region', 'country'].forEach(function (n) {
      var el = form.elements[n];
      if (el && !el.checkValidity()) { (el.closest('.field') || el).classList.add('is-invalid'); bad.push(el); }
    });
    form.querySelectorAll('fieldset[data-required]').forEach(function (fs) {
      var n = fs.dataset.required;
      if (!groupValue(n)) { fs.classList.add('is-invalid'); bad.push(fs); }
    });
    return bad;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearErrors();
    if (form.elements.website.value) return; // honeypot
    var bad = validate();
    if (bad.length) {
      errBox.textContent = 'Будь ласка, заповніть усі обовʼязкові поля, позначені червоним.';
      errBox.hidden = false;
      bad[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (form.elements.consent.value !== 'підтверджую') {
      form.querySelector('fieldset[data-required="consent"]').classList.add('is-invalid');
      errBox.textContent = 'Для реєстрації потрібна згода на обробку персональних даних.';
      errBox.hidden = false;
      return;
    }
    if (!cfg.ENDPOINT) {
      errBox.textContent = 'Форма ще не підключена до таблиці. Спробуйте пізніше.';
      errBox.hidden = false;
      return;
    }

    var data = new URLSearchParams();
    data.append('name', form.elements.name.value.trim());
    data.append('email', form.elements.email.value.trim());
    data.append('phone', form.elements.phone.value.trim());
    data.append('gender', groupValue('gender'));
    data.append('region', region.value);
    data.append('country', form.elements.country.value.trim());
    data.append('age', groupValue('age'));
    data.append('usage', groupValue('usage'));
    data.append('duration', groupValue('duration'));
    data.append('topics', groupValue('topics'));
    data.append('improve', groupValue('improve'));
    data.append('questions', form.elements.questions.value.trim());
    data.append('suggestions', form.elements.suggestions.value.trim());
    data.append('consent', groupValue('consent'));
    data.append('page', location.href);

    btn.disabled = true;
    btn.textContent = 'Надсилаємо…';

    fetch(cfg.ENDPOINT, { method: 'POST', body: data })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !res.ok) throw new Error((res && res.error) || 'error');
        done();
      })
      .catch(function (err) {
        if (err && err.message === 'closed') {
          errBox.textContent = 'На жаль, реєстрацію вже завершено.';
        } else {
          errBox.textContent = 'Не вдалося надіслати форму. Перевірте зʼєднання та спробуйте ще раз.';
        }
        errBox.hidden = false;
        btn.disabled = false;
        btn.textContent = 'Зареєструватися';
      });
  });

  function trackLead(email, phone) {
    var eventId = 'lead-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
    try { if (window.fbq) fbq('track', 'Lead', { content_name: 'VSHO webinar 22.12' }, { eventID: eventId }); } catch (e) {}
    try {
      fetch('/api/lead', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_id: eventId, email: email, phone: phone, url: location.href })
      }).catch(function () {});
    } catch (e) {}
  }

  function done() {
    trackLead(form.elements.email.value.trim(), form.elements.phone.value.trim());
    form.hidden = true;
    var s = document.getElementById('successBox');
    s.hidden = false;
    s.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  form.addEventListener('input', function (e) {
    var w = e.target.closest('.is-invalid');
    if (w) w.classList.remove('is-invalid');
  });
  form.addEventListener('change', function (e) {
    var w = e.target.closest('.is-invalid');
    if (w) w.classList.remove('is-invalid');
  });
})();
