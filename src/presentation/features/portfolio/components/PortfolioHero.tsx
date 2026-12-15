'use client';

import React from 'react';
import type { Profile } from '@domain/entities/Profile';
import { formatMediaUrl } from '@presentation/shared/lib/mediaUrlUtil';
import PortfolioInteractiveTitle from './PortfolioInteractiveTitle';

interface PortfolioHeroProps {
  profile: Profile;
  projectCount?: number;
}

export default function PortfolioHero({ profile, projectCount }: PortfolioHeroProps) {
  const roles =
    profile.headlineRoles && profile.headlineRoles.length > 0
      ? profile.headlineRoles
      : ['IT Programmer', 'Software, Web, Mobile & Game Developer'];
  const displayProjectCount =
    typeof projectCount === 'number' && projectCount > 0 ? projectCount : 11;

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -84;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      className="pt-28 pb-16 sm:pt-32 sm:pb-24 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-6 lg:gap-y-0 lg:gap-x-12 items-start">
          <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1 flex flex-col items-start">
            <PortfolioInteractiveTitle name={profile.name} className="mb-3 sm:mb-4" />

            <p className="font-mono text-sm text-[#525A65] dark:text-[#9AA2AC] lg:mb-6">
              {roles.join(' + ')}
            </p>
          </div>

          <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 w-full">
            <figure className="w-full max-w-sm lg:ml-auto rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-3">
              <div className="aspect-square w-full rounded-md overflow-hidden bg-[#ECE8DF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12">
                <img
                  src={formatMediaUrl(profile.avatarUrl)}
                  alt={profile.name}
                  width={400}
                  height={400}
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="mt-3 pt-3 border-t border-[#141619]/12 dark:border-[#F3F2EE]/12 flex items-center justify-between gap-2 text-xs font-mono">
                <span className="font-semibold text-[#141619] dark:text-[#F3F2EE]">
                  {profile.name}
                </span>
                <span className="text-[#525A65] dark:text-[#9AA2AC]">{profile.location}</span>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-7 lg:col-start-1 lg:row-start-2 flex flex-col items-start">
            <p className="text-base sm:text-lg text-[#373D45] dark:text-[#C7CCD1] leading-relaxed max-w-2xl mb-6 sm:mb-8 border-l-2 border-[#B83B14] dark:border-[#E85D2F] pl-4">
              {profile.bio}
            </p>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-xl p-4 rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 mb-6 sm:mb-8">
              <div>
                <dt className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
                  Shipped Works
                </dt>
                <dd className="text-xl font-display font-bold text-[#141619] dark:text-[#F3F2EE] mt-0.5">
                  {displayProjectCount} Projects
                </dd>
              </div>
              <div className="sm:border-l sm:border-[#141619]/12 dark:sm:border-[#F3F2EE]/12 sm:pl-4">
                <dt className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
                  Core Domains
                </dt>
                <dd className="text-xl font-display font-bold text-[#141619] dark:text-[#F3F2EE] mt-0.5">
                  Web, Mobile &amp; Game
                </dd>
              </div>
              <div className="sm:border-l sm:border-[#141619]/12 dark:sm:border-[#F3F2EE]/12 sm:pl-4">
                <dt className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
                  Base Location
                </dt>
                <dd className="text-xl font-display font-bold text-[#141619] dark:text-[#F3F2EE] mt-0.5">
                  Batam, ID
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <a
                href="#projects"
                onClick={(e) => scrollToSection(e, 'projects')}
                className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-md bg-[#B83B14] hover:bg-[#9D300F] text-[#FFFFFF] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] dark:text-[#111315] font-semibold text-sm transition-colors"
              >
                View Project Catalog
              </a>

              <a
                href="#contact"
                onClick={(e) => scrollToSection(e, 'contact')}
                className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] text-[#141619] dark:text-[#F3F2EE] font-semibold text-sm transition-colors"
              >
                Send Project Brief
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
