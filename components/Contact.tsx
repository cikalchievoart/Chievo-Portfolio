"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { ContactFormData } from "../types/portfolio";

export default function Contact() {
  const { resolvedTheme } = useTheme();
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

  const activeTheme = resolvedTheme === "dark" ? "dark" : "light";

  const loadCaptcha = useCallback(async (themeMode: "light" | "dark") => {
    setIsLoadingCaptcha(true);
    try {
      const res = await fetch(`/api/captcha?theme=${themeMode}`, {
        cache: "no-store",
      });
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
    loadCaptcha(activeTheme);
  }, [activeTheme, loadCaptcha]);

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
      setStatusMessage("Please enter the 5 characters shown in the verification image.");
      setStatusType("error");
      return;
    }

    setIsLoading(true);
    setStatusMessage("Sending message...");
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
        setStatusMessage("Message sent. Thanks for reaching out, I'll reply soon.");
        setStatusType("success");
        setFormData({ name: "", email: "", subject: "", message: "", website: "" });
        await loadCaptcha(activeTheme);
      } else {
        setStatusMessage(
          data.error || "Could not send your message. Please check your entries and try again."
        );
        setStatusType("error");
        await loadCaptcha(activeTheme);
      }
    } catch (err) {
      console.error("Contact form error:", err);
      setStatusMessage(
        "Connection error. Please try again or email cikalchievo01@gmail.com directly."
      );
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
              Open for VR or simulator builds, Unity programming roles, and IT support or systems work.
            </p>
          </div>
          <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
            Usually replies within a day
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Channels */}
          <div className="lg:col-span-5 rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-6">
            <h3 className="font-display text-xl font-bold text-[#141619] dark:text-[#F3F2EE] mb-2">
              Direct Contact Details
            </h3>
            <p className="text-sm text-[#373D45] dark:text-[#C7CCD1] leading-relaxed mb-5">
              Use the form to send a message, or email me directly.
            </p>

            <dl className="divide-y divide-[#141619]/12 dark:divide-[#F3F2EE]/12 border-t border-[#141619]/12 dark:border-[#F3F2EE]/12">
              <div className="py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <dt className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC] mb-0.5">
                    Email
                  </dt>
                  <dd className="text-sm font-mono text-[#141619] dark:text-[#F3F2EE] truncate">
                    cikalchievo01@gmail.com
                  </dd>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="min-h-[44px] px-3.5 rounded-md bg-[#F6F4EF] hover:bg-[#ECE8DF] dark:bg-[#111315] dark:hover:bg-[#20242A] text-[#141619] dark:text-[#F3F2EE] border border-[#78808A] dark:border-[#626A75] text-xs font-semibold transition-colors shrink-0"
                  aria-label="Copy email address"
                >
                  {copiedEmail ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="py-3.5">
                <dt className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC] mb-0.5">
                  Location
                </dt>
                <dd className="text-sm font-mono text-[#141619] dark:text-[#F3F2EE]">
                  Batam, Riau Islands, Indonesia (UTC+7)
                </dd>
              </div>

              <div className="pt-3.5">
                <dt className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC] mb-0.5">
                  Availability
                </dt>
                <dd className="text-sm font-mono text-[#0F6E47] dark:text-[#34D399] font-medium">
                  Open for Full-time &amp; Project Work
                </dd>
              </div>
            </dl>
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
                      autoComplete="name"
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
                      autoComplete="email"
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
                    placeholder="What is this about?"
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
                    placeholder="Tell me about your project, timeline, or question..."
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] placeholder-[#525A65] dark:placeholder-[#9AA2AC] text-sm transition-colors resize-none"
                  />
                </div>

                {/* Built-in Verification Code (CAPTCHA) */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="contact-captcha"
                      className="text-xs font-mono font-semibold text-[#373D45] dark:text-[#C7CCD1]"
                    >
                      Verification Code
                    </label>
                    <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
                      Not case-sensitive
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="h-[48px] flex-1 sm:flex-none sm:w-[192px] rounded-md overflow-hidden border border-[#78808A] dark:border-[#626A75] bg-[#ECE8DF] dark:bg-[#20242A] flex items-center justify-center select-none">
                        {isLoadingCaptcha || !captchaImage ? (
                          <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
                            Loading...
                          </span>
                        ) : (
                          <img
                            src={captchaImage}
                            alt="5-character verification code"
                            width={200}
                            height={52}
                            draggable={false}
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => loadCaptcha(activeTheme)}
                        disabled={isLoadingCaptcha}
                        aria-label="Get a new verification code"
                        title="New code"
                        className="min-h-[48px] min-w-[44px] px-3 rounded-md bg-[#F6F4EF] hover:bg-[#ECE8DF] dark:bg-[#111315] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] flex items-center justify-center transition-colors disabled:opacity-50 shrink-0"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="w-4 h-4"
                          aria-hidden="true"
                        >
                          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                          <path d="M3 3v5h5" />
                          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                          <path d="M16 16h5v5" />
                        </svg>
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
                      aria-invalid={statusType === "error" && statusMessage.toLowerCase().includes("code") ? true : undefined}
                      aria-describedby={statusMessage ? "contact-status" : undefined}
                      value={captchaAnswer}
                      onChange={(e) => setCaptchaAnswer(e.target.value.toUpperCase())}
                      placeholder="Type the 5 characters"
                      className="w-full sm:flex-1 min-h-[48px] px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] font-mono text-base tracking-[0.2em] uppercase placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:normal-case placeholder-[#525A65] dark:placeholder-[#9AA2AC] transition-colors"
                    />
                  </div>
                </div>

                {statusMessage && (
                  <div
                    id="contact-status"
                    role={statusType === "error" ? "alert" : "status"}
                    aria-live={statusType === "error" ? "assertive" : "polite"}
                    className={`p-3 rounded-md text-xs font-mono border flex items-start gap-2.5 ${
                      statusType === "error"
                        ? "bg-rose-50 dark:bg-rose-950/50 border-rose-700/40 text-rose-800 dark:text-rose-200"
                        : statusType === "success"
                        ? "bg-[#E6F4ED] dark:bg-[#0F6E47]/25 border-[#0F6E47]/40 text-[#0F6E47] dark:text-[#34D399]"
                        : "bg-[#ECE8DF] dark:bg-[#20242A] border-[#78808A] text-[#141619] dark:text-[#F3F2EE]"
                    }`}
                  >
                    <span className="font-bold shrink-0" aria-hidden="true">
                      {statusType === "error" ? "!" : statusType === "success" ? "✓" : "i"}
                    </span>
                    <span>{statusMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || isLoadingCaptcha}
                  className="w-full min-h-[44px] py-3 rounded-md bg-[#B83B14] hover:bg-[#9D300F] text-[#FFFFFF] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] dark:text-[#111315] font-semibold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? "Sending Message..." : "Send Message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
