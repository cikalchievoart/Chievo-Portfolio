import type { Profile } from '@domain/entities/Profile';
import type { Project } from '@domain/entities/Project';
import type { GalleryItem } from '@domain/entities/GalleryItem';
import type { Skill } from '@domain/entities/Skill';
import type { Experience } from '@domain/entities/Experience';

export const defaultProfile: Profile = {
  name: 'Cikal Chievo Arment',
  avatarUrl: '/images/profil.jpg',
  headlineRoles: ['IT & Multimedia Enthusiast'],
  bio: 'Multimedia Engineering Technology graduate who builds Unity VR games, hardware-linked simulators, and reliable IT infrastructure. I connect physical sensors directly to interactive software.',
  location: 'Batam, Riau Islands, Indonesia',
  status: 'Available for Work · Batam, ID',
  stats: [
    { label: 'Main Stack', value: 'UNITY 3D' },
    { label: 'Total Projects', value: '10+ Done' },
    { label: 'Specialties', value: 'IOT & IT Systems Eng.' },
  ],
};

export const defaultProjects: Project[] = [
  {
    id: 'mahakarya',
    title: 'Game VR Mahakarya',
    images: ['/images/mahakarya1.png', '/images/mahakarya2.png', '/images/mahakarya3.png'],
    fullDescription:
      'Built a VR exhibition game in Unity for Oculus where players tour Indonesian landmarks, including Borobudur, Ulun Danu, Mount Merapi, Prambanan, Monas, Kota Tua, Jam Gadang, Toraja, and Honai, with real SMK and polytechnic student works placed inside each site. I programmed the enemy AI, object grabbing and inspection interactions, and modular scenes for a national game exhibition.',
    tags: ['Game', 'Unity', 'Virtual Reality', 'Educational Game'],
    modalType: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/jSHufoJGI6M?si=mGTpjsrRfMUCtcXQ',
  },
  {
    id: 'battle-of-riau',
    title: 'Game VR Battle of Riau',
    images: ['/images/riau1.png', '/images/riau2.png', '/images/riau3.png'],
    fullDescription:
      'Worked on environments and gameplay systems for a historical VR FPS in Unity and Oculus set during the 1784 war between the Riau-Lingga Kingdom and Dutch forces. I built Malay coastal 3D scenes, programmed shipboard enemy NPCs, and added score-based dynamic difficulty adjustment (DDA) for a national game exhibition.',
    tags: ['Game', 'Unity', 'Virtual Reality', 'Educational Game'],
    modalType: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/ei0mxm1s3yg?si=6IBgRWKWWSsouQ7x',
  },
  {
    id: 'little-witch',
    title: 'Game Little Witch: The Wanderer',
    images: ['/images/little1.jpg', '/images/little2.jpg', '/images/little3.jpg'],
    fullDescription:
      'A 3D side-scrolling witch game inspired by Space Impact with 15 progressive levels and character selection. I programmed the level-unlocking flow, enemy movement and shooting patterns, and wired a custom Arduino joystick controller into Unity.',
    tags: ['Game', 'Unity', '3D', 'Arduino Controller'],
    modalType: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/Bu-Tcuuw-yU?si=gvdlVxFzqDCSv3oL',
  },
  {
    id: 'bike-simulator',
    title: 'Bike Simulator PT. XYZ',
    images: ['/images/sumitomo1.png', '/images/sumitomo2.png', '/images/sumitomo3.jpg'],
    fullDescription:
      'A Unity motorcycle training simulator covering the route from public roads to PT. XYZ, complete with traffic, road hazards, and rider scoring. I programmed the traffic NPC logic, engine audio, scoring rules, and connected Arduino sensors mounted on a real motorcycle frame for rider training.',
    tags: ['Simulation', 'Unity', 'Embedded Systems Integrated', 'Arduino Controller'],
    modalType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1wIdemcbPuNke-AauVveo_epg4kZE0ccP/preview',
  },
  {
    id: 'journal',
    title: 'Journaling Project Monitoring',
    images: [
      '/images/journal1.png',
      '/images/journal2.png',
      '/images/journal3.png',
      '/images/journal4.png',
    ],
    fullDescription:
      'A web app where students submit weekly course project logbooks and instructors track their progress. I designed the UI/UX and built the responsive front-end pages for writing, reviewing, and monitoring weekly entries.',
    tags: ['Website Application', 'Laravel', 'PHP', 'MySQL', 'JavaScript'],
    modalType: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/kmXJZ1j3f5c?si=TZBpjHOokv2fcfm',
  },
  {
    id: 'health-app',
    title: 'StuHealth: Mobile Health Application',
    images: [
      '/images/health1.png',
      '/images/health2.png',
      '/images/health3.png',
      '/images/health4.png',
      '/images/health5.png',
    ],
    fullDescription:
      'A mobile health app that helps students read health articles, consult via chat, and locate nearby clinics. I worked on the mobile back-end in Flutter and Firebase, building the nearby clinic finder, consultation chat, and database sync.',
    tags: ['Mobile Application', 'Flutter', 'Dart', 'Firebase'],
    modalType: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/7gyh-_LQjF0?si=WUuG1E5nLIc-3bOd',
  },
  {
    id: 'smk',
    title: 'Video Safety Induction SMK Negeri 1 Batam',
    images: [
      '/images/smk1.png',
      '/images/smk2.png',
      '/images/smk3.png',
      '/images/smk4.png',
      '/images/smk5.png',
      '/images/smk6.png',
    ],
    fullDescription:
      'An orientation video for SMK Negeri 1 Batam that guides visitors from the main gate to the Convention Center and explains campus rules along the route. I produced the shoot and edited the footage in Adobe Premiere Pro.',
    tags: ['Video', 'Adobe Premiere Pro', 'Videography', 'Video Editing'],
    modalType: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/b8zXtPXopXM?si=fNPENo8PQL2yFut0',
  },
  {
    id: 'safety-labkesmas',
    title: 'Video Safety Induction Balai Labkesmas Batam',
    images: ['/images/safety-labkesmas1.png'],
    fullDescription:
      'A safety induction video for visitors, staff, and interns at Balai Laboratorium Kesehatan Masyarakat Batam covering lab zones, daily rules, and emergency steps. I filmed on site and edited the final video.',
    tags: ['Video', 'CapCut Desktop', 'Videography', 'Video Editing', 'Adobe Illustrator'],
    modalType: 'gdrive',
    embedUrl: 'https://drive.google.com/file/d/1zgbOR-qbHRm0lotWOVWwUbqcm_EL8VDj/preview',
  },
  {
    id: 'reels',
    title: 'Video Reels Balai Labkesmas Batam',
    images: ['/images/reels1.jpeg', '/images/reels2.png', '/images/reels3.png'],
    fullDescription:
      'Short-form vertical videos for Balai Laboratorium Kesehatan Masyarakat Batam sharing public health tips and lab updates on Instagram. I planned the shot lists, filmed on site, and edited the reels.',
    tags: ['Short Video', 'CapCut Desktop', 'Adobe Illustrator', 'Videography', 'Video Editing'],
    linkUrl: 'https://www.instagram.com/labkesmas.batam/',
  },
  {
    id: 'computerlab',
    title: 'Computer Laboratory Installation at SMA Negeri 18 Batam',
    images: [
      '/images/sma1.jpeg',
      '/images/sma2.jpeg',
      '/images/sma3.jpeg',
      '/images/sma4.jpeg',
      '/images/sma5.jpeg',
    ],
    fullDescription:
      'Set up the computer lab at SMA Negeri 18 Batam for student coursework and practical exams. I assembled the workstations, crimped LAN cables, patched switches, and configured the wireless access points.',
    tags: ['Computer & Network', 'Computer Installation', 'Network Installation'],
    modalType: 'customText',
    customText: 'Documentation coming soon.',
  },
  {
    id: 'blynk',
    title:
      'ESP32-Based Multi-Sensor Temperature and Humidity Monitoring Simulation Integrated with Blynk',
    images: ['/images/blynk1.png'],
    fullDescription:
      'A simulated IoT room monitor built with an ESP32 in Wokwi using C++. It reads temperature and humidity (DHT22), distance (HC-SR04), and ambient light (LDR), updates a 16x2 LCD and status LEDs locally, and sends live readings over Wi-Fi to a Blynk dashboard.',
    tags: ['Internet of Things', 'ESP32', 'Multi-Sensor', 'Blynk'],
    modalType: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/p1W03OU0Eso?si=wABZUao1olCjEQ1p',
  },
];

export const defaultGallery: GalleryItem[] = [
  {
    id: 'exhibition',
    title: 'INTI Gamecomm & Animation EXPO 2024',
    images: ['/images/background1.jpg', '/images/background2.jpg', '/images/background3.jpg'],
    description:
      'Photos from INTI Gamecomm & Animation EXPO 2024 at Jakarta International EXPO, where the DigiArs Game Development Team (2024-2025) demoed Game VR Mahakarya and Game VR Battle of Riau to visitors.',
    category: 'Exhibition',
    dimensions: '1920x1080',
    aspectRatio: '16/9',
  },
];

export const defaultSkills: Skill[] = [
  { name: 'Unity', desc: '2+ years', icon: 'fab fa-unity', category: 'Game Dev & XR', proficiency: 90 },
  { name: 'C#', desc: '2+ years', icon: 'fas fa-laptop-code', category: 'Game Dev & XR', proficiency: 88 },
  { name: 'Embedded Systems Integration', desc: '1+ years', icon: 'fas fa-cogs', category: 'IT & Systems', proficiency: 82 },
  { name: 'IT Support', desc: 'Technician', icon: 'fas fa-headset', category: 'IT & Systems', proficiency: 90 },
  { name: 'Software', desc: 'Troubleshooting', icon: 'fas fa-microchip', category: 'IT & Systems', proficiency: 88 },
  { name: 'Hardware', desc: 'Troubleshooting', icon: 'fas fa-tools', category: 'IT & Systems', proficiency: 90 },
  { name: 'Networking', desc: 'LAN & WAN', icon: 'fas fa-network-wired', category: 'IT & Systems', proficiency: 85 },
  { name: 'Internet of Things', desc: 'Beginner', icon: 'fas fa-microchip', category: 'IT & Systems', proficiency: 75 },
  { name: 'System Administrator', desc: 'Windows & Linux', icon: 'fas fa-server', category: 'IT & Systems', proficiency: 84 },
  { name: 'UI/UX Design', desc: 'Websites, Mobile Apps & Games', icon: 'fas fa-palette', category: 'Multimedia & Design', proficiency: 84 },
  { name: 'Adobe Illustrator', desc: 'Junior Graphic Designer', icon: 'fas fa-pen-nib', category: 'Multimedia & Design', proficiency: 80 },
  { name: 'Canva', desc: 'Junior Graphic Designer', icon: 'fas fa-paint-brush', category: 'Multimedia & Design', proficiency: 85 },
  { name: 'Microsoft Office', desc: 'Word, Excel, PowerPoint & Outlook', icon: 'fas fa-file-word', category: 'Professional & Team', proficiency: 90 },
  { name: 'Figma', desc: 'UI/UX Design', icon: 'fab fa-figma', category: 'Multimedia & Design', proficiency: 84 },
  { name: 'Video Editing', desc: 'Adobe Premiere Pro & CapCut', icon: 'fas fa-film', category: 'Multimedia & Design', proficiency: 88 },
  { name: 'Videography', desc: 'Smartphone & DSLR Camera', icon: 'fas fa-video', category: 'Multimedia & Design', proficiency: 85 },
  { name: 'Photography', desc: 'Smartphone & DSLR Camera', icon: 'fas fa-camera-retro', category: 'Multimedia & Design', proficiency: 84 },
  { name: 'Leadership & Teamwork', desc: 'With Team', icon: 'fas fa-users', category: 'Professional & Team', proficiency: 88 },
  { name: 'Time Management', desc: 'Schedule & Deadline Management', icon: 'fas fa-clock', category: 'Professional & Team', proficiency: 86 },
  { name: 'Creative Problem Solving', desc: 'With Logic & Creativity', icon: 'fas fa-lightbulb', category: 'Professional & Team', proficiency: 88 },
  { name: 'Communication & Collaboration', desc: 'With Public & With Team', icon: 'fas fa-user-friends', category: 'Professional & Team', proficiency: 88 },
  { name: 'Attention to Detail', desc: 'Checking & Refining', icon: 'fas fa-search-plus', category: 'Professional & Team', proficiency: 90 },
];

export const defaultExperiences: Experience[] = [
  {
    company: 'PT SMOE Indonesia',
    role: 'IT Programmer',
    type: 'Full-time',
    period: 'Jun 2026 - Present',
    duration: '2 mos',
    location: 'Batam, Riau Islands, Indonesia',
    details: [
      'Build web applications with a microservices architecture using gRPC for service calls and Apache Kafka for event messaging.',
      'Built the companion mobile app in Flutter backed by Spring Boot services.',
      'Document API endpoints in Swagger UI and run web QA testing before release.',
    ],
    skills: [
      'Flutter',
      'Spring Boot',
      'Microservices',
      'Apache Kafka',
      'gRPC',
      'PostgreSQL',
      'Swagger UI',
      'Web Testing',
      'Quality Assurance (QA)',
      'Back-End Web Development',
      'Git',
    ],
  },
  {
    company: 'Balai Laboratorium Kesehatan Masyarakat Batam',
    role: 'IT Officer',
    type: 'Internship',
    period: 'Nov 2025 - May 2026',
    duration: '7 mos',
    location: 'Batam · On-site',
    details: [
      'Maintained office PCs and local networks through the Ministry of Manpower Graduate Internship Program (Batch 2).',
      'Tracked laboratory media, reagents, and consumables inventory using the FIFO method to prevent expired stock.',
      'Handled daily IT helpdesk tickets, hardware repairs, and edited safety and outreach videos for the lab.',
    ],
    skills: [
      'IT Support',
      'Technical Support',
      'Network Administration',
      'FIFO Inventory',
      'Hardware Troubleshooting',
      'Video Editing',
      'Multimedia Production',
      'Computer Administration',
      'System Maintenance',
      'Logistics Data Management',
      'Data Processing',
      'Communication',
      'Collaboration',
      'Problem Solving',
    ],
  },
  {
    company: 'DigiArs Studios',
    role: 'Game Programmer',
    type: 'Internship',
    period: 'Aug 2024 - Jul 2025',
    duration: '1 yr',
    location: 'Batam, Riau Islands, Indonesia · On-site',
    details: [
      'Built gameplay mechanics, player controls, and interactive Unity scenes for casual, simulation, and VR titles.',
      'Integrated visual and audio assets, tested builds, and fixed gameplay bugs across the production cycle.',
      'Worked with designers and other programmers to tune frame rates and turn design specs into playable features.',
    ],
    skills: [
      'Unity',
      'Game Programming',
      'C#',
      'Virtual Reality (VR)',
      'Game Mechanics',
      'Debugging',
      'Performance Optimization',
      'Gameplay Logic',
      '3D Mathematics',
      'Team Collaboration',
      'Asset Integration',
    ],
  },
  {
    company: 'PT. SIIX ELECTRONICS INDONESIA',
    role: 'IT Support Technician',
    type: 'Internship',
    period: 'Jan 2020 - Mar 2020',
    duration: '3 mos',
    location: 'Batam, Riau Islands, Indonesia',
    details: [
      'Handled daily IT helpdesk requests across office and production floors, fixing hardware and software issues.',
      'Monitored Raspberry Pi-based CCTV nodes and troubleshot LAN connectivity issues.',
      'Serviced desktop PCs and printers, and installed and configured Microsoft Office for staff.',
    ],
    skills: [
      'Computer Hardware Troubleshooting',
      'Network Troubleshooting',
      'CCTV Monitoring',
      'Raspberry Pi',
      'LAN Networking',
      'Microsoft Office',
      'Technical Support',
      'Helpdesk Services',
    ],
  },
];
