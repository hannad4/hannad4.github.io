import React, { useRef } from "react";
import emailjs from "@emailjs/browser";
import {
  SiLinkedin,
  SiHandshake,
  SiTelegram,
  SiWhatsapp,
} from "react-icons/si";

const inputClasses =
  "block w-full rounded-md border border-gray-600 bg-gray-900/50 px-3 py-2 text-sm text-gray-100 shadow-sm placeholder-gray-500 focus:border-fuchsia-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/30";

export default function ContactNew() {
  function showErrorPopup() {
    // Create the popup element
    const popup = document.createElement("div");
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

  const form = useRef();

  const sendEmail = (e) => {
    e.preventDefault();

    emailjs
      .sendForm(
        "service_x9q5tk9",
        "template_75gr00i",
        form.current,
        "d0XKTBBeNcqMotKau"
      )
      .then(
        (result) => {
          console.log(result.text);
          e.target.reset();
          showGoodConfirmationPopup();
        },
        (error) => {
          console.log(error.text);
          showErrorPopup();
        }
      );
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
              <form ref={form} onSubmit={sendEmail} className="space-y-5">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-gray-300">
                    Your Name
                  </span>
                  <input
                    name="contacter_name"
                    type="text"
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
                    className={inputClasses}
                    rows={4}
                    placeholder="Drop your thoughts here..."
                    required
                  ></textarea>
                </label>
                <div className="pt-1">
                  <button
                    type="submit"
                    value="Send"
                    className="inline-flex h-11 items-center justify-center rounded-lg bg-fuchsia-500 px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-fuchsia-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-300"
                  >
                    Send
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
