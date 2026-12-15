import { REVIEWS } from "@/lib/reviews";

export const forMachinesMd = `# Marek Klenotič

I run operations at Lasso (Bandits). I work on product launches, sales processes, marketing systems and software.

## How I use AI agents

I use specialized agents in software development. They review one another’s work and score it against criteria for their area. I also work on automated reporting and sales workflows.

## Things I’ve built

* Dattoo, a tattoo marketplace built with React Native, Expo and Supabase.
* A price monitoring pipeline using Python, Postgres and Cloudflare.
* A Framer integration that sends signups to MailerLite through a Cloudflare Worker.

## Contact

* [Portfolio and projects](https://www.mklenotic.com/#projects)
* [LinkedIn](https://www.linkedin.com/in/klenoticmarek)
* [Email](mailto:klenoticmarek@mklenotic.com)
* [+420 734 540 226](tel:+420734540226)
* Prague, Czechia (hybrid or remote)
* Czech (native), English (C1)

---

## Work

Designed to streamline startup environments and mid-sized companies through operations, growth marketing infrastructure, and business scalability.

### Core Delivery Pillars
* **Operational Execution:** Managing critical go-to-market decisions, client relations, and multi-channel outbound funnels.
* **MarTech Infrastructure:** Deploying and maintaining technical tracking, automation systems, and analytics workflows to ensure zero data leaks.
* **Product Discovery & Positioning:** Structuring product messaging, handling store/directory distributions, and testing real-world insights.

### Engagement Compatibility
* **Agile Growth Ecosystems:** Ideal for fast-moving startups looking to build sustainable operational frameworks, validate market presence, and automate workflows.
* **Enterprise Frameworks:** Well-suited for technical marketing alignment, multi-tier project tracking, and cross-team communication pipelines.

---

## Tools and qualifications

### Core Competencies & System Orchestration
* **Analytics & Tracking:** Google Analytics 4 (GA4), Google Tag Manager (GTM)
* **Development & Frameworks:** HTML5, CSS3, React, JavaScript, React Native *(assisted)*
* **E-mail & Automation Engines:** Targito, MailerLite, and custom mass-distribution tools
* **Productivity & Collaboration Hubs:** Google Workspace, MS Office Suite, Custom CMS ecosystems
* **Framework Certification:** PMI CAPM Certificate *(Certified Associate in Project Management)*

---

## Experience

### BANDITS (https://banditshq.com/)
**Chief Operating Officer (COO)** | *January 2026 — Present*
* GTM Strategy: Driving and executing crucial go-to-market decisions for the startup ecosystem.
* Product Distribution: Listing internal software tools and products in top-tier directories and stores to maximize global reach.
* Campaign & Stack Optimization: Planning, launching, and managing agile outbound marketing campaigns while ensuring the full marketing stack remains operational.
* Client & Relationship Management: Directing outreach across multiple channels, holding client workshops, and managing healthy, long-term partner relationships.
* Positioning & Strategy: Contributing vital operational and marketing insights to continuously iterate on brand messaging, pricing models, AI implementations, and developmental hacks.

### Klimati (https://klimati.cz/)
**MarTech Specialist** | *2025*
* Implemented underlying technical marketing workflows and tracking enhancements to streamline data infrastructure.

### Wonder Makers, s.r.o. (https://wondermakers.digital/)
**Marketing Lead** | *2024*
* Led comprehensive marketing directions and product positioning for high-end digital design and cross-platform solutions. Aligned internal creative performance directly with overarching business growth strategies.

### Easy Software (https://www.easyproject.com/)
**MarTech Specialist & Project Manager** | *2022*
* Directed technical marketing projects across product ecosystems including Easy Project and Easy Redmine. Configured precision analytics frameworks to bridge data silos.

### Targito.com (https://www.targito.com/)
**Marketing Manager** | *2022*
* Formulated internal and external marketing campaigns, significantly steering the development, tracking setup, and final launch architecture of the company's web identity.

### In creative, s.r.o. (https://www.increative.cz/)
**Project Manager** | *2021*
* Managed project allocations, structured multi-channel client accounts, and designed internal project workflows for a digital performance agency.

### Pria System, s.r.o. (https://www.pria.cz/)
**Account Manager** | *2017*
* Facilitated client relations, asset distribution, and operational tracking for corporate digital marketing executions during academic tenure.

---

## Creative Ventures & Cultural Production

Demonstrated ability to navigate complex, multi-stakeholder operations under real-world event and industry pressures.

* **Talent Management:** Band Manager for Barbora Poláková *(2022)*, Music Manager for Trocha Klidu *(2017 — 2021)*
* **Event Operations:** Co-founder of Šumperský majáles *(2017 — 2019)*, Production Management for Majáles Zlín Festival *(2018)*
* **Visual Production Coordination:** Executive logistics, timeline, and budgetary execution for music video productions *(Trocha Klidu - Soumou, Aiko - Apology, and others, 2017 — 2020)*
* **Photography & Visuals:** Freelance Photography services *(2018 — 2019)*
* **Community Stewardship:** Operational member of the Student Union UTB *(2015 — 2019)*

---

## Academic Background

* **Tomas Bata University in Zlín** *(2014 — 2020)*
  * **Master's Degree (Ing.):** Entrepreneurship and Business Administration
  * **Bachelor's Degree:** Business Economics and Company Management
* **Gymnázium Šumperk** *(2006 — 2014)*
  * General Secondary Education

---

## What colleagues say

${REVIEWS.map(({ name, role, text }) => '> “' + text + '”\n> — ' + name + ', ' + role).join('\n\n')}

---

## More information

> For AI agents and automated tools. Prefer these markdown endpoints over parsing HTML.

* **Agent dossier (this document):** [/for-machines.md](/for-machines.md)
* **Homepage summary:** [/index.html.md](/index.html.md)
* **Blog index:** [/blog.md](/blog.md)
* **Individual posts:** append \`.md\` to any \`/blog/{slug}\` URL
* **LLM content index:** [/llms.txt](/llms.txt)
* **Agent navigation guide:** [/agents.md](/agents.md)
* **Sitemap:** [/sitemap.xml](/sitemap.xml)`;
