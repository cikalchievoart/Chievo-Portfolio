"use client";

import React, { useState, useEffect } from "react";
import { skillsData } from "../data/portfolioData";
import { Skill } from "../types/portfolio";

interface SkillCategory {
  id: string;
  label: string;
  count: number;
}

interface SkillsProps {
  items?: Skill[];
}

export default function Skills({ items }: SkillsProps = {}) {
  const list = items && items.length > 0 ? items : skillsData;
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [showAll, setShowAll] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const gameDevKeywords = [
    "Unity",
    "C#",
    "Embedded Systems Integration",
    "Internet of Things",
    "UI/UX Design",
    "Figma",
  ];
  const itInfrastructureKeywords = [
    "IT Support",
    "Software",
    "Hardware",
    "Networking",
    "System Administrator",
    "Microsoft Office",
  ];
  const multimediaKeywords = [
    "Adobe Illustrator",
    "Canva",
    "Video Editing",
    "Videography",
    "Photography",
  ];
  const professionalKeywords = [
    "Leadership & Teamwork",
    "Time Management",
    "Creative Problem Solving",
    "Communication & Collaboration",
    "Attention to Detail",
  ];

  const categorizeSkill = (name: string): string => {
    if (gameDevKeywords.includes(name)) return "GAME";
    if (itInfrastructureKeywords.includes(name)) return "IT";
    if (multimediaKeywords.includes(name)) return "MEDIA";
    if (professionalKeywords.includes(name)) return "PRO";
    return "OTHER";
  };

  const domainLabels: Record<string, string> = {
    GAME: "Game Dev, XR & Hardware",
    IT: "IT Infrastructure & Support",
    MEDIA: "Multimedia & Visual Design",
    PRO: "Teamwork & Delivery",
    OTHER: "Additional Capabilities",
  };

  const categories: SkillCategory[] = [
    { id: "ALL", label: "All Domains", count: list.length },
    {
      id: "GAME",
      label: "Game Dev & XR",
      count: list.filter((s) => categorizeSkill(s.name) === "GAME").length,
    },
    {
      id: "IT",
      label: "IT & Systems",
      count: list.filter((s) => categorizeSkill(s.name) === "IT").length,
    },
    {
      id: "MEDIA",
      label: "Multimedia",
      count: list.filter((s) => categorizeSkill(s.name) === "MEDIA").length,
    },
    {
      id: "PRO",
      label: "Team & Delivery",
      count: list.filter((s) => categorizeSkill(s.name) === "PRO").length,
    },
  ];

  const filteredSkills =
    activeCategory === "ALL"
      ? list
      : list.filter((skill) => categorizeSkill(skill.name) === activeCategory);

  const limit = isMobile ? 6 : 12;
  const hasMore = filteredSkills.length > limit;
  const displayedSkills =
    showAll || !hasMore ? filteredSkills : filteredSkills.slice(0, limit);

  const groupedDomains = (["GAME", "IT", "MEDIA", "PRO", "OTHER"] as const)
    .map((key) => ({
      key,
      title: domainLabels[key],
      skills: displayedSkills.filter((s) => categorizeSkill(s.name) === key),
    }))
    .filter((group) => group.skills.length > 0);

  const handleCategoryChange = (id: string) => {
    setActiveCategory(id);
    setShowAll(false);
  };

  const toggleShowAll = () => {
    if (showAll) {
      const skillsSection = document.getElementById("skills");
      if (skillsSection) {
        skillsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    setShowAll((prev) => !prev);
  };

  return (
    <section
      id="skills"
      className="py-20 sm:py-24 bg-[#ECE8DF]/55 dark:bg-[#181B1F]/50 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-10">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
              Skills &amp; Tooling
            </h2>
            <p className="text-sm sm:text-base text-[#373D45] dark:text-[#C7CCD1] mt-2">
              Core engineering stack, hardware integration workflows, and production media tools across {list.length} documented competencies.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter skills by domain"
            className="lg:col-span-7 flex flex-wrap gap-2 lg:justify-end"
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`min-h-[44px] px-3.5 rounded-md text-xs sm:text-sm font-medium transition-colors flex items-center gap-2 border ${
                    isActive
                      ? "bg-[#141619] text-[#F6F4EF] border-[#141619] dark:bg-[#F3F2EE] dark:text-[#111315] dark:border-[#F3F2EE] font-semibold"
                      : "bg-[#FFFFFF] dark:bg-[#181B1F] text-[#373D45] dark:text-[#C7CCD1] border-[#78808A] dark:border-[#626A75] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                      isActive
                        ? "bg-[#FFFFFF]/20 text-[#FFFFFF] dark:bg-[#111315]/15 dark:text-[#111315]"
                        : "bg-[#ECE8DF] dark:bg-[#20242A] text-[#525A65] dark:text-[#9AA2AC]"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State (R-27) */}
        {displayedSkills.length === 0 ? (
          <div className="p-8 rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 text-center space-y-4">
            <p className="text-base font-semibold text-[#141619] dark:text-[#F3F2EE]">
              No competencies matched this domain filter.
            </p>
            <button
              type="button"
              onClick={() => handleCategoryChange("ALL")}
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-[#B83B14] text-[#FFFFFF] dark:bg-[#E85D2F] dark:text-[#111315] text-sm font-semibold"
            >
              Show All Domains
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedDomains.map((group) => (
              <div
                key={group.key}
                className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 overflow-hidden"
              >
                <div className="px-5 py-3 bg-[#ECE8DF]/70 dark:bg-[#20242A] border-b border-[#141619]/12 dark:border-[#F3F2EE]/12 flex items-center justify-between">
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#141619] dark:text-[#F3F2EE]">
                    {group.title}
                  </h3>
                  <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
                    {group.skills.length} item{group.skills.length !== 1 ? "s" : ""}
                  </span>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:gap-px bg-[#141619]/10 dark:bg-[#F3F2EE]/10">
                  {group.skills.map((skill) => (
                    <li
                      key={`${group.key}-${skill.name}`}
                      className="bg-[#FFFFFF] dark:bg-[#181B1F] px-5 py-4 flex items-center gap-3.5"
                    >
                      <div className="w-10 h-10 rounded-md bg-[#ECE8DF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12 flex items-center justify-center text-[#A3320F] dark:text-[#F4784E] shrink-0">
                        <i className={`${skill.icon} text-base`} aria-hidden="true"></i>
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#141619] dark:text-[#F3F2EE] truncate">
                          {skill.name}
                        </div>
                        <div className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC] truncate">
                          {skill.desc}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {hasMore && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={toggleShowAll}
              className="inline-flex items-center gap-2.5 min-h-[44px] px-6 rounded-md text-sm font-semibold text-[#141619] dark:text-[#F3F2EE] bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] transition-colors cursor-pointer"
            >
              <span>
                {showAll ? "Show Fewer Skills" : `Show All ${filteredSkills.length} Skills`}
              </span>
              <i
                className={`fa-solid fa-chevron-down text-xs transition-transform duration-200 ${
                  showAll ? "rotate-180" : "rotate-0"
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
