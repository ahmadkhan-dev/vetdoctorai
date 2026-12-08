/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  corePlugins: {
    // The rest of the site was built on plain CSS with browser default
    // element styling in mind (headings, buttons, lists, etc.). Preflight's
    // reset would shift all of that, so we only want Tailwind's utility
    // classes (the ones the tool pages actually use) — not its base reset.
    preflight: false,
  },
  theme: {
    extend: {},
  },
  plugins: [],
};
