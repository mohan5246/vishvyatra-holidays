/* Sends website enquiries by email through FormSubmit (formsubmit.co, free,
 * no account): the form data is posted to FormSubmit, which emails it to the
 * address below. The same service the Nithiyaa Technologies website uses. */
(function () {
	window.VYMail = {
		endpoint: 'https://formsubmit.co/ajax/ceo@vishvyatraholidays.com',
		whatsapp: '919840090644',
		phone: '+91 98400 90644',
		send: function (fields, subject, replyTo) {
			var body = {};
			Object.keys(fields).forEach(function (k) { body[k] = fields[k]; });
			body._subject = subject;
			body._template = 'table';
			body._captcha = 'false';
			if (replyTo) body._replyto = replyTo;
			return fetch(this.endpoint, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify(body)
			}).then(function (res) {
				return res.json().catch(function () { return {}; }).then(function (json) {
					if (!res.ok || String(json.success) !== 'true') throw new Error(json.message || String(res.status));
					return json;
				});
			});
		},
		waLink: function (lines) {
			return 'https://wa.me/' + this.whatsapp + '?text=' + encodeURIComponent(lines.join('\n'));
		}
	};

	// The site's original contact forms (Contact Form 7 markup, no server now).
	var LABELS = { 'text-634': 'Name', 'email-112': 'Email', 'tel-591': 'Phone', 'textarea-319': 'Message' };
	document.addEventListener('submit', function (e) {
		var form = e.target.closest && e.target.closest('.wpcf7-form');
		if (!form) return;
		e.preventDefault();
		e.stopImmediatePropagation();
		var fields = {}, email = '', name = '', missing = false;
		Array.prototype.forEach.call(form.elements, function (el) {
			if (!el.name || el.name.charAt(0) === '_' || el.type === 'submit' || el.type === 'hidden') return;
			var v = (el.value || '').trim();
			if (el.hasAttribute('aria-required') && el.getAttribute('aria-required') === 'true' && !v) missing = true;
			if (!v) return;
			var label = LABELS[el.name] || el.name;
			fields[label] = v;
			if (el.type === 'email') email = v;
			if (label === 'Name') name = v;
		});
		var out = form.querySelector('.wpcf7-response-output');
		function say(msg) { if (out) { out.textContent = msg; out.style.display = 'block'; out.setAttribute('aria-hidden', 'false'); } else { alert(msg); } }
		if (missing || !Object.keys(fields).length) { say('Please fill in the required fields.'); return; }
		fields.Page = window.location.href.split('#')[0];
		var btn = form.querySelector('[type="submit"]');
		if (btn) btn.disabled = true;
		say('Sending…');
		VYMail.send(fields, 'Website enquiry' + (name ? ' from ' + name : ''), email).then(function () {
			say('Thank you. Your enquiry has been sent. We will contact you soon.');
			form.reset();
		}).catch(function () {
			say('Sorry, the enquiry could not be sent just now. Please call or WhatsApp us on ' + VYMail.phone + '.');
		}).then(function () { if (btn) btn.disabled = false; });
	}, true);
})();
