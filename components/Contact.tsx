"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ContactFormData } from "../types/portfolio";

export default function Contact() {
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "", // Honeypot
  });
  const [captchaImage, setCaptchaImage] = useState<string>("");
  const [captchaToken, setCaptchaToken] = useState<string>("");
  const [captchaAnswer, setCaptchaAnswer] = useState<string>("");
  const [isLoadingCaptcha, setIsLoadingCaptcha] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [statusType, setStatusType] = useState<"info" | "error" | "success">("info");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  const loadCaptcha = useCallback(async () => {
    setIsLoadingCaptcha(true);
    try {
      const res = await fetch("/api/captcha", { cache: "no-store" });
      const data = await res.json();
      if (data.success && data.image && data.token) {
        setCaptchaImage(data.image);
        setCaptchaToken(data.token);
        setCaptchaAnswer("");
      }
    } catch (err) {
      console.error("Failed to load CAPTCHA:", err);
    } finally {
      setIsLoadingCaptcha(false);
    }
  }, []);

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("cikalchievo01@gmail.com");
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!captchaToken || !captchaAnswer.trim()) {
      setStatusMessage("Please enter the CAPTCHA verification code.");
      setStatusType("error");
      return;
    }

    setIsLoading(true);
    setStatusMessage("Verifying CAPTCHA and sending message...");
    setStatusType("info");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          captchaToken,
          captchaAnswer: captchaAnswer.trim().toUpperCase(),
        }),
      });
      const data = await res.json();

      if (data.success) {
        setStatusMessage("Message delivered. I will respond promptly.");
        setStatusType("success");
        setFormData({ name: "", email: "", subject: "", message: "", website: "" });
        await loadCaptcha();
      } else {
        setStatusMessage(
          data.error || "Failed to send message. Please try again."
        );
        setStatusType("error");
        await loadCaptcha();
      }
    } catch (err) {
      console.error("Contact form error:", err);
      setStatusMessage("Network error. Please try again or email directly.");
      setStatusType("error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-24 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
              Start a Conversation
            </h2>
            <p className="text-sm sm:text-base text-[#373D45] dark:text-[#C7CCD1] mt-2">
              Available for VR/simulation builds, game programming roles, and IT infrastructure engineering.
            </p>
          </div>
          <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
            Typical reply within 24 hours
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Channels */}
          <div className="lg:col-span-5 rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#E6F4ED] text-[#0F6E47] dark:bg-[#0F6E47]/25 dark:text-[#34D399] text-xs font-mono font-semibold mb-4">
              <i className="fas fa-check-circle text-xs" aria-hidden="true"></i>
              <span>Open for Full-time &amp; Project Work</span>
            </div>

            <h3 className="font-display text-xl font-bold text-[#141619] dark:text-[#F3F2EE] mb-2">
              Direct Contact Details
            </h3>
            <p className="text-sm text-[#373D45] dark:text-[#C7CCD1] leading-relaxed mb-6">
              Send an inquiry through the form or reach out directly via email below.
            </p>

            <div className="space-y-3 pt-4 border-t border-[#141619]/12 dark:border-[#F3F2EE]/12 text-xs font-mono">
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-md bg-[#ECE8DF]/70 dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12">
                <div className="flex items-center gap-2.5 text-[#141619] dark:text-[#F3F2EE] min-w-0">
                  <i className="fas fa-envelope text-[#A3320F] dark:text-[#F4784E]" aria-hidden="true"></i>
                  <span className="truncate">cikalchievo01@gmail.com</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="min-h-[44px] px-3 rounded-md bg-[#FFFFFF] hover:bg-[#E2DDD2] dark:bg-[#181B1F] dark:hover:bg-[#272C33] text-[#141619] dark:text-[#F3F2EE] border border-[#78808A] dark:border-[#626A75] text-xs font-semibold transition-colors shrink-0"
                  aria-label="Copy email address"
                >
                  {copiedEmail ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-md bg-[#ECE8DF]/70 dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12 text-[#373D45] dark:text-[#C7CCD1]">
                <i className="fas fa-map-marker-alt text-[#A3320F] dark:text-[#F4784E]" aria-hidden="true"></i>
                <span>Batam, Riau Islands, Indonesia (UTC+7)</span>
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-md bg-[#ECE8DF]/70 dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12 text-[#525A65] dark:text-[#9AA2AC]">
                <i className="fas fa-shield-alt text-[#0F6E47] dark:text-[#34D399]" aria-hidden="true"></i>
                <span>Protected with security CAPTCHA before delivery</span>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7 rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-6 sm:p-7">
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="website"
                value={formData.website || ""}
                onChange={handleInputChange}
                style={{ position: "absolute", left: "-9999px", opacity: 0, height: 0, width: 0 }}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-mono font-semibold text-[#373D45] dark:text-[#C7CCD1] mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Your Name"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] placeholder-[#525A65] dark:placeholder-[#9AA2AC] text-sm transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-mono font-semibold text-[#373D45] dark:text-[#C7CCD1] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="email@example.com"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] placeholder-[#525A65] dark:placeholder-[#9AA2AC] text-sm transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-mono font-semibold text-[#373D45] dark:text-[#C7CCD1] mb-1.5"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleInputChange}
                    placeholder="Project inquiry or role opportunity"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] placeholder-[#525A65] dark:placeholder-[#9AA2AC] text-sm transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-mono font-semibold text-[#373D45] dark:text-[#C7CCD1] mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={4}
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Share project scope, timeline, or questions..."
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] placeholder-[#525A65] dark:placeholder-[#9AA2AC] text-sm transition-colors resize-none"
                  />
                </div>

                {/* Built-in Security CAPTCHA */}
                <div className="p-3.5 rounded-md bg-[#ECE8DF]/60 dark:bg-[#20242A]/70 border border-[#141619]/15 dark:border-[#F3F2EE]/15 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="contact-captcha"
                      className="text-xs font-mono font-semibold text-[#373D45] dark:text-[#C7CCD1] flex items-center gap-1.5"
                    >
                      <i className="fas fa-shield-alt text-[#0F6E47] dark:text-[#34D399]" aria-hidden="true"></i>
                      <span>Security Verification (CAPTCHA)</span>
                    </label>
                    <span className="text-[11px] font-mono text-[#525A65] dark:text-[#9AA2AC]">
                      Case-insensitive
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="h-[52px] w-[180px] rounded-md overflow-hidden border border-[#78808A] dark:border-[#626A75] bg-[#141619] flex items-center justify-center select-none">
                        {isLoadingCaptcha || !captchaImage ? (
                          <span className="text-xs font-mono text-[#9AA2AC]">Loading...</span>
                        ) : (
                          <img
                            src={captchaImage}
                            alt="Security CAPTCHA challenge"
                            draggable={false}
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={loadCaptcha}
                        disabled={isLoadingCaptcha}
                        title="Refresh CAPTCHA"
                        aria-label="Refresh CAPTCHA"
                        className="min-h-[52px] w-[44px] rounded-md bg-[#FFFFFF] hover:bg-[#E2DDD2] dark:bg-[#181B1F] dark:hover:bg-[#272C33] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] flex items-center justify-center transition-colors disabled:opacity-50 shrink-0"
                      >
                        <i
                          className={`fas fa-sync-alt text-xs ${isLoadingCaptcha ? "fa-spin" : ""}`}
                          aria-hidden="true"
                        ></i>
                      </button>
                    </div>

                    <input
                      id="contact-captcha"
                      type="text"
                      name="captchaAnswer"
                      required
                      maxLength={5}
                      autoComplete="off"
                      spellCheck={false}
                      value={captchaAnswer}
                      onChange={(e) => setCaptchaAnswer(e.target.value.toUpperCase())}
                      placeholder="Enter 5-char code"
                      className="flex-1 min-h-[52px] px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] placeholder-[#525A65] dark:placeholder-[#9AA2AC] font-mono text-base tracking-[0.25em] uppercase transition-colors"
                    />
                  </div>
                </div>

                {statusMessage && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`p-3 rounded-md text-xs font-mono border flex items-center gap-2 ${
                      statusType === "error"
                        ? "bg-rose-50 dark:bg-rose-950/50 border-rose-700/40 text-rose-800 dark:text-rose-200"
                        : statusType === "success"
                        ? "bg-[#E6F4ED] dark:bg-[#0F6E47]/25 border-[#0F6E47]/40 text-[#0F6E47] dark:text-[#34D399]"
                        : "bg-[#ECE8DF] dark:bg-[#20242A] border-[#78808A] text-[#141619] dark:text-[#F3F2EE]"
                    }`}
                  >
                    <i
                      className={`fas ${
                        statusType === "error"
                          ? "fa-exclamation-triangle"
                          : statusType === "success"
                          ? "fa-check-circle"
                          : "fa-info-circle"
                      }`}
                      aria-hidden="true"
                    ></i>
                    <span>{statusMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || isLoadingCaptcha}
                  className="w-full min-h-[44px] py-3 rounded-md bg-[#B83B14] hover:bg-[#9D300F] text-[#FFFFFF] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] dark:text-[#111315] font-semibold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <i className="fas fa-spinner fa-spin text-xs" aria-hidden="true"></i>
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <span>Send Message</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
