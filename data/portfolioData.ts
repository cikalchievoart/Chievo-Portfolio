import { Project, GalleryItem, Skill, ExperienceItem } from "../types/portfolio";

export interface ProfileData {
  name: string;
  avatarUrl: string;
  headlineRoles: string[];
  bio: string;
  location: string;
  status: string;
  stats: { label: string; value: string }[];
}

export const profileData: ProfileData = {
  name: "Cikal Chievo Arment",
  avatarUrl: "/images/profil.png",
  headlineRoles: ["GAME PROGRAMMER", "IT PROGRAMMER", "IT OFFICER", "IT TECHNICIAN"],
  bio: "Multimedia Engineering Technology graduate specializing in VR game programming, hardware-integrated simulators, and IT Infrastructure Troubleshooting. Fusing physical sensors with interactive software logic.",
  location: "Batam, Riau Islands, Indonesia",
  status: "Available for Work · Batam, ID",
  stats: [
    { label: "Main Stack", value: "UNITY 3D" },
    { label: "Total Projects", value: "10+ Done" },
    { label: "Specialties", value: "IOT & IT Systems Eng." },
  ],
};

export const projectsData: Project[] = [
  {
    id: "mahakarya",
    title: "Game VR Mahakarya",
    images: [
      "/images/mahakarya1.png",
      "/images/mahakarya2.png",
      "/images/mahakarya3.png"
    ],
    fullDescription: "Developed an immersive vocational exhibition VR game using Unity and Oculus. I was responsible for implementing enemy AI (for interactive storytelling), object interaction systems (grabbing, triggering, inspecting), and building modular environments. The game showcases iconic Indonesian landmarks such as Borobudur, Ulun Danu, Mount Merapi, Prambanan, Monas, Kota Tua, Jam Gadang, Toraja, and Honai, each embedded with real vocational student works from SMK and polytechnic institutions. This game was showcased at a national game event and received widespread appreciation for its cultural depth and interactive educational concept.",
    tags: ["Game", "Unity", "Virtual Reality", "Educational Game"],
    modalType: "youtube",
    embedUrl: "https://www.youtube.com/embed/jSHufoJGI6M?si=mGTpjsrRfMUCtcXQ"
  },
  {
    id: "battle-of-riau",
    title: "Game VR Battle of Riau",
    images: [
      "/images/riau1.png",
      "/images/riau2.png",
      "/images/riau3.png"
    ],
    fullDescription: "Contributed as an environment and gameplay systems developer for a historical VR FPS game built using Unity and Oculus. The game reenacts the 1784 war between the Riau-Lingga Kingdom and Dutch forces. I designed immersive 3D environments representing Malay coastal territories, programmed NPCs onboard enemy ships, and implemented a dynamic difficulty adjustment (DDA) system based on real-time player performance (score-driven scaling). This game was showcased at a national game exhibition and received appreciation for its historical narrative and gameplay innovation.",
    tags: ["Game", "Unity", "Virtual Reality", "Educational Game"],
    modalType: "youtube",
    embedUrl: "https://www.youtube.com/embed/ei0mxm1s3yg?si=6IBgRWKWWSsouQ7x"
  },
  {
    id: "little-witch",
    title: "Game Little Witch: The Wanderer",
    images: [
      "/images/little1.jpg",
      "/images/little2.jpg",
      "/images/little3.jpg"
    ],
    fullDescription: "A side-scrolling adventure game inspired by Space Impact, featuring 3D assets and a magical witch theme. The game includes 15 levels with progressive difficulty and a character selection system. I contributed as a game programmer, developing key mechanics such as level-locking logic, enemy movement and shooting behavior, and integrating a custom Arduino-based joystick controller. The project showcases both gameplay balance and hardware interaction.",
    tags: ["Game", "Unity", "3D", "Arduino Controller"],
    modalType: "youtube",
    embedUrl: "https://www.youtube.com/embed/Bu-Tcuuw-yU?si=gvdlVxFzqDCSv3oL"
  },
  {
    id: "bike-simulator",
    title: "Bike Simulator PT. XYZ",
    images: [
      "/images/sumitomo1.png",
      "/images/sumitomo2.png",
      "/images/sumitomo3.jpg"
    ],
    fullDescription: "A motorcycle driving simulator developed using Unity, designed to provide a realistic riding experience from public roads to the final destination at PT. XYZ. The simulation features traffic systems, dynamic obstacles, and immersive road environments that reflect real-life driving challenges. I served as the game programmer, responsible for implementing traffic NPC movement and logic, motorcycle engine sound system, player scoring mechanics, and full hardware integration using Arduino sensors attached to a real motorcycle frame. The simulator was used for training and received positive feedback for its realism and functionality.",
    tags: ["Simulation", "Unity", "Embedded Systems Integrated", "Arduino Controller"],
    modalType: "gdrive",
    embedUrl: "https://drive.google.com/file/d/1wIdemcbPuNke-AauVveo_epg4kZE0ccP/preview"
  },
  {
    id: "journal",
    title: "Journaling Project Monitoring",
    images: [
      "/images/journal1.png",
      "/images/journal2.png",
      "/images/journal3.png",
      "/images/journal4.png"
    ],
    fullDescription: "The Journaling Project Monitoring website is a web-based application designed to help students submit weekly journals or logbooks based on the progress of their project work in specific courses. In this project, I contributed as a UI/UX Designer and Front-End Developer, focusing on creating an intuitive user interface, improving user experience, and developing responsive front-end features to support efficient project monitoring and journal submission.",
    tags: ["Website Application", "Laravel", "PHP", "MySQL", "JavaScript"],
    modalType: "youtube",
    embedUrl: "https://www.youtube.com/embed/kmXJZ1j3f5c?si=TZBpjHOokv22fcfm"
  },
  {
    id: "health-app",
    title: "StuHealth: Mobile Health Application",
    images: [
      "/images/health1.png",
      "/images/health2.png",
      "/images/health3.png",
      "/images/health4.png",
      "/images/health5.png"
    ],
    fullDescription: "StuHealth is a mobile health application designed to help students access health information and healthcare services more easily, with the goal of improving health awareness and supporting students throughout their academic journey through features such as health education, health consultations, and nearby healthcare facility search. In this project, I worked as a Back-End Mobile Developer, responsible for developing the nearby healthcare facility feature, implementing the chat system, and managing database integration using Firebase.",
    tags: ["Mobile Application", "Flutter", "Dart", "Firebase"],
    modalType: "youtube",
    embedUrl: "https://www.youtube.com/embed/7gyh-_LQjF0?si=WUuG1E5nLIc-3bOd"
  },
  {
    id: "smk",
    title: "Video Safety Induction SMK Negeri 1 Batam",
    images: [
      "/images/smk1.png",
      "/images/smk2.png",
      "/images/smk3.png",
      "/images/smk4.png",
      "/images/smk5.png",
      "/images/smk6.png"
    ],
    fullDescription: "The Safety Induction Video for SMK Negeri 1 Batam provides guidance on the route from the main entrance gate to the Convention Center building while also explaining the rules and restrictions within the area. This project was created as an introductory video to familiarize visitors with the school environment, especially the Convention Center, in order to assist guests visiting the institution. In this project, I contributed as the Producer and Video Editor, overseeing the production process and editing the video to deliver clear and engaging visual information.",
    tags: ["Video", "Adobe Premiere Pro", "Videography", "Video Editing"],
    modalType: "youtube",
    embedUrl: "https://www.youtube.com/embed/b8zXtPXopXM?si=fNPENo8PQL2yFut0"
  },
  {
    id: "safety-labkesmas",
    title: "Video Safety Induction Balai Labkesmas Batam",
    images: [
      "/images/safety-labkesmas1.png"
    ],
    fullDescription: "The Safety Induction Video for Balai Laboratorium Kesehatan Masyarakat Batam was created to provide visitors, employees, and internship participants with important information regarding workplace safety procedures, facility areas, and operational guidelines within the laboratory environment. The video aims to improve safety awareness and help audiences better understand the rules, emergency procedures, and proper conduct while carrying out activities inside the institution. In this project, I worked as a Videographer and Video Editor, responsible for capturing visual footage and editing the video into an informative and engaging safety induction presentation.",
    tags: ["Video", "CapCut Desktop", "Videography", "Video Editing", "Adobe Illustrator"],
    modalType: "gdrive",
    embedUrl: "https://drive.google.com/file/d/1zgbOR-qbHRm0lotWOVWwUbqcm_EL8VDj/preview"
  },
  {
    id: "reels",
    title: "Video Reels Balai Labkesmas Batam",
    images: [
      "/images/reels1.jpeg",
      "/images/reels2.png",
      "/images/reels3.png"
    ],
    fullDescription: "The Reels Video Production project for Balai Laboratorium Kesehatan Masyarakat Batam focused on creating engaging and informative short-form video content for social media platforms to support public health campaigns, educational outreach, and institutional branding. The videos were designed to deliver health-related information in a creative, concise, and visually appealing format to increase audience engagement and awareness. In this project, I worked as a Videographer and Video Editor, responsible for capturing footage, organizing visual storytelling concepts, and editing the content into dynamic and impactful reels videos.",
    tags: ["Short Video", "CapCut Desktop", "Adobe Illustrator", "Videography", "Video Editing"],
    linkUrl: "https://www.instagram.com/labkesmas.batam/"
  },
  {
    id: "computerlab",
    title: "Computer Laboratory Installation at SMA Negeri 18 Batam",
    images: [
      "/images/sma1.jpeg",
      "/images/sma2.jpeg",
      "/images/sma3.jpeg",
      "/images/sma4.jpeg",
      "/images/sma5.jpeg"
    ],
    fullDescription: "The Computer Laboratory Installation project at SMA Negeri 18 Batam involved setting up and preparing the computer laboratory infrastructure to support educational and practical learning activities. The project included computer setup, network configuration, and ensuring stable connectivity throughout the laboratory environment. In this project, I worked as a Computer and Network Installation Technician, responsible for computer installation, LAN cable crimping, connecting network devices to switches, and configuring access points to establish a functional and reliable network system.",
    tags: ["Computer & Network", "Computer Installation", "Network Installation"],
    modalType: "customText",
    customText: "Documentation coming soon."
  },
  {
    id: "blynk",
    title: "ESP32-Based Multi-Sensor Temperature and Humidity Monitoring Simulation Integrated with Blynk",
    images: [
      "/images/blynk1.png"
    ],
    fullDescription: "The “Multisensor Room Prototype” project is an Internet of Things (IoT)-based room monitoring and automation system powered by the Espressif Systems ESP32 microcontroller and simulated using the Wokwi platform. The system integrates DHT22, HC-SR04, and LDR sensors to monitor temperature, humidity, object distance, and room light intensity. Developed using C++ programming, the system automatically controls LED indicators and displays monitoring data on a 16x2 LCD based on real-time sensor conditions. The data is also transmitted via Wi-Fi and synchronized with the Blynk IoT cloud platform for remote monitoring through an interactive dashboard.",
    tags: ["Internet of Things", "ESP32", "Multi-Sensor", "Blynk"],
    modalType: "youtube",
    embedUrl: "https://www.youtube.com/embed/p1W03OU0Eso?si=wABZUao1olCjEQ1p"
  }
];

export const galleryData: GalleryItem[] = [
  {
    id: "exhibition",
    title: "INTI Gamecomm & Animation EXPO 2024",
    images: [
      "/images/background1.jpg",
      "/images/background2.jpg",
      "/images/background3.jpg"
    ],
    description: "Captured moments from the INTI Gamecomm & Animation EXPO 2024 at Jakarta International EXPO, North Jakarta, showcasing VR projects including Game VR Mahakarya and Game VR Battle of Riau with the DigiArs Game Development Team (2024–2025), featuring interactive setups, simulation experiences, and visitor engagement."
  }
];

export const skillsData: Skill[] = [
  { name: "Unity", desc: "2+ years", icon: "fab fa-unity" },
  { name: "C#", desc: "2+ years", icon: "fas fa-laptop-code" },
  { name: "Embedded Systems Integration", desc: "1+ years", icon: "fas fa-cogs" },
  { name: "IT Support", desc: "Technician", icon: "fas fa-headset" },
  { name: "Software", desc: "Troubleshooting", icon: "fas fa-microchip" },
  { name: "Hardware", desc: "Troubleshooting", icon: "fas fa-tools" },
  { name: "Networking", desc: "LAN & WAN", icon: "fas fa-network-wired" },
  { name: "Internet of Things", desc: "Beginner", icon: "fas fa-microchip" },
  { name: "System Administrator", desc: "Windows & Linux", icon: "fas fa-server" },
  { name: "UI/UX Design", desc: "Websites, Mobile Apps & Games", icon: "fas fa-palette" },
  { name: "Adobe Illustrator", desc: "Junior Graphic Designer", icon: "fas fa-pen-nib" },
  { name: "Canva", desc: "Junior Graphic Designer", icon: "fas fa-paint-brush" },
  { name: "Microsoft Office", desc: "Word, Excel, PowerPoint & Outlook", icon: "fas fa-file-word" },
  { name: "Figma", desc: "UI/UX Design", icon: "fab fa-figma" },
  { name: "Video Editing", desc: "Adobe Premiere Pro & CapCut", icon: "fas fa-film" },
  { name: "Videography", desc: "Smartphone & DSRL Camera", icon: "fas fa-video" },
  { name: "Photography", desc: "Smartphone & DSRL Camera", icon: "fas fa-camera-retro" },
  { name: "Leadership & Teamwork", desc: "With Team", icon: "fas fa-users" },
  { name: "Time Management", desc: "Schedule & Deadline Management", icon: "fas fa-clock" },
  { name: "Creative Problem Solving", desc: "With Logic & Creativity", icon: "fas fa-lightbulb" },
  { name: "Communication & Collaboration", desc: "With Public & With Team", icon: "fas fa-user-friends" },
  { name: "Attention to Detail", desc: "Checking & Refining", icon: "fas fa-search-plus" }
];

export const experienceData: ExperienceItem[] = [
  {
    company: "PT SMOE Indonesia",
    role: "IT Programmer",
    type: "Full-time",
    period: "Jun 2026 - Present",
    duration: "2 mos",
    location: "Batam, Riau Islands, Indonesia",
    details: [
      "Responsible for building and developing web applications using Microservices architecture, employing gRPC for fast service communication and Apache Kafka for event-driven message queuing.",
      "Created the mobile application using Flutter and backend Spring Boot.",
      "Designed and documented robust API endpoints using Swagger UI, while conducting web testing and Quality Assurance (QA) to guarantee overall system reliability."
    ],
    skills: ["Flutter", "Spring Boot", "Microservices", "Apache Kafka", "gRPC", "PostgreSQL", "Swagger UI", "Web Testing", "Quality Assurance (QA)", "Back-End Web Development", "Git"]
  },
  {
    company: "Balai Laboratorium Kesehatan Masyarakat Batam",
    role: "IT Officer",
    type: "Internship",
    period: "Nov 2025 - May 2026",
    duration: "7 mos",
    location: "Batam · On-site",
    details: [
      "Participant of the Graduate Internship Program Batch 2 organized by the Ministry of Manpower, managing and maintaining computer systems and networks to ensure high operational reliability.",
      "Managed logistics inventory data for laboratory media, reagents, and consumables utilizing the FIFO method to prevent expirations and maintain stock accuracy.",
      "Provided IT helpdesk support, hardware troubleshooting, network maintenance, and produced multimedia digital video content for institutional socialization and documentation."
    ],
    skills: ["IT Support", "Technical Support", "Network Administration", "FIFO Inventory", "Hardware Troubleshooting", "Video Editing", "Multimedia Production", "Computer Administration", "System Maintenance", "Logistics Data Management", "Data Processing", "Communication", "Collaboration", "Problem Solving"]
  },
  {
    company: "DigiArs Studios",
    role: "Game Programmer",
    type: "Internship",
    period: "Aug 2024 - Jul 2025",
    duration: "1 yr",
    location: "Batam, Riau Islands, Indonesia · On-site",
    details: [
      "Developed and implemented core game mechanics, system logic, player controls, and interactive environments in the Unity engine for casual, simulation, and Virtual Reality (VR) genres.",
      "Actively involved in the entire game development lifecycle, including visual/audio asset integration, functional testing, and debugging.",
      "Collaborated with designers and developers to optimize performance and translate design concepts into stable, highly immersive gameplay features."
    ],
    skills: ["Unity", "Game Programming", "C#", "Virtual Reality (VR)", "Game Mechanics", "Debugging", "Performance Optimization", "Gameplay Logic", "3D Mathematics", "Team Collaboration", "Asset Integration"]
  },
  {
    company: "PT. SIIX ELECTRONICS INDONESIA",
    role: "IT Support Technician",
    type: "Internship",
    period: "Jan 2020 - Mar 2020",
    duration: "3 mos",
    location: "Batam, Riau Islands, Indonesia",
    details: [
      "Provided IT Support and helpdesk services for company operations across office and production environments, resolving daily hardware and software issues.",
      "Monitored and maintained CCTV systems utilizing Raspberry Pi infrastructure and performed LAN network troubleshooting.",
      "Maintained computer systems and peripherals (PCs, printers) while providing technical assistance for Microsoft Office installations and configurations."
    ],
    skills: ["Computer Hardware Troubleshooting", "Network Troubleshooting", "CCTV Monitoring", "Raspberry Pi", "LAN Networking", "Microsoft Office", "Technical Support", "Helpdesk Services"]
  }
];
