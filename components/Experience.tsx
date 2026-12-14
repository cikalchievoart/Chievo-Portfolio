"use client";

import React from "react";
import { experienceData } from "../data/portfolioData";
import { ExperienceItem } from "../types/portfolio";

interface ExperienceProps {
  items?: ExperienceItem[];
}

export default function Experience({ items }: ExperienceProps = {}) {
  const list = items && items.length > 0 ? items : experienceData;

  const getDuration = (exp: ExperienceItem): string => {
    if (!exp.period.toLowerCase().endsWith("present")) {
      return exp.duration;
    }
    const parts = exp.period.split("-");
    const startStr = parts[0].trim();
    const startParts = startStr.split(" ");
    const monthName = startParts[0];
    const year = parseInt(startParts[1], 10);

    const monthMap: Record<string, number> = {
      Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
      Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
    };
    const startMonth = monthMap[monthName] !== undefined ? monthMap[monthName] : 5;

    const start = new Date(year, startMonth);
    const now = new Date();

    const yearsDiff = now.getFullYear() - start.getFullYear();
    const monthsDiff = now.getMonth() - start.getMonth() + 1;
    const totalMonths = yearsDiff * 12 + monthsDiff;

    if (totalMonths <= 0) return "1 mo";

    const yrs = Math.floor(totalMonths / 12);
    const mos = totalMonths % 12;

    let durationStr = "";
    if (yrs > 0) durationStr += `${yrs} yr${yrs > 1 ? "s" : ""} `;
    if (mos > 0) durationStr += `${mos} mo${mos > 1 ? "s" : ""}`;
    return durationStr.trim() || "1 mo";
  };

  return (
    <section
      id="experience"
      className="py-20 sm:py-24 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sticky Left Column Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
              Experience &amp; Roles
            </h2>
            <p className="text-sm sm:text-base text-[#373D45] dark:text-[#C7CCD1] mt-3 leading-relaxed">
              Work history spanning microservices backend development, institutional IT operations, Unity VR game programming, and hardware troubleshooting.
            </p>
            <p className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC] mt-4">
              {list.length} recorded positions
            </p>
          </div>

          {/* Right Column Chronological Log */}
          <div className="lg:col-span-8 space-y-6">
            {list.map((exp, idx) => {
              const isPresent = exp.period.toLowerCase().endsWith("present");
              const duration = getDuration(exp);

              return (
                <article
                  key={`${exp.company}-${idx}`}
                  className={`rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border p-5 sm:p-6 ${
                    isPresent
                      ? "border-[#141619]/25 dark:border-[#F3F2EE]/25 border-l-4 border-l-[#B83B14] dark:border-l-[#E85D2F]"
                      : "border-[#141619]/15 dark:border-[#F3F2EE]/15"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 mb-4 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-mono font-semibold ${
                            isPresent
                              ? "bg-[#E6F4ED] text-[#0F6E47] dark:bg-[#0F6E47]/25 dark:text-[#34D399]"
                              : "bg-[#ECE8DF] text-[#373D45] dark:bg-[#20242A] dark:text-[#C7CCD1]"
                          }`}
                        >
                          {isPresent ? "Current Position" : exp.type}
                        </span>
                        <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
                          {exp.location}
                        </span>
                      </div>

                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#141619] dark:text-[#F3F2EE]">
                        {exp.role}{" "}
                        <span className="text-[#525A65] dark:text-[#9AA2AC] font-normal">
                          at {exp.company}
                        </span>
                      </h3>
                    </div>

                    <div className="font-mono text-xs sm:text-right shrink-0">
                      <div className="text-[#141619] dark:text-[#F3F2EE] font-semibold">
                        {exp.period}
                      </div>
                      <div className="text-[#525A65] dark:text-[#9AA2AC] mt-0.5">
                        {duration}
                      </div>
                    </div>
                  </div>

                  <ul className="space-y-2 mb-5 text-sm text-[#373D45] dark:text-[#C7CCD1]">
                    {exp.details.map((detail, dIdx) => (
                      <li key={dIdx} className="flex items-start gap-2.5 leading-relaxed">
                        <span
                          className="text-[#A3320F] dark:text-[#F4784E] font-mono mt-0.5 font-bold"
                          aria-hidden="true"
                        >
                          -
                        </span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#141619]/10 dark:border-[#F3F2EE]/10">
                    {exp.skills.map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-xs font-mono text-[#373D45] dark:text-[#C7CCD1]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
