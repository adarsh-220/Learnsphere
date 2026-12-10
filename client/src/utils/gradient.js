// Six gradients. A course always gets the same one based on its title,
// so the course page matches the card on the Courses page.
const gradients = [
  "linear-gradient(135deg, #6366f1, #8b5cf6)",
  "linear-gradient(135deg, #ec4899, #f97316)",
  "linear-gradient(135deg, #0ea5e9, #6366f1)",
  "linear-gradient(135deg, #10b981, #0ea5e9)",
  "linear-gradient(135deg, #f59e0b, #ef4444)",
  "linear-gradient(135deg, #8b5cf6, #ec4899)",
];

export const pickGradient = (text) => {
  let sum = 0;
  for (const ch of text) sum += ch.charCodeAt(0);
  return gradients[sum % gradients.length];
};