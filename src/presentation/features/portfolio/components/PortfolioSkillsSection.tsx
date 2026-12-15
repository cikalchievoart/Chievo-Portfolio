'use client';

import React, { useState, useEffect } from 'react';
import { PiCaretDown } from 'react-icons/pi';
import type { Category as MasterCategory } from '@domain/entities/Category';
import type { Skill } from '@domain/entities/Skill';
import AppSkillIcon from '@presentation/shared/ui/AppSkillIcon';

interface SkillCategoryTab {
  id: string;
  label: string;
  count: number;
}

interface PortfolioSkillsSectionProps {
  items: Skill[];
  categories?: MasterCategory[];
}

const FALLBACK_SKILL_CATEGORIES = [
  'Software Dev (Web & Mobile)',
  'Game Dev & XR',
  'IT & Systems',
  'Multimedia & Design',
  'Professional & Team',
];

export default function PortfolioSkillsSection({
  items,
  categories: masterCategories = [],
}: PortfolioSkillsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [showAll, setShowAll] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const gameDevKeywords = [
    'Unity',
    'C#',
    'Embedded Systems Integration',
    'Internet of Things',
    'UI/UX Design',
    'Figma',
  ];
  const itInfrastructureKeywords = [
    'IT Support',
    'Software',
    'Hardware',
    'Networking',
    'System Administrator',
    'Microsoft Office',
  ];
  const multimediaKeywords = [
    'Adobe Illustrator',
    'Canva',
    'Video Editing',
    'Videography',
    'Photography',
  ];
  const professionalKeywords = [
    'Leadership & Teamwork',
    'Time Management',
    'Creative Problem Solving',
    'Communication & Collaboration',
    'Attention to Detail',
  ];

  const resolveSkillCategory = (skill: Skill): string => {
    if (skill.category && skill.category.trim()) return skill.category.trim();
    if (gameDevKeywords.includes(skill.name)) return 'Game Dev & XR';
    if (itInfrastructureKeywords.includes(skill.name)) return 'IT & Systems';
    if (multimediaKeywords.includes(skill.name)) return 'Multimedia & Design';
    if (professionalKeywords.includes(skill.name)) return 'Professional & Team';
    return 'General';
  };

  const orderedCategoryNames = Array.from(
    new Set([
      ...(masterCategories.length > 0
        ? masterCategories.map((c) => c.name)
        : FALLBACK_SKILL_CATEGORIES),
      ...items.map((s) => resolveSkillCategory(s)),
    ])
  );

  const categories: SkillCategoryTab[] = [
    { id: 'ALL', label: 'All Domains', count: items.length },
    ...orderedCategoryNames
      .filter((name) => items.some((s) => resolveSkillCategory(s).toLowerCase() === name.toLowerCase()))
      .map((name) => ({
        id: name,
        label: name,
        count: items.filter((s) => resolveSkillCategory(s).toLowerCase() === name.toLowerCase()).length,
      })),
  ];

  const filteredSkills =
    activeCategory === 'ALL'
      ? items
      : items.filter(
          (skill) => resolveSkillCategory(skill).toLowerCase() === activeCategory.toLowerCase()
        );

  const limit = isMobile ? 6 : 12;
  const hasMore = filteredSkills.length > limit;
  const displayedSkills =
    showAll || !hasMore ? filteredSkills : filteredSkills.slice(0, limit);

  const groupedDomains = orderedCategoryNames
    .map((categoryName) => ({
      key: categoryName,
      title: categoryName,
      skills: displayedSkills.filter(
        (s) => resolveSkillCategory(s).toLowerCase() === categoryName.toLowerCase()
      ),
    }))
    .filter((group) => group.skills.length > 0);

  const handleCategoryChange = (id: string) => {
    setActiveCategory(id);
    setShowAll(false);
  };

  const toggleShowAll = () => {
    if (showAll) {
      const skillsSection = document.getElementById('skills');
      if (skillsSection) {
        skillsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
              Tools and stacks I work with across software development (web &amp; mobile), game and
              simulator apps, IT systems, and media ({items.length} total).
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
                      ? 'bg-[#141619] text-[#F6F4EF] border-[#141619] dark:bg-[#F3F2EE] dark:text-[#111315] dark:border-[#F3F2EE] font-semibold'
                      : 'bg-[#FFFFFF] dark:bg-[#181B1F] text-[#373D45] dark:text-[#C7CCD1] border-[#78808A] dark:border-[#626A75] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                      isActive
                        ? 'bg-[#FFFFFF]/20 text-[#FFFFFF] dark:bg-[#111315]/15 dark:text-[#111315]'
                        : 'bg-[#ECE8DF] dark:bg-[#20242A] text-[#525A65] dark:text-[#9AA2AC]'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {displayedSkills.length === 0 ? (
          <div className="p-8 rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 text-center space-y-4">
            <p className="text-base font-semibold text-[#141619] dark:text-[#F3F2EE]">
              No skills found under this filter.
            </p>
            <button
              type="button"
              onClick={() => handleCategoryChange('ALL')}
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
                    {group.skills.length} item{group.skills.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 bg-[#FFFFFF] dark:bg-[#181B1F]">
                  {group.skills.map((skill) => (
                    <li
                      key={`${group.key}-${skill.name}`}
                      className="px-5 py-4 flex items-start gap-3 border-t border-[#141619]/10 dark:border-[#F3F2EE]/10 sm:border-r sm:border-[#141619]/10 dark:sm:border-[#F3F2EE]/10 lg:[&:nth-child(3n)]:border-r-0 sm:max-lg:[&:nth-child(2n)]:border-r-0"
                    >
                      <AppSkillIcon
                        icon={skill.icon}
                        size={18}
                        className="text-[#A3320F] dark:text-[#F4784E] mt-0.5 shrink-0"
                      />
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
                {showAll ? 'Show Fewer Skills' : `Show All ${filteredSkills.length} Skills`}
              </span>
              <PiCaretDown
                size={15}
                className={`transition-transform duration-200 ${
                  showAll ? 'rotate-180' : 'rotate-0'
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
