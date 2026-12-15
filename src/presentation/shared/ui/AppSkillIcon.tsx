import React from 'react';
import type { IconType } from 'react-icons';
import {
  PiCamera,
  PiCheckCircle,
  PiClock,
  PiCode,
  PiCpu,
  PiCube,
  PiDatabase,
  PiDeviceMobile,
  PiFigmaLogo,
  PiFileDoc,
  PiFilmSlate,
  PiGameController,
  PiGear,
  PiGlobe,
  PiHandshake,
  PiHardDrives,
  PiHeadset,
  PiLaptop,
  PiLightbulb,
  PiMagnifyingGlassPlus,
  PiPaintBrush,
  PiPalette,
  PiPenNib,
  PiShareNetwork,
  PiUsersThree,
  PiVideoCamera,
  PiWrench,
} from 'react-icons/pi';

const SKILL_ICON_REGISTRY: Record<string, IconType> = {
  // Modern Phosphor keys
  'pi:cube': PiCube,
  'pi:code': PiCode,
  'pi:globe': PiGlobe,
  'pi:mobile': PiDeviceMobile,
  'pi:database': PiDatabase,
  'pi:check': PiCheckCircle,
  'pi:laptop': PiLaptop,
  'pi:gear': PiGear,
  'pi:headset': PiHeadset,
  'pi:cpu': PiCpu,
  'pi:wrench': PiWrench,
  'pi:network': PiShareNetwork,
  'pi:server': PiHardDrives,
  'pi:palette': PiPalette,
  'pi:pen': PiPenNib,
  'pi:brush': PiPaintBrush,
  'pi:doc': PiFileDoc,
  'pi:figma': PiFigmaLogo,
  'pi:film': PiFilmSlate,
  'pi:video': PiVideoCamera,
  'pi:camera': PiCamera,
  'pi:users': PiUsersThree,
  'pi:clock': PiClock,
  'pi:lightbulb': PiLightbulb,
  'pi:handshake': PiHandshake,
  'pi:inspect': PiMagnifyingGlassPlus,
  'pi:gamepad': PiGameController,

  // Legacy FontAwesome class compatibility mappings
  'fab fa-unity': PiCube,
  'fa-brands fa-unity': PiCube,
  'fas fa-cube': PiCube,
  'fa-solid fa-cube': PiCube,
  'fas fa-laptop-code': PiLaptop,
  'fa-solid fa-code': PiCode,
  'fas fa-code': PiCode,
  'fas fa-cogs': PiGear,
  'fas fa-headset': PiHeadset,
  'fas fa-microchip': PiCpu,
  'fas fa-tools': PiWrench,
  'fas fa-network-wired': PiShareNetwork,
  'fas fa-server': PiHardDrives,
  'fas fa-palette': PiPalette,
  'fas fa-pen-nib': PiPenNib,
  'fas fa-paint-brush': PiPaintBrush,
  'fas fa-file-word': PiFileDoc,
  'fab fa-figma': PiFigmaLogo,
  'fas fa-film': PiFilmSlate,
  'fas fa-video': PiVideoCamera,
  'fas fa-camera-retro': PiCamera,
  'fas fa-users': PiUsersThree,
  'fas fa-clock': PiClock,
  'fas fa-lightbulb': PiLightbulb,
  'fas fa-user-friends': PiHandshake,
  'fas fa-search-plus': PiMagnifyingGlassPlus,
  'fa-solid fa-gamepad': PiGameController,
  'fas fa-gamepad': PiGameController,
};

export const SKILL_ICON_PRESETS = [
  { value: 'pi:code', label: 'Code / Programming (PiCode)' },
  { value: 'pi:globe', label: 'Web Development (PiGlobe)' },
  { value: 'pi:mobile', label: 'Mobile Apps (PiDeviceMobile)' },
  { value: 'pi:database', label: 'Database / SQL (PiDatabase)' },
  { value: 'pi:check', label: 'QA & Testing (PiCheckCircle)' },
  { value: 'pi:cube', label: '3D / Unity / XR (PiCube)' },
  { value: 'pi:gamepad', label: 'Game Development (PiGameController)' },
  { value: 'pi:laptop', label: 'Software / C# (PiLaptop)' },
  { value: 'pi:gear', label: 'Embedded Systems (PiGear)' },
  { value: 'pi:headset', label: 'IT Support (PiHeadset)' },
  { value: 'pi:cpu', label: 'Hardware / IoT (PiCpu)' },
  { value: 'pi:wrench', label: 'Troubleshooting (PiWrench)' },
  { value: 'pi:network', label: 'Networking (PiShareNetwork)' },
  { value: 'pi:server', label: 'Backend / Server (PiHardDrives)' },
  { value: 'pi:palette', label: 'UI/UX Design (PiPalette)' },
  { value: 'pi:figma', label: 'Figma (PiFigmaLogo)' },
  { value: 'pi:pen', label: 'Illustration (PiPenNib)' },
  { value: 'pi:brush', label: 'Graphic Design (PiPaintBrush)' },
  { value: 'pi:film', label: 'Video Editing (PiFilmSlate)' },
  { value: 'pi:video', label: 'Videography (PiVideoCamera)' },
  { value: 'pi:camera', label: 'Photography (PiCamera)' },
  { value: 'pi:doc', label: 'Office / Docs (PiFileDoc)' },
  { value: 'pi:users', label: 'Leadership & Team (PiUsersThree)' },
  { value: 'pi:clock', label: 'Time Management (PiClock)' },
  { value: 'pi:lightbulb', label: 'Problem Solving (PiLightbulb)' },
  { value: 'pi:handshake', label: 'Collaboration (PiHandshake)' },
  { value: 'pi:inspect', label: 'Attention to Detail (PiMagnifyingGlassPlus)' },
];

export interface AppSkillIconProps {
  icon?: string | null;
  size?: number;
  className?: string;
}

export function resolveSkillIcon(icon?: string | null): IconType {
  if (!icon) return PiCode;
  const normalized = icon.trim().toLowerCase();
  if (SKILL_ICON_REGISTRY[normalized]) {
    return SKILL_ICON_REGISTRY[normalized];
  }
  const matchedKey = Object.keys(SKILL_ICON_REGISTRY).find((key) =>
    normalized.includes(key.replace(/^(fa[sb]|fa-solid|fa-brands)\s+/, ''))
  );
  return matchedKey ? SKILL_ICON_REGISTRY[matchedKey] : PiCode;
}

export default function AppSkillIcon({
  icon,
  size = 18,
  className = '',
}: AppSkillIconProps) {
  const IconComponent = resolveSkillIcon(icon);
  return <IconComponent size={size} className={className} aria-hidden="true" />;
}
