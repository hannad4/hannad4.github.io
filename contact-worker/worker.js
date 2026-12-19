/**
 * Contact form relay for https://hannad4.github.io
 *
 * Runs on Cloudflare Workers (free plan). Receives the JSON form submission
 * from the portfolio, verifies the Cloudflare Turnstile token server-side,
 * and sends the message through EmailJS using its private key. No EmailJS
 * credentials are ever shipped to the browser.
 *
 * Required Worker secrets (Settings -> Variables and Secrets):
 *   EMAILJS_PRIVATE_KEY   - EmailJS Account -> Security / API Keys private key
 *   TURNSTILE_SECRET_KEY  - Cloudflare Turnstile widget secret key
 *
 * Optional Worker variables (defaults below):
 *   EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, ALLOWED_ORIGINS
 */

const DEFAULTS = {
  serviceId: "service_x9q5tk9",
  templateId: "template_75gr00i",
  publicKey: "d0XKTBBeNcqMotKau",
  allowedOrigins:
    "https://hannad4.github.io,http://localhost:3000,http://127.0.0.1:3000",
};

const LIMITS = {
  name: 100,
  email: 254,
  subject: 200,
  message: 5000,
  body: 20000,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function allowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || DEFAULTS.allowedOrigins)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function baseHeaders(origin, env, extra = {}) {
  const headers = {
    Vary: "Origin",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extra,
  };
  if (origin && allowedOrigins(env).includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
  });
}

function cleanField(value, max) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max + 1);
}

export default {
  async fetch(request, env = {}) {
    const origin = request.headers.get("Origin");
    const originAllowed = Boolean(
      origin && allowedOrigins(env).includes(origin)
    );

    if (request.method === "OPTIONS") {
      const headers = baseHeaders(origin, env);
      if (originAllowed) {
        headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
        headers["Access-Control-Allow-Headers"] = "Content-Type";
        headers["Access-Control-Max-Age"] = "86400";
      }
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "POST") {
      return json(
        { ok: false, error: "method_not_allowed" },
        405,
        baseHeaders(origin, env, { Allow: "POST, OPTIONS" })
      );
    }

    // CORS is a browser guard only; Turnstile below is the real gate for bots.
    if (!originAllowed) {
      return json({ ok: false, error: "forbidden" }, 403, baseHeaders(origin, env));
    }

    const headers = baseHeaders(origin, env);
    const contentType = (
      request.headers.get("Content-Type") || ""
    ).toLowerCase();
    if (!contentType.startsWith("application/json")) {
      return json(
        { ok: false, error: "unsupported_media_type" },
        415,
        headers
      );
    }

    let raw;
    try {
      raw = await request.text();
    } catch {
      return json({ ok: false, error: "invalid_body" }, 400, headers);
    }
    if (raw.length > LIMITS.body) {
      return json({ ok: false, error: "payload_too_large" }, 413, headers);
    }

    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return json({ ok: false, error: "invalid_json" }, 400, headers);
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ ok: false, error: "invalid_body" }, 400, headers);
    }

    // Honeypot: real visitors never see or fill this field. Pretend success.
    if (typeof body.website === "string" && body.website.trim() !== "") {
      return json({ ok: true }, 200, headers);
    }

    const name = cleanField(body.name, LIMITS.name);
    const email = cleanField(body.email, LIMITS.email);
    const subject = cleanField(body.subject, LIMITS.subject);
    const message = cleanField(body.message, LIMITS.message);

    if (
      !name ||
      name.length > LIMITS.name ||
      /[\r\n]/.test(name) ||
      !email ||
      email.length > LIMITS.email ||
      !EMAIL_PATTERN.test(email) ||
      /[\r\n]/.test(email) ||
      !subject ||
      subject.length > LIMITS.subject ||
      /[\r\n]/.test(subject) ||
      !message ||
      message.length > LIMITS.message
    ) {
      return json({ ok: false, error: "invalid_fields" }, 400, headers);
    }

    const turnstileSecret = env.TURNSTILE_SECRET_KEY;
    const emailjsPrivateKey = env.EMAILJS_PRIVATE_KEY;
    if (!turnstileSecret || !emailjsPrivateKey) {
      console.error("Contact relay is missing required secrets.");
      return json(
        { ok: false, error: "server_not_configured" },
        500,
        headers
      );
    }

    const token =
      typeof body.turnstileToken === "string" ? body.turnstileToken.trim() : "";
    if (!token || token.length > 2048) {
      return json(
        { ok: false, error: "verification_required" },
        400,
        headers
      );
    }

    // 1. Verify the Turnstile token with Cloudflare.
    let verification;
    try {
      const verifyParams = new URLSearchParams({
        secret: turnstileSecret,
        response: token,
      });
      const remoteIp = request.headers.get("CF-Connecting-IP");
      if (remoteIp) verifyParams.set("remoteip", remoteIp);

      const verifyRes = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: verifyParams.toString(),
        }
      );
      verification = await verifyRes.json();
    } catch (error) {
      console.error("Turnstile verification request failed:", error);
      return json(
        { ok: false, error: "verification_unavailable" },
        502,
        headers
      );
    }

    if (!verification || verification.success !== true) {
      return json({ ok: false, error: "verification_failed" }, 403, headers);
    }

    // 2. Send through EmailJS using the private key (strict mode).
    const emailjsPayload = {
      service_id: env.EMAILJS_SERVICE_ID || DEFAULTS.serviceId,
      template_id: env.EMAILJS_TEMPLATE_ID || DEFAULTS.templateId,
      user_id: env.EMAILJS_PUBLIC_KEY || DEFAULTS.publicKey,
      accessToken: emailjsPrivateKey,
      template_params: {
        contacter_name: name,
        contacter_email: email,
        contacter_subject: subject,
        contacter_message: message,
      },
    };

    try {
      const emailRes = await fetch(
        "https://api.emailjs.com/api/v1.0/email/send",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "hannad4-contact-relay/1.0",
          },
          body: JSON.stringify(emailjsPayload),
        }
      );
      if (!emailRes.ok) {
        const detail = await emailRes.text().catch(() => "");
        console.error(
          `EmailJS send failed (${emailRes.status}): ${detail.slice(0, 300)}`
        );
        return json({ ok: false, error: "send_failed" }, 502, headers);
      }
    } catch (error) {
      console.error("EmailJS request failed:", error);
      return json({ ok: false, error: "send_failed" }, 502, headers);
    }

    return json({ ok: true }, 200, headers);
  },
};
