import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  SiLinkedin,
  SiHandshake,
  SiTelegram,
  SiWhatsapp,
} from "react-icons/si";

const CONTACT_ENDPOINT = process.env.REACT_APP_CONTACT_ENDPOINT || "";
const TURNSTILE_SITE_KEY = process.env.REACT_APP_TURNSTILE_SITE_KEY || "";
const FORM_CONFIGURED = Boolean(CONTACT_ENDPOINT && TURNSTILE_SITE_KEY);
const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let turnstileScriptPromise = null;

function loadTurnstileScript() {
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }
  if (!turnstileScriptPromise) {
    turnstileScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const onLoad = () => {
        if (window.turnstile) {
          resolve(window.turnstile);
        } else {
          script.remove();
          turnstileScriptPromise = null;
          reject(new Error("Turnstile failed to initialise"));
        }
      };
      const onError = () => {
        script.remove();
        turnstileScriptPromise = null;
        reject(new Error("Turnstile failed to load"));
      };
      script.src = TURNSTILE_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", onError, { once: true });
      document.head.appendChild(script);
    });
  }
  return turnstileScriptPromise;
}

const inputClasses =
  "block w-full rounded-md border border-gray-600 bg-gray-900/50 px-3 py-2 text-sm text-gray-100 shadow-sm placeholder-gray-500 focus:border-fuchsia-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/30";

export default function ContactNew() {
  const form = useRef(null);
  const turnstileContainer = useRef(null);
  const widgetIdRef = useRef(null);
  const [token, setToken] = useState("");
  const [turnstileError, setTurnstileError] = useState(false);
  const [widgetSize, setWidgetSize] = useState(null);
  const [sending, setSending] = useState(false);

  function showErrorPopup() {
    // Create the popup element
    const popup = document.createElement("div");
    popup.setAttribute("role", "alert");
    popup.classList.add(
      "fixed",
      "top-5",
      "right-5",
      "z-50",
      "p-4",
      "bg-red-200",
      "text-red-900",
      "rounded",
      "shadow-md",
      "animate-slide-in"
    );

    const errorMessage = document.createElement("span");
    errorMessage.innerHTML =
      "<strong>Uh-oh...something went wrong.</strong> Give it another try";
    popup.appendChild(errorMessage);

    // Append the popup to the document body
    document.body.appendChild(popup);

    // Automatically remove the popup after 6 seconds
    setTimeout(() => {
      popup.classList.add("animate-slide-out");
      setTimeout(() => {
        popup.remove();
      }, 500);
    }, 6000);
  }

  function showGoodConfirmationPopup() {
    // Create the popup element
    const popup = document.createElement("div");
    popup.setAttribute("role", "status");
    popup.classList.add(
      "fixed",
      "top-5",
      "right-5",
      "z-50",
      "p-4",
      "bg-green-200",
      "text-green-900",
      "rounded",
      "shadow-md",
      "animate-slide-in"
    );

    const successMessage = document.createElement("span");
    successMessage.innerHTML =
      "<strong>Message successfully sent!</strong> I'll be in touch soon";
    popup.appendChild(successMessage);

    // Append the popup to the document body
    document.body.appendChild(popup);

    setTimeout(() => {
      popup.classList.add("animate-slide-out");
      setTimeout(() => {
        popup.remove();
      }, 500);
    }, 6000);
  }

  // Turnstile's "flexible" widget refuses to shrink below 300px, so switch to
  // the 150px-wide compact widget when the form column is narrower than that.
  useEffect(() => {
    if (!FORM_CONFIGURED) return undefined;
    const el = turnstileContainer.current;
    if (!el) return undefined;

    const updateSize = () => {
      const nextSize = el.clientWidth < 300 ? "compact" : "flexible";
      setWidgetSize((prev) => (prev === nextSize ? prev : nextSize));
    };

    updateSize();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!FORM_CONFIGURED || !widgetSize) return undefined;
    let cancelled = false;
    setToken("");
    setTurnstileError(false);

    loadTurnstileScript()
      .then((turnstile) => {
        if (
          cancelled ||
          !turnstileContainer.current ||
          widgetIdRef.current !== null
        ) {
          return;
        }
        widgetIdRef.current = turnstile.render(turnstileContainer.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: "dark",
          size: widgetSize,
          callback: (nextToken) => {
            setToken(nextToken);
            setTurnstileError(false);
          },
          "expired-callback": () => setToken(""),
          "timeout-callback": () => setToken(""),
          "error-callback": () => {
            setToken("");
            setTurnstileError(true);
          },
        });
      })
      .catch((error) => {
        console.error("Turnstile failed to load:", error);
        if (!cancelled) setTurnstileError(true);
      });

    return () => {
      cancelled = true;
      const widgetId = widgetIdRef.current;
      widgetIdRef.current = null;
      if (widgetId !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetId);
        } catch (error) {
          // Widget was already removed
        }
      }
    };
  }, [widgetSize]);

  const resetTurnstile = useCallback(() => {
    setToken("");
    if (widgetIdRef.current !== null && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch (error) {
        // Widget was already removed
      }
    }
  }, []);

  const sendEmail = async (e) => {
    e.preventDefault();
    if (sending || !FORM_CONFIGURED) return;

    const formEl = form.current;
    if (!formEl) return;
    const data = new FormData(formEl);

    // Honeypot: bots fill the hidden "website" field; silently pretend success.
    if ((data.get("website") || "").toString().trim() !== "") {
      formEl.reset();
      showGoodConfirmationPopup();
      return;
    }

    // Turnstile tokens are single-use; fetch a fresh one after every attempt.
    if (!token) {
      showErrorPopup();
      resetTurnstile();
      return;
    }

    const payload = {
      name: (data.get("contacter_name") || "").toString(),
      email: (data.get("contacter_email") || "").toString(),
      subject: (data.get("contacter_subject") || "").toString(),
      message: (data.get("contacter_message") || "").toString(),
      website: "",
      turnstileToken: token,
    };

    setSending(true);
    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      let result = null;
      try {
        result = await response.json();
      } catch (error) {
        result = null;
      }
      if (!response.ok || !result || result.ok !== true) {
        throw new Error(
          (result && result.error) || `Request failed with ${response.status}`
        );
      }
      formEl.reset();
      showGoodConfirmationPopup();
    } catch (error) {
      console.error("Contact form submission failed:", error);
      showErrorPopup();
    } finally {
      setSending(false);
      resetTurnstile();
    }
  };

  return (
    <section id="contact" className="section-padding">
      <div className="section-shell">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl bg-gray-800 shadow-xl ring-1 ring-white/10">
          <div className="grid grid-cols-1 gap-10 p-6 sm:p-8 md:grid-cols-2 lg:gap-14 lg:p-10">
            <div className="flex flex-col">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Want to find out more?
              </h2>
              <p className="mt-3 text-base leading-relaxed text-gray-400 sm:text-lg">
                Tap the icons below, or better yet, fill in the form
              </p>

              <div className="mt-8 space-y-4">
                <a
                  href="tel:609-495-4291"
                  className="group flex items-center gap-3 text-gray-300 transition-colors hover:text-white"
                >
                  <svg
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                    className="h-6 w-6 shrink-0 text-gray-500 transition-colors group-hover:text-fuchsia-400"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <span className="text-sm font-semibold sm:text-base">
                    609-495-4291
                  </span>
                </a>

                <a
                  href="mailto:hello@dannyhanna.com"
                  className="group flex items-center gap-3 text-gray-300 transition-colors hover:text-white"
                >
                  <svg
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                    className="h-6 w-6 shrink-0 text-gray-500 transition-colors group-hover:text-fuchsia-400"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <span className="text-sm font-semibold sm:text-base">
                    hello@dannyhanna.com
                  </span>
                </a>
              </div>

              <div className="mt-10 flex items-center gap-5">
                <a
                  href="https://www.linkedin.com/in/danielhanna15"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="transition-transform hover:scale-110"
                >
                  <SiLinkedin size={32} color="#0077B5" />
                </a>

                <a
                  href="https://app.joinhandshake.com/stu/users/6257428"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Handshake"
                  className="transition-transform hover:scale-110"
                >
                  <SiHandshake size={32} color="#D0F94A" />
                </a>

                <a
                  href="https://t.me/anyotherdude"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Telegram"
                  className="transition-transform hover:scale-110"
                >
                  <SiTelegram size={32} color="#28A7E8" />
                </a>

                <a
                  href="https://wa.me/qr/QVK7NMYARFRKH1"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  className="transition-transform hover:scale-110"
                >
                  <SiWhatsapp size={32} color="#25D366" />
                </a>
              </div>
            </div>

            <div className="w-full">
              {!FORM_CONFIGURED ? (
                <div className="flex h-full min-h-[18rem] flex-col justify-center rounded-xl border border-dashed border-gray-600 bg-gray-900/40 p-6">
                  <p className="text-base font-semibold text-white">
                    Contact form is being reconfigured
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-gray-400">
                    In the meantime, email me directly at{" "}
                    <a
                      href="mailto:hello@dannyhanna.com"
                      className="font-semibold text-fuchsia-400 underline underline-offset-2 hover:text-fuchsia-300"
                    >
                      hello@dannyhanna.com
                    </a>
                    .
                  </p>
                </div>
              ) : (
                <form ref={form} onSubmit={sendEmail} className="space-y-5">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-gray-300">
                      Your Name
                    </span>
                    <input
                      name="contacter_name"
                      type="text"
                      autoComplete="name"
                      maxLength={100}
                      className={inputClasses}
                      placeholder="Jordan Smith"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-gray-300">
                      Email Address
                    </span>
                    <input
                      name="contacter_email"
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      className={inputClasses}
                      placeholder="jordan.smith@example.com"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-gray-300">
                      Subject
                    </span>
                    <input
                      name="contacter_subject"
                      type="text"
                      maxLength={200}
                      className={inputClasses}
                      placeholder="I want to chat!"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-gray-300">
                      Message
                    </span>
                    <textarea
                      name="contacter_message"
                      maxLength={5000}
                      className={inputClasses}
                      rows={4}
                      placeholder="Drop your thoughts here..."
                      required
                    ></textarea>
                  </label>

                  {/* Honeypot field: hidden from people, tempting to bots */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden opacity-0"
                  >
                    <label>
                      Website
                      <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </label>
                  </div>

                  <div
                    ref={turnstileContainer}
                    className={`flex w-full justify-start ${
                      widgetSize === "compact"
                        ? "min-h-[140px]"
                        : "min-h-[65px]"
                    }`}
                  />

                  {turnstileError && (
                    <p
                      role="alert"
                      className="text-sm leading-relaxed text-amber-300"
                    >
                      Verification couldn't load. Disable any script blocker
                      for this page, or email{" "}
                      <a
                        href="mailto:hello@dannyhanna.com"
                        className="font-semibold underline underline-offset-2 hover:text-amber-200"
                      >
                        hello@dannyhanna.com
                      </a>
                      .
                    </p>
                  )}

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={sending || !token}
                      aria-busy={sending}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-fuchsia-500 px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-fuchsia-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-300 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-fuchsia-500"
                    >
                      {sending ? "Sending…" : "Send"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
