// The contact form in the header's envelope. It sends to the form relay
// (TheBerlinMan/tnma-form-relay, form "tnma-software-contact" in its
// src/config/forms.ts) behind Cloudflare's Turnstile check, the same way as
// the contact form on tnma.me.
//
// The relay answers "ok" even when it drops a message that has no Turnstile
// pass, so Send stays off until there is one.
(function () {
  const RELAY_URL = "https://form-relay-eta.vercel.app/f/tnma-software-contact";
  const TURNSTILE_SITE_KEY = "0x4AAAAAADi0RqimZ7HsP72J";
  const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

  const dialog = document.getElementById("contact");
  const form = document.getElementById("contact-form");
  const check = document.getElementById("contact-check");
  const send = document.getElementById("contact-send");
  const status = document.getElementById("contact-status");

  let token = null;
  let sending = false;
  let sent = false;
  let widget; // Turnstile's id for the check on the page
  let widgetTheme;

  function refresh() {
    send.disabled = sending || !token;
    send.textContent = sending ? "Sending…" : token ? "Send" : "Verifying…";
  }

  function setToken(next) {
    token = next;
    refresh();
  }

  function checkFailed() {
    setToken(null);
    status.textContent = "The spam check didn't load. Please reload the page and try again.";
  }

  function renderCheck() {
    const theme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    if (widget !== undefined && widgetTheme === theme) return;
    if (widget !== undefined) {
      window.turnstile.remove(widget);
      setToken(null);
    }
    widgetTheme = theme;
    widget = window.turnstile.render(check, {
      sitekey: TURNSTILE_SITE_KEY,
      theme,
      size: "flexible",
      appearance: "interaction-only", // only shows if it needs a click
      callback: (pass) => {
        if (!sent) status.textContent = "";
        setToken(pass);
      },
      "expired-callback": () => setToken(null), // it then gets a new pass itself
      "error-callback": checkFailed,
    });
  }

  function loadCheck() {
    if (window.turnstile) return renderCheck();
    if (document.querySelector(`script[src="${TURNSTILE_SRC}"]`)) return;
    const script = document.createElement("script");
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.addEventListener("load", renderCheck);
    script.addEventListener("error", () => {
      script.remove(); // so opening the form again retries
      checkFailed();
    });
    document.head.appendChild(script);
  }

  // The check has no height until it needs a click; only then is it spaced.
  new ResizeObserver(() => check.classList.toggle("is-shown", check.offsetHeight > 0)).observe(check);

  document.getElementById("contact-open").addEventListener("click", () => {
    dialog.showModal();
    dialog.focus(); // not the first field: that pops up the keyboard on phones
    loadCheck();
  });

  document.getElementById("contact-close").addEventListener("click", () => dialog.close());

  // A press that starts and ends outside the box closes it. What's typed stays.
  let pressedOutside = false;
  const isOutside = (event) => {
    const box = dialog.getBoundingClientRect();
    return (
      event.target === dialog &&
      (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)
    );
  };
  dialog.addEventListener("pointerdown", (event) => {
    pressedOutside = isOutside(event);
  });
  dialog.addEventListener("click", (event) => {
    if (pressedOutside && isOutside(event)) dialog.close();
  });

  // After a sent message, the next opening starts with an empty form.
  dialog.addEventListener("close", () => {
    if (!sent) return;
    sent = false;
    form.reset();
    form.hidden = false;
    status.textContent = "";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !token) return;
    const body = new FormData(form);
    body.set("cf-turnstile-response", token);
    sending = true;
    status.textContent = "";
    refresh();
    let ok = false;
    try {
      const response = await fetch(RELAY_URL, {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
      });
      const result = await response.json();
      ok = response.ok && result.ok === true;
    } catch {
      ok = false;
    }
    sending = false;
    // A pass is good for one send.
    setToken(null);
    window.turnstile.reset(widget);
    if (ok) {
      sent = true;
      form.hidden = true;
      status.textContent = "Thank you! Your message has been sent.";
    } else {
      status.textContent = "Something went wrong. Please try again.";
    }
  });
})();
