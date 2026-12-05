/* =====================================================================
   PORTFOLIO CONTENT
   ---------------------------------------------------------------------
   This is the ONLY file you need to edit to update the portfolio.

   - SITE      -> your personal info, bio, socials, stats, software.
   - PROJECTS  -> one entry per project. The first image is the cover.

   Images: put your renders in /assets/images/<project-id>/ and reference
   them like "assets/images/riverside-residence/01.jpg".
   The placeholder images below come from picsum.photos (random photos)
   and should be replaced with your own renders.
   ===================================================================== */

// Helper for placeholder images — delete once you use your own renders.
const ph = (seed, w = 1920, h = 1080) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

window.SITE = {
  name: "Jhonny Valdes",
  role: "3D Artist",
  location: "Available worldwide · Remote",
  email: "hello@example.com",
  heroLines: ["Crafting worlds", "pixel by pixel."],
  heroSubtitle:
    "Architectural visualization, game environments and product renders — built with obsession for light, material and detail.",
  social: [
    { label: "ArtStation", url: "https://www.artstation.com/" },
    { label: "LinkedIn", url: "https://www.linkedin.com/" },
    { label: "Instagram", url: "https://www.instagram.com/" },
    { label: "Behance", url: "https://www.behance.net/" },
  ],
  about: [
    "I'm a 3D artist with years of experience turning ideas into images. My work spans architectural visualization, real-time game environments, interiors and product rendering.",
    "I care about the things that make an image believable: physically accurate light, honest materials and a composition that tells a story. Whether it's a residential project for an architecture studio or a modular environment for a game, I bring the same attention to detail.",
  ],
  portrait: ph("artist-portrait", 900, 1100),
  stats: [
    { value: 10, suffix: "+", label: "Years in 3D" },
    { value: 120, suffix: "+", label: "Projects delivered" },
    { value: 40, suffix: "+", label: "Happy clients" },
  ],
  services: ["Architectural Visualization", "Game Environments", "Interior Design Renders", "Product Visualization", "Texturing & Look-dev", "Real-time / Unreal Engine"],
  software: ["3ds Max", "Blender", "Unreal Engine 5", "Corona Renderer", "V-Ray", "Substance Painter", "Substance Designer", "ZBrush", "Photoshop", "Marmoset Toolbag", "SketchUp", "D5 Render"],
};

window.PROJECTS = [
  {
    id: "riverside-residence",
    title: "Riverside Residence",
    category: "Architecture",
    year: 2024,
    client: "Studio Arq",
    role: "Modeling, lighting, rendering, post-production",
    software: ["3ds Max", "Corona Renderer", "Photoshop"],
    featured: true,
    description:
      "Exterior visualization for a contemporary residence on the river bank. The goal was to capture the warm golden-hour light and the dialogue between concrete, wood and water.",
    images: [ph("riverside-1"), ph("riverside-2"), ph("riverside-3"), ph("riverside-4")],
  },
  {
    id: "ashen-keep",
    title: "Ashen Keep",
    category: "Games",
    year: 2024,
    client: "Personal project",
    role: "Environment art, modular kit, materials, lighting",
    software: ["Unreal Engine 5", "Blender", "Substance Painter", "Substance Designer"],
    featured: true,
    description:
      "A ruined fortress environment built in Unreal Engine 5. Fully modular kit, tileable materials authored in Substance Designer and Lumen lighting for a moody, volumetric atmosphere.",
    images: [ph("ashen-1"), ph("ashen-2"), ph("ashen-3"), ph("ashen-4"), ph("ashen-5")],
  },
  {
    id: "urban-tower",
    title: "Urban Tower Competition",
    category: "Architecture",
    year: 2023,
    client: "International competition",
    role: "Visualization lead",
    software: ["3ds Max", "V-Ray", "Photoshop"],
    featured: true,
    description:
      "Competition imagery for a 40-storey mixed-use tower. A set of aerial and street-level images designed to communicate scale, program and the building's relationship with the city.",
    images: [ph("tower-1"), ph("tower-2"), ph("tower-3")],
  },
  {
    id: "nordic-loft",
    title: "Nordic Loft",
    category: "Interior",
    year: 2023,
    client: "Interior design studio",
    role: "Modeling, materials, rendering",
    software: ["3ds Max", "Corona Renderer"],
    featured: false,
    description: "Soft daylight, natural textures and a restrained palette for a Scandinavian-inspired loft interior.",
    images: [ph("loft-1"), ph("loft-2"), ph("loft-3")],
  },
  {
    id: "sci-fi-hangar",
    title: "Sci-Fi Hangar Bay",
    category: "Games",
    year: 2023,
    client: "Indie studio",
    role: "Environment art",
    software: ["Unreal Engine 5", "Blender", "Substance Painter"],
    featured: true,
    description: "A real-time hangar bay environment with trim-sheet workflows, decals and a strong lighting narrative.",
    images: [ph("hangar-1"), ph("hangar-2"), ph("hangar-3")],
  },
  {
    id: "chronograph",
    title: "Chronograph Watch",
    category: "Product",
    year: 2022,
    client: "Commercial",
    role: "Modeling, look-dev, studio lighting",
    software: ["Blender", "Substance Painter", "Photoshop"],
    featured: false,
    description: "High-detail product visualization of a luxury chronograph, focused on metal and glass shading.",
    images: [ph("watch-1"), ph("watch-2"), ph("watch-3")],
  },
  {
    id: "desert-outpost",
    title: "Desert Outpost",
    category: "Games",
    year: 2022,
    client: "Personal project",
    role: "Environment art",
    software: ["Unreal Engine 5", "ZBrush", "Substance Painter"],
    featured: false,
    description: "A sun-bleached outpost in the middle of the dunes — sculpted rock formations and weathered props.",
    images: [ph("desert-1"), ph("desert-2"), ph("desert-3")],
  },
  {
    id: "coastal-villa",
    title: "Coastal Villa",
    category: "Architecture",
    year: 2022,
    client: "Private client",
    role: "Full visualization",
    software: ["3ds Max", "Corona Renderer", "Photoshop"],
    featured: false,
    description: "Day and dusk visualization for a cliffside villa overlooking the sea.",
    images: [ph("villa-1"), ph("villa-2"), ph("villa-3")],
  },
  {
    id: "minimal-kitchen",
    title: "Minimal Kitchen",
    category: "Interior",
    year: 2021,
    client: "Furniture brand",
    role: "Rendering & post-production",
    software: ["3ds Max", "V-Ray"],
    featured: false,
    description: "Catalog imagery for a minimalist kitchen line.",
    images: [ph("kitchen-1"), ph("kitchen-2")],
  },
  {
    id: "abandoned-station",
    title: "Abandoned Station",
    category: "Games",
    year: 2021,
    client: "Personal project",
    role: "Environment & prop art",
    software: ["Blender", "Substance Painter", "Marmoset Toolbag"],
    featured: false,
    description: "A forgotten subway station reclaimed by nature. Prop set presented in Marmoset Toolbag.",
    images: [ph("station-1"), ph("station-2"), ph("station-3")],
  },
  {
    id: "wireless-headphones",
    title: "Wireless Headphones",
    category: "Product",
    year: 2021,
    client: "Commercial",
    role: "Modeling & rendering",
    software: ["Blender", "Photoshop"],
    featured: false,
    description: "Hero shots and exploded views for a wireless headphone launch campaign.",
    images: [ph("headphones-1"), ph("headphones-2")],
  },
  {
    id: "museum-pavilion",
    title: "Museum Pavilion",
    category: "Architecture",
    year: 2020,
    client: "Architecture studio",
    role: "Visualization",
    software: ["SketchUp", "D5 Render", "Photoshop"],
    featured: false,
    description: "Concept imagery for a lightweight timber pavilion in a public park.",
    images: [ph("pavilion-1"), ph("pavilion-2"), ph("pavilion-3")],
  },
];
