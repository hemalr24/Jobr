const jobs = [
  {
    id: "orbit", company: "Google", mark: "G", color: "#244c82",
    title: "Junior Software Engineer", city: "Toronto, ON", work: "Hybrid", type: "Full-time",
    pay: "$75k–$90k CAD", posted: 2, skills: ["JavaScript", "React", "REST APIs"],
    summary: "Build features for a workspace scheduler and work with designers to make common tasks easier.",
    details: "Build and test scheduling features, pair with a senior engineer, and use feedback to simplify everyday workflows. This sample role is aimed at recent graduates with a web project they can walk through."
  },
  {
    id: "kiln", company: "Amazon", mark: "A", color: "#624623",
    title: "Frontend Developer", city: "Hamilton, ON", work: "Hybrid", type: "Full-time",
    pay: "$70k–$85k CAD", posted: 4, skills: ["TypeScript", "CSS", "Accessibility"],
    summary: "Build a dashboard that helps operations teams spot delivery delays and plan around them.",
    details: "Create accessible dashboard components, interpret feedback from operations teams, and write tests for data-heavy interfaces. Coursework or personal frontend projects count toward experience in this sample."
  },
  {
    id: "fern", company: "Microsoft", mark: "M", color: "#155060",
    title: "Graduate Backend Developer", city: "Toronto, ON", work: "Remote", type: "Full-time",
    pay: "$78k–$92k CAD", posted: 6, skills: ["Python", "SQL", "REST APIs"],
    summary: "Build backend services that help cloud customers understand usage and service health.",
    details: "Maintain data ingestion endpoints, write SQL queries, and add automated tests. Work with a mentor while learning how the team reviews and deploys changes."
  },
  {
    id: "tidal", company: "Shopify", mark: "S", color: "#42612c",
    title: "Junior QA Engineer", city: "Waterloo, ON", work: "On-site", type: "Full-time",
    pay: "$64k–$77k CAD", posted: 9, skills: ["Playwright", "JavaScript", "Testing"],
    summary: "Test storefront and checkout updates so merchants can release changes with confidence.",
    details: "Write browser tests for storefront changes, reproduce reported checkout bugs, and work with developers to check fixes."
  },
  {
    id: "relay", company: "Adobe", mark: "A", color: "#7c3c42",
    title: "Software Developer", city: "Hamilton, ON", work: "Remote", type: "Full-time",
    pay: "$76k–$93k CAD", posted: 1, skills: ["React", "Node.js", "Git"],
    summary: "Improve tools that help creative teams organize, review, and share their work.",
    details: "Maintain collaboration tools, review pull requests with a mentor, and build features for shared creative projects."
  },
  {
    id: "apple", company: "Apple", mark: "A", color: "#3d4652",
    title: "Software Test Engineer", city: "Vancouver, BC", work: "Hybrid", type: "Full-time",
    pay: "$82k–$98k CAD", posted: 3, skills: ["Swift", "Python", "Testing"],
    summary: "Test syncing and account features across devices and improve the tools that catch regressions.",
    details: "Automate test cases for account and syncing workflows, investigate failures, and share clear reproduction steps with engineering teams."
  },
  {
    id: "ibm", company: "IBM", mark: "I", color: "#29446b",
    title: "Junior Data Engineer", city: "Ottawa, ON", work: "On-site", type: "Full-time",
    pay: "$72k–$88k CAD", posted: 5, skills: ["Python", "SQL", "ETL"],
    summary: "Build pipelines that turn raw service data into reports teams can rely on.",
    details: "Maintain ingestion jobs, write checks for missing or inconsistent data, and document datasets for analysts and engineers."
  }
];

const assessmentJob = {
  id: "sample", title: "Junior Platform Developer", company: "NVIDIA",
  status: "Assessment", next: "Coding assessment due within 5 days."
};

const demoProfile = {
  name: "Ethan Chen",
  email: "ethan.chen@example.test",
  headline: "New software engineering graduate",
  city: "Toronto, ON",
  resume: "Ethan_Chen_Resume.pdf",
  summary: "Software engineering graduate with project experience in JavaScript, React, and REST APIs."
};
