/*
 * config/defaultResume.js — the built-in default resume.
 *
 * This is the original sample data that used to be hard-coded in the editor.
 * It is seeded into MongoDB on first startup as a LOCKED record (locked:true),
 * which the API refuses to delete and the UI shows without a Delete button.
 * It remains fully editable.
 */
module.exports = {
  seedKey: "default",
  locked: true,
  name: "SAMIR AJMERI",
  role: "SOFTWARE ENGINEER  ·  6+ YRS EXP",
  email: "samirajmeri96@gmail.com",
  phone: "+91 94271 78672",
  linkedin: "linkedin.com/in/samir-ajmeri",
  location: "Rajkot, Gujarat, India",
  summary:
    "PHP Developer and Full-Stack Software Engineer with 6+ years of experience building scalable web applications and backend systems. Proficient in Laravel, CakePHP, CodeIgniter, Node.js, React.js, RESTful API development, and MySQL optimisation. Strong problem-solving and communication skills; experienced in Agile/Scrum workflows, Git version control, and cross-functional team collaboration.",
  keywords: ["PHP", "Laravel", "CakePHP", "CodeIgniter", "Node.js", "React.js", "MySQL", "REST API", "Git", "Agile", "OOP", "TDD"],
  jobs: [
    {
      title: "Software Engineer",
      company: "PetPooja (Prayosha Food Services Pvt. Ltd.) — Ahmedabad",
      dates: "Sep 2023 – Present",
      bulletsHtml:
        "<ul>" +
        "<li>Engineered and maintained scalable backend applications and REST APIs using CakePHP and Node.js, delivering 5+ product modules across a platform serving 65,000+ restaurants.</li>" +
        "<li>Architected and optimised MySQL database schemas, query performance, and data migrations to ensure high availability and stable performance at scale.</li>" +
        "<li>Integrated 4-6 third-party REST APIs and services; collaborated with a cross-functional team of 15+ engineers, QA, and product managers across Agile sprints using Git.</li>" +
        "<li>Authored technical documentation and user guides that streamlined knowledge sharing and reduced developer onboarding time across the engineering team.</li>" +
        "</ul>",
    },
    {
      title: "Full Stack Developer",
      company: "TechXperts — Rajkot",
      dates: "Jun 2020 – May 2023",
      bulletsHtml:
        "<ul>" +
        "<li>Delivered 8+ end-to-end mid-size web platforms using Laravel, CakePHP, CodeIgniter, WordPress, and React.js for clients across diverse industries.</li>" +
        "<li>Engineered secure RESTful APIs and responsive, cross-browser-compatible front-end interfaces using JavaScript and Bootstrap, ensuring seamless user experience across all devices.</li>" +
        "<li>Optimised MySQL query performance, enforced TDD practices with unit testing, and maintained comprehensive codebase documentation and release notes across a team of 8 developers.</li>" +
        "</ul>",
    },
    {
      title: "PHP Web Developer",
      company: "TJ Cloud Globe Pvt. Ltd. — Rajkot",
      dates: "Mar 2019 – Mar 2020",
      bulletsHtml:
        "<ul>" +
        "<li>Developed 3 dynamic small business websites from scratch using PHP, CodeIgniter, HTML5, CSS3, JavaScript, and MySQL, delivering fully functional client solutions end-to-end.</li>" +
        "<li>Architected database structures, wrote optimised SQL queries, and seamlessly integrated front-end interfaces with back-end functionality for robust and maintainable codebases.</li>" +
        "<li>Independently managed full project lifecycle, coordinating with a 4-member team to deliver client modules on schedule and within scope.</li>" +
        "</ul>",
    },
  ],
  projects: [
    {
      name: "Citizen Home Solution",
      url: "https://billing.myfreeconnection.com",
      label: "billing.myfreeconnection.com",
      stack: "Laravel · React.js · MySQL",
      desc: "Professional Project — Utility bill management system handling Electricity, Water & Gas with secure billing, invoice tracking, and online payments.",
    },
    {
      name: "Hostie Hub",
      url: "",
      label: "Professional Project · 2022",
      stack: "Laravel · React.js · MySQL",
      desc: "Professional Project — Retail platform for short-term rental hosts to list, manage, and sell products within their rental spaces.",
    },
    {
      name: "Stilch",
      url: "https://stilch.com",
      label: "stilch.com",
      stack: "WordPress · MySQL",
      desc: "Professional Project — AI-powered sports picks platform analysing live stats, odds, and injury data to generate daily predictions.",
    },
  ],
  skills: [
    { label: "Backend", value: "PHP, Laravel, CakePHP, CodeIgniter, WordPress, Node.js, Express.js" },
    { label: "Frontend", value: "React.js, JavaScript, jQuery, HTML5, CSS3, Bootstrap" },
    { label: "Database", value: "MySQL, SQLite" },
    { label: "API", value: "RESTful API, AJAX, JSON" },
    { label: "Dev Tools", value: "Git, GitLab, MVC, OOP, TDD" },
    { label: "Practices", value: "Agile, Scrum, Performance Optimisation, Debugging" },
    { label: "Soft Skills", value: "Problem-Solving, Team Collaboration, Communication, Attention to Detail" },
  ],
  edu_deg: "BCA — Saurashtra University",
  edu_loc: "Rajkot, Gujarat  |  2015–2018",
  edu_gpa: "GPA: 6.25 / 10",
  cert_name: "PHP Developer Certification",
  cert_org: "Tops Technology, Rajkot",
  cert_date: "Jul 2018 – Jan 2019",
  prefs: ["Flexible for remote, hybrid, or on-site roles", "Willing to relocate as needed"],
  template: "in_modern",
};
