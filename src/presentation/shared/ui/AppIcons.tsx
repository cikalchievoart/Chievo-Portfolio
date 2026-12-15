import React from 'react';
import {
  PiPlus,
  PiArrowsClockwise,
  PiDatabase,
  PiUser,
  PiGlobe,
  PiBriefcase,
  PiPalette,
  PiLightning,
  PiCode,
  PiCheckCircle,
  PiWarning,
  PiX,
  PiEye,
  PiEyeSlash,
  PiArrowRight,
  PiArrowUpRight,
  PiTag,
  PiSidebarSimple,
  PiPulse,
} from 'react-icons/pi';

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  size?: number | string;
}

export function PlusIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiPlus size={size} className={className} aria-hidden="true" {...props} />;
}

export function RefreshIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiArrowsClockwise size={size} className={className} aria-hidden="true" {...props} />;
}

export function DatabaseIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiDatabase size={size} className={className} aria-hidden="true" {...props} />;
}

export function UserIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiUser size={size} className={className} aria-hidden="true" {...props} />;
}

export function GlobeIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiGlobe size={size} className={className} aria-hidden="true" {...props} />;
}

export function BriefcaseIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiBriefcase size={size} className={className} aria-hidden="true" {...props} />;
}

export function PaletteIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiPalette size={size} className={className} aria-hidden="true" {...props} />;
}

export function ZapIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiLightning size={size} className={className} aria-hidden="true" {...props} />;
}

export function CodeIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiCode size={size} className={className} aria-hidden="true" {...props} />;
}

export function TagIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiTag size={size} className={className} aria-hidden="true" {...props} />;
}

export function SidebarIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiSidebarSimple size={size} className={className} aria-hidden="true" {...props} />;
}

export function PulseIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiPulse size={size} className={className} aria-hidden="true" {...props} />;
}

export function CheckCircleIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiCheckCircle size={size} className={className} aria-hidden="true" {...props} />;
}

export function AlertTriangleIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiWarning size={size} className={className} aria-hidden="true" {...props} />;
}

export function XIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiX size={size} className={className} aria-hidden="true" {...props} />;
}

export function EyeIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiEye size={size} className={className} aria-hidden="true" {...props} />;
}

export function EyeOffIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiEyeSlash size={size} className={className} aria-hidden="true" {...props} />;
}

export function ArrowRightIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiArrowRight size={size} className={className} aria-hidden="true" {...props} />;
}

export function ArrowUpRightIcon({ className = 'w-4 h-4', size = 16, ...props }: IconProps) {
  return <PiArrowUpRight size={size} className={className} aria-hidden="true" {...props} />;
}
