// Edit this file, then run: node scripts/generate.mjs && node scripts/cards.mjs
export default {
  name: "Sawarin Denmani",
  thaiName: "สวรินทร์ เด็นมานิ๊ (มะ)",
  title: "Enjoys solving problems and building things with code.",
  school: "Computer Science, Songkhla Rajabhat University",
  tagline: "Backend  /  REST APIs  /  Database Design",
  githubUser: "sawarindev2005",
  // Colours are in scripts/theme.mjs.
  // Cards are drawn by scripts/cards.mjs into assets/. Images come from screenshots/.
  // A featured project gets a text card plus a picture of its screens (layout: phones, windows or scene).
  featured: [{
    layout: "phones",
    slug: "myora", title: "Myora", kind: "Flutter mobile app · In development",
    summary: "A Thai workout app built around a 3D muscle model you can rotate, zoom and tap.",
    points: ["Tap muscles to build a workout from 51 exercises", "Works offline, signing in is optional", "Suggests the next target from sets you logged", "GPS distance for running, walking and cycling"],
    stack: ["Flutter", "Dart", "Express", "MySQL"],
    screens: ["myora-today", "myora-exercise", "myora-body"],
  }, {
    layout: "windows",
    slug: "ai-game-lab", title: "AI Game Lab", kind: "Teaching website · Live",
    summary: "A class website I use to teach younger students how to make games with AI.",
    points: ["8 sample games to play before making their own", "Students submit finished games through a form", "Pixel art and 8-bit sound made entirely in code", "Live at aigamelab-th.vercel.app"],
    stack: ["React", "Vite", "Three.js", "Web Audio"],
    screens: ["ai-game-lab-games", "ai-game-lab-home"],
  }, {
    layout: "scene",
    slug: "fuji-snow", title: "Fuji Snow Hangout", kind: "Roblox world · Live",
    summary: "A snowy Japanese village under Mt. Fuji and the aurora, made for relaxing with friends.",
    points: ["Shared music, rideable deer and photo mode", "6 table games to play together", "Day and night cycle, up to 30 players", "Scripted in Luau with AI assistance"],
    stack: ["Roblox Studio", "Luau"],
    screens: ["fuji-snow"],
  }],
  projects: [
    {
      slug: "songkhla-sos", title: "Songkhla SOS", kind: "Team of 5 · I built the backend API and database",
      summary: "Flood relief system for Hat Yai: request help, find shelters and assign rescue teams.",
      points: ["Role-based access for 4 user types with JWT", "Public map API never returns callers' phone numbers"],
      stack: ["Express", "MySQL", "Next.js", "Leaflet"],
    },
    {
      slug: "car-booking", title: "Car Rental Booking", kind: "Full-stack web app",
      summary: "Online car rental with bookings, payment slip approval, reviews and revenue reports.",
      points: ["Row locking prevents double bookings", "123 backend tests on a real MySQL database"],
      stack: ["Java", "Spring Boot", "MySQL", "React", "Docker"],
    },
    {
      slug: "shariah-stock-watch", title: "Shariah Stock Watch", kind: "Full-stack web app",
      summary: "Market heatmap, prices and candlestick charts for Shariah-screened Thai and US stocks.",
      points: ["Price alerts sent by Discord bot", "Daily news digest summarized by AI"],
      stack: ["TypeScript", "Express", "React", "MySQL"],
    },
    {
      slug: "discipline-board", title: "Discipline Board", kind: "Full-stack web app",
      summary: "Records absence, leave and lateness, then scores and ranks employees automatically.",
      points: ["Admins can change the scoring rules", "Tests on both backend and frontend"],
      stack: ["Java", "Spring Boot", "MySQL", "React"],
    },
  ],
  categories: [
    { title: "Languages", items: ["JavaScript", "SQL", "Java", "Python", "C"] },
    { title: "Backend", items: ["Node.js", "Express.js", "REST API", "JWT", "bcrypt", "Spring Boot (basic)"] },
    { title: "Frontend", items: ["React", "Next.js", "Vite", "Tailwind CSS", "HTML5", "CSS3"] },
    { title: "Database", items: ["MySQL", "SQLite", "Relational Schema Design"] },
    { title: "Run", items: ["Docker", "Docker Compose"] },
    { title: "Tools", items: ["Git", "GitHub", "VS Code"] },
  ],
};
