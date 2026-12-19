import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBusinessTime } from "@fortawesome/free-solid-svg-icons";

const workHistory = [
  {
    dates: "June 2025 - Current",
    title:
      "Senior Engineer - Radio Frequency Design & Planning, PSW Region - Verizon",
    bullets: [
      "Leading strategic RF network design and deployment for over 121,000 square miles across Arizona & Nevada, optimizing network coverage and capacity",
      "Developing predictive RF propagation models and coverage plots via tools like ATOLL to create Radio Frequency Design Specifications (RFDS), guiding site planning and performance enhancements",
      "Ensuring FCC regulatory compliance through PSD and non-PSD power contour analysis within Cellular Geographic Service Area (CGSA) and Service Area Boundary (SAB) mappings",
      "Representing the Southwest region at the national level, handling PARR power verification processes and addressing issues for adherence to FCC compliance",
    ],
  },
  {
    dates: "January 2025 - June 2025",
    title:
      "Principal Engineer - In-Building/Venue Program Management Office - Verizon",
    bullets: [
      "Tracked $100M+ equipment budget and project plan for IBV projects for the upcoming year by leveraging capital analytics and data insights",
      "Developed BOM equipment reporting tool to aid markets in Sub1/Sub2 timeline submission process",
      "Coordinated with GSC and markets to support incremental POR projects and equipment needs",
      "Created views to help automate project/equipment analysis initiatives",
    ],
  },
  {
    dates: "March 2024 - December 2024",
    title: "Supervisor - Network Operations, SW Region - Verizon",
    bullets: [
      "Managed 7 engineers across Tempe and Tucson, in addition to 10 dotted-line reports, to ensure 24/7 operation of Verizon’s Service and Transport Aggregation Point locations throughout the Southwest region, sustaining operational uptime and network resiliency",
      "Aligned team focus towards key initiatives to drive impactful outcomes, such as 90% of Loss of Diversity ticketing closed within 24 hours",
      "Preemptively pursued network hardening efforts, such as SFP sparing inventory and sourcing, to ensure switch readiness in events mandating critical emergency",
      "Investigated team performance metrics relative to regional benchmarks, facilitating team feedback for strategic insights and decision-making",
    ],
  },
  {
    dates: "January 2023 - February 2024",
    title: "Engineer III - System Performance, SW Region - Verizon",
    bullets: [
      "Supported 250,000+ users at events such as Waste Management Phoenix Open, Superbowl LVII, and Superbowl LVIII, overseeing field-testing, data aggregation, performance verification, and identification of opportunities for improvement",
      'Prioritized and tracked 85+ projects by partnering with implementation teams to address the "Top 50" most poorly performing subregions per high-value key performance indicator (KPI) triggers including: peak user equipment (UE) count, user-perceived uplink/downlink throughput, and transmission time interval (TTI) occupancy',
      "Improved customer-facing network equipment aggregate data speeds by over 200% via the assessment of default configuration performance metrics and documenting vital setup recommendations",
      "Engaged in storefront visits to facilitate partnership and strong communication with the sales teams in knowledge regarding the network’s current status, future development plans, and any related customer feedback",
    ],
  },
  {
    dates: "January 2022 - December 2022",
    title: "Engineer II - Project Management, Tri-State Region - Verizon",
    bullets: [
      "Assured a smooth plan of record (POR) rollout for over 650 mmWave turnups, exceeding objectives by 113% and overcoming obstacles to drive a cost-effective 5G build process",
      "Activated over 100 Small Cell New-Build sites within Northern New Jersey, spearheading the analysis and resolution of complications in the build-out procedure",
      "Ensured successful virtualized distributed unit (vDU) deployment of LS3/LS6 spectrum for 30+ temporary assets and 50+ new build macro sites by means of orchestration process management via multidisciplinary communication",
      "Directed a cross-functional team of contractors, external vendors, construction managers, radio frequency engineers, and system performance specialists to plan through conflicts, prompting over 100% of the build target to be met",
    ],
  },
  {
    dates: "June 2020 - December 2021",
    title: "Engineer I - Network Operations, LD Planning - Verizon",
    bullets: [
      "Surpassed 85% of service level agreement (SLA) targets by ensuring sufficient transport capacity availability for over 150 internal and external customer demands originating in the South-East region",
      "Initiated over 200 circuit capacity requirement (CCR) designs by planning and provisioning circuits across Ultra Long Haul (ULH), Optical Transport Network (OTN), former XO (fXO), former NNO (fNNO), and FlexGrid networks",
      "Served as team lead for large-scale critical government project by successfully engaging with requestors and designing over 35% of complex circuit requirements for the region",
      "Actively utilized several internal Verizon assets to verify capacity and build projects while minimizing project revision count",
      "Worked cross-functionally with customers, other planners, and detailed engineering teams to resolve capacity constraints, port conflicts, and routing diversity issues",
    ],
  },
  {
    dates: "September 2018 - April 2020",
    title:
      "Information Technology Technician, Residential Networking Services - TCNJ",
    bullets: [
      "Ensured proficient signal strength and data speeds throughout the 289-acre campus by engaging in wireless networking analysis",
      "Successfully united with teammates and resolved issues for over 100 students and faculty by way of personal/business device imaging, malware/virus removal, system remediation, and hardware repair",
      "Managed campus-wide computer system upgrades, achieving large scale data-backup and migration across all academic departments",
    ],
  },
];

export default function Work() {
  return (
    <section id="work" className="section-padding">
      <div className="section-shell">
        <div className="mx-auto max-w-3xl text-center">
          <div
            className="mx-auto mb-6 flex h-14 w-14 items-center justify-center text-white"
            aria-hidden="true"
          >
            <FontAwesomeIcon icon={faBusinessTime} className="h-12 w-12" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            My Work History
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-gray-300 sm:text-lg">
            From joining the work force at age 14 up to being a part of the
            Verizon Leadership Development Program now - positions outlined
            below
          </p>
        </div>

        <ol className="relative mx-auto mt-12 max-w-3xl border-l border-gray-700 sm:mt-14 xl:mt-16 xl:max-w-5xl 2xl:max-w-6xl">
          {workHistory.map((job) => (
            <li
              key={job.dates}
              className="mb-10 ml-5 last:mb-0 sm:ml-6 xl:mb-12 xl:grid xl:grid-cols-[16rem_minmax(0,1fr)] xl:gap-x-10 2xl:grid-cols-[17rem_minmax(0,1fr)]"
            >
              <span
                aria-hidden="true"
                className="absolute -left-1.5 mt-1 h-3 w-3 rounded-full bg-gray-300 ring-4 ring-gray-900"
              />
              <div>
                <time className="block text-sm font-medium text-fuchsia-500">
                  {job.dates}
                </time>
                <h3 className="mt-1 text-lg font-semibold leading-snug text-white sm:text-xl xl:text-lg">
                  {job.title}
                </h3>
              </div>
              <ul className="mt-3 list-disc space-y-2 pl-4 text-base leading-relaxed text-gray-400 marker:text-gray-500 xl:mt-0 xl:max-w-3xl">
                {job.bullets.map((bullet, index) => (
                  <li key={index}>{bullet}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
