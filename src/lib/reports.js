// Report workflow, matching the Kidz Tech tutor portal flow:
//   Save as Draft        -> "draft"           (tutor can keep editing)
//   Submit for Review    -> "pending"         (awaiting management review)
//   Admin approves       -> "approved_admin"  (shown as "Approved (Manager)")
//   Director approves    -> "approved"        (shown as "Approved (Director)",
//                                              visible to the student)
//   Admin/Director sends -> "returned"        (back to tutor for modification;
//   it back                                    resubmitting -> "pending")
export const REPORT_STATUSES = [
  "draft",
  "pending",
  "approved_admin",
  "approved",
  "returned",
];

export const REPORT_STATUS_LABEL = {
  draft: "Draft",
  pending: "Pending",
  submitted: "Pending",
  approved_admin: "Approved (Manager)",
  approved: "Approved (Director)",
  returned: "Returned",
};

// Reports created before this restructure used "submitted" for the
// awaiting-review state. Treat it as "pending" so existing Atlas
// documents keep working without a data migration.
export const LEGACY_PENDING = "submitted";

export function normalizeReportStatus(status) {
  return status === LEGACY_PENDING ? "pending" : status;
}

export function isPendingReview(status) {
  return status === "pending" || status === LEGACY_PENDING;
}

// Mongo filter matching a UI status value, including legacy documents
// and the portal's "To do (draft or returned)" filter.
export function reportStatusFilter(status) {
  if (status === "pending" || status === "submitted")
    return { $in: ["pending", LEGACY_PENDING] };
  if (status === "todo") return { $in: ["draft", "returned"] };
  return status;
}

// "Courses Covered" options on /tutor/reports/create, in form order.
export const REPORT_COURSES = [
  "Introduction to Computer Science",
  "Introduction to Coding",
  "Scratch Programming",
  "Artificial Intelligence",
  "Graphic Design",
  "Game Development",
  "Mobile App Development",
  "Website Development",
  "Python Programming",
  "Digital Literacy",
  "Machine Learning",
  "Robotics"
];

// Skills offered per course in the "Select Skills" / "Select New Skills"
// modal (228 predefined skills). Tutors can also add a custom skill
// from the modal.
export const COURSE_SKILLS = {
  "Introduction to Computer Science": [
    "Computer hardware components (monitor, keyboard, mouse, CPU)",
    "Operating system basics (Windows/Mac navigation)",
    "File management (creating, saving, organizing folders)",
    "Basic typing and keyboard shortcuts",
    "Using the mouse (clicking, dragging, right-click)",
    "Desktop navigation and icons",
    "Computer software vs hardware understanding",
    "Internet safety and digital citizenship",
    "Modern types of computers"
  ],
  "Introduction to Coding": [
    "Understanding what coding/programming is",
    "Algorithm concepts and creation",
    "Sequences (step-by-step instructions)",
    "Loops (repetition)",
    "Debugging basics",
    "Functions and procedures",
    "Coordinates and positioning",
    "Binary concepts",
    "Arrays and data organization",
    "Programming language types and uses",
    "Careers in coding"
  ],
  "Scratch Programming": [
    "Scratch interface and stage",
    "Sprites and costumes",
    "Backdrops and stage design",
    "Motion blocks (move, turn, glide)",
    "Looks blocks (say, show, hide, size)",
    "Sound blocks and music",
    "Events (when green flag clicked, key press)",
    "Control blocks (wait, repeat, forever)",
    "Sensing blocks (touching, ask and wait)",
    "Operators (math and comparison)",
    "Variables and score keeping",
    "Broadcast messages",
    "Cloning sprites",
    "Pen extension drawing",
    "Custom blocks (My Blocks)",
    "Lists and data",
    "Conditional logic (if/else)",
    "Loops (repeat until, forever)",
    "Coordinates (x, y positioning)",
    "Animation techniques",
    "Game mechanics (collision, scoring)",
    "Storytelling and dialogue",
    "Interactive projects",
    "Debugging Scratch projects",
    "Remix and sharing projects",
    "Sound recording and editing",
    "Video sensing extension"
  ],
  "Artificial Intelligence": [
    "What is Artificial Intelligence",
    "Machine learning basics",
    "Training data concepts",
    "Image recognition",
    "Speech recognition",
    "Chatbots and virtual assistants",
    "AI in everyday life",
    "Neural networks introduction",
    "Supervised vs unsupervised learning",
    "AI ethics and bias",
    "Natural language processing basics",
    "Computer vision",
    "Recommendation systems",
    "Generative AI (text/image)",
    "Prompt engineering basics",
    "AI tools for creativity",
    "Robotics and AI",
    "Future of AI careers"
  ],
  "Graphic Design": [
    "Design principles (contrast, alignment, repetition, proximity)",
    "Color theory and palettes",
    "Typography and fonts",
    "Layout and composition",
    "Canva interface and templates",
    "Logo design basics",
    "Poster and flyer design",
    "Social media graphics",
    "Image editing and cropping",
    "Layers and grouping",
    "Shapes and icons",
    "Branding basics",
    "Photo manipulation",
    "Exporting designs (PNG, JPG, PDF)",
    "Presentation design"
  ],
  "Game Development": [
    "Game design concepts",
    "Game mechanics and rules",
    "Player controls and movement",
    "Collision detection",
    "Scoring and lives systems",
    "Levels and progression",
    "Enemies and AI behavior",
    "Sprites and animation",
    "Sound effects and music in games",
    "User interface (menus, HUD)",
    "Physics basics (gravity, velocity)",
    "Platformer games",
    "Maze games",
    "Puzzle games",
    "Racing games",
    "Shooting games",
    "Multiplayer concepts",
    "Game testing and debugging",
    "Story and character design",
    "Power-ups and collectibles",
    "Publishing/sharing games"
  ],
  "Mobile App Development": [
    "App design principles",
    "User interface (UI) design",
    "User experience (UX) basics",
    "Screens and navigation",
    "Buttons and interactions",
    "Text input and forms",
    "Images and media in apps",
    "Lists and data display",
    "Variables in apps",
    "Conditional logic in apps",
    "Loops in apps",
    "Functions in apps",
    "APIs and data fetching",
    "Maps and location",
    "Camera and photo features",
    "Sound and music in apps",
    "Animation in apps",
    "Games in mobile apps",
    "Social features",
    "Notifications",
    "Local storage/data persistence",
    "App icons and branding",
    "Prototyping with Figma",
    "MIT App Inventor basics",
    "Thunkable basics",
    "Block-based app building",
    "Testing on devices",
    "Publishing to app stores",
    "App monetization basics",
    "Sensors (accelerometer, etc.)",
    "Bluetooth connectivity",
    "Database integration",
    "User authentication",
    "Chat/messaging features",
    "E-commerce app features",
    "Accessibility in apps",
    "App performance optimization"
  ],
  "Website Development": [
    "HTML structure and tags",
    "Headings, paragraphs, and text formatting",
    "Links and navigation",
    "Images and media",
    "Lists (ordered/unordered)",
    "Tables",
    "Forms and inputs",
    "Semantic HTML",
    "CSS basics and selectors",
    "Colors, fonts, and text styling",
    "Box model (margin, padding, border)",
    "Flexbox layout",
    "CSS Grid layout",
    "Responsive design/media queries",
    "JavaScript basics",
    "Variables and data types",
    "Functions and events",
    "DOM manipulation",
    "Interactive elements (buttons, alerts)",
    "Website hosting/deployment",
    "Domain names",
    "GitHub and version control",
    "VS Code editor",
    "Bootstrap/Tailwind frameworks",
    "Website design principles",
    "SEO basics",
    "Web accessibility"
  ],
  "Python Programming": [
    "Python syntax and indentation",
    "Print statements and input",
    "Variables and data types",
    "Strings and string methods",
    "Numbers and math operations",
    "Conditional statements (if/elif/else)",
    "Loops (for and while)",
    "Lists and list methods",
    "Dictionaries",
    "Functions and parameters",
    "Modules and imports",
    "File handling",
    "Error handling (try/except)",
    "Object-oriented programming basics",
    "Python projects (games, calculators)"
  ],
  "Digital Literacy": [
    "Internet browsing and search",
    "Email basics",
    "Online safety and privacy",
    "Password security",
    "Digital citizenship",
    "Social media awareness",
    "Identifying fake news/misinformation",
    "Copyright and plagiarism",
    "Cloud storage (Google Drive, etc.)",
    "Google Docs/Word processing",
    "Google Sheets/Spreadsheets",
    "Google Slides/Presentations",
    "Video conferencing (Zoom/Meet)",
    "Online collaboration tools",
    "File types and downloads",
    "Cyberbullying awareness",
    "Digital footprint",
    "Online shopping safety",
    "Productivity tools"
  ],
  "Machine Learning": [
    "What is machine learning",
    "Types of ML (supervised, unsupervised, reinforcement)",
    "Data collection and preparation",
    "Training and testing data",
    "Classification models",
    "Regression models",
    "Decision trees",
    "Neural networks",
    "Image classification",
    "Text classification",
    "Teachable Machine",
    "ML in Scratch/Python",
    "Model accuracy and evaluation",
    "Bias in data",
    "Real-world ML applications",
    "ML ethics"
  ],
  "Robotics": [
    "What is robotics",
    "Robot components (sensors, motors, controllers)",
    "Building robot structures",
    "Programming robot movement",
    "Sensors (ultrasonic, light, touch)",
    "Line following",
    "Obstacle avoidance",
    "Remote control",
    "Autonomous behavior",
    "LEGO Mindstorms/Spike",
    "Arduino basics",
    "Circuits and electronics basics",
    "Robotics competitions/challenges"
  ]
};

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
