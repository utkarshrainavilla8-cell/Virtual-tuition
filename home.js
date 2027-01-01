// RAINOVA home page: every Class 12 physics chapter.
// A chapter stays locked until it has a start() that opens its lessons (see index.html).
const CHAPTERS = [
  {title:'Electric Charges and Fields', hue:255, icon:'<circle cx="12" cy="12" r="5"/><path d="M12 9.5v5M9.5 12h5M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M19.4 4.6l-2.1 2.1M6.7 17.3l-2.1 2.1"/>'},
  {title:'Electrostatic Potential and Capacitance', hue:205, icon:'<path d="M2 12h7M15 12h7M9 5v14M15 5v14"/>'},
  {title:'Current Electricity', hue:38, icon:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'},
  {title:'Moving Charges and Magnetism', hue:165, icon:'<circle cx="12" cy="12" r="2.2"/><path d="M12 4a8 8 0 0 1 8 8M12 20a8 8 0 0 1-8-8M17.500 10.200 20 12.200l1.800-2.600M6.500 13.800 4 11.800l-1.800 2.600"/>'},
  {title:'Magnetism and Matter', hue:345, icon:'<path d="M5 3v9a7 7 0 0 0 14 0V3h-4.500v9a2.500 2.500 0 0 1-5 0V3zM5 7.500h4.500M14.500 7.500H19"/>'},
  {title:'Electromagnetic Induction', hue:20, icon:'<path d="M2 15h2.500a2.500 3.500 0 0 1 5 0a2.500 3.500 0 0 1 5 0a2.500 3.500 0 0 1 5 0H22M8 5h8M13.500 2.500 16 5l-2.500 2.500"/>'},
  {title:'Alternating Current', hue:188, icon:'<circle cx="12" cy="12" r="10"/><path d="M6 12c1.500-5 4.500-5 6 0s4.500 5 6 0"/>'},
  {title:'Electromagnetic Waves', hue:285, icon:'<path d="M2 12c2.500-9 7.500-9 10 0s7.500 9 10 0M2 12h20M7 5.500V12M17 18.500V12"/>'},
  {title:'Ray Optics and Optical Instruments', hue:215, icon:'<path d="M12 3c3.500 4.500 3.500 13.500 0 18-3.500-4.500-3.500-13.500 0-18zM2 8h8.500L21 16M2 16h8.500L21 8"/>'},
  {title:'Wave Optics', hue:265, icon:'<path d="M4 3v5M4 11v2M4 16v5M8 8.500a5 5 0 0 1 0 7M12 6a9 9 0 0 1 0 12M16 3.500a13 13 0 0 1 0 17"/>'},
  {title:'Dual Nature of Radiation and Matter', hue:320, icon:'<path d="M2 7c1.200-3 2.800-3 4 0s2.800 3 4 0M10 7l4 4.500M14 11.500l-3.200-.4M14 11.500l-.2-3.200"/><circle cx="17" cy="16.500" r="4"/>'},
  {title:'Atoms', hue:145, icon:'<ellipse cx="12" cy="12" rx="10.500" ry="4.200"/><ellipse cx="12" cy="12" rx="10.500" ry="4.200" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10.500" ry="4.200" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.600"/>'},
  {title:'Nuclei', hue:8, icon:'<circle cx="8.500" cy="9" r="4.200"/><circle cx="15.500" cy="9" r="4.200"/><circle cx="8.500" cy="15.500" r="4.200"/><circle cx="15.500" cy="15.500" r="4.200"/>'},
  {title:'Semiconductor Electronics: Materials, Devices and Simple Circuits', hue:175, icon:'<path d="M2 12h6M16 12h6M8 6v12l8-6zM16 6v12"/>'}
];
