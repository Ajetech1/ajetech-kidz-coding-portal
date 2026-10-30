// Course catalogue shown in "Course(s) Covered". Edit freely.
export const COURSES = [
  { code: "01", name: "Introduction to Computer Science" },
  { code: "02", name: "Coding & Fundamental Concepts" },
  { code: "03", name: "Scratch Programming" },
  { code: "04", name: "Artificial Intelligence" },
  { code: "05", name: "Graphic Design" },
  { code: "06", name: "Game Development" },
  { code: "07", name: "Web Development" },
  { code: "08", name: "Python Programming" },
  { code: "09", name: "Mobile App Development" },
  { code: "10", name: "Robotics & IoT" },
];
export const courseLabel = (code) => {
  const c = COURSES.find((x) => x.code === code);
  return c ? `${c.code} - ${c.name}` : code;
};
