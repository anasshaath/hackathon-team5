// Illustration content for the product pictures on the home page (the catalogue window and the
// feature cards). These are not real courses and are never shown as data: the "Featured courses"
// section loads real published courses from GET /courses.

export type PreviewCategory = "Programming" | "Design" | "Data" | "Business";

export const previewCategories: PreviewCategory[] = ["Programming", "Design", "Data", "Business"];

export const previewCourses: { title: string; category: PreviewCategory; sections: number }[] = [
  { title: "JavaScript Basics", category: "Programming", sections: 8 },
  { title: "UI Design Fundamentals", category: "Design", sections: 6 },
  { title: "Python for Data Analysis", category: "Data", sections: 9 },
  { title: "Digital Marketing Basics", category: "Business", sections: 5 },
  { title: "Web Apps with React", category: "Programming", sections: 10 },
  { title: "SQL Essentials", category: "Data", sections: 7 },
  { title: "Project Management", category: "Business", sections: 6 },
  { title: "Node.js APIs", category: "Programming", sections: 9 },
];

export const previewSections = ["Introduction", "Setting up your tools", "Your first project"];
