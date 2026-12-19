import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAddressCard } from "@fortawesome/free-solid-svg-icons";
import { GiLevelEndFlag } from "react-icons/gi";
import { BiRadar } from "react-icons/bi";
import { CiDumbbell } from "react-icons/ci";
import { VscCompassActive } from "react-icons/vsc";

const principles = [
  {
    Icon: BiRadar,
    title: "Versatile Insightfulness",
    description:
      "Maintaining the ability to perceive that there's a bigger picture, discerning the interconnectedness of various components, and applying this knowledge to make informed decisions.",
  },
  {
    Icon: GiLevelEndFlag,
    title: "Asset Leverage",
    description:
      "Understanding that it can't all be done solo. Using resources, connections, & tools to the best of my ability so goals and success can be achieved.",
  },
  {
    Icon: VscCompassActive,
    title: "Reflective Rebalancing",
    description:
      "Knowing that it is easy to get lost in the weeds. Recognizing the importance of reflecting on the goal, analyzing the current direction, & recalibrating with renewed focus and purpose towards the journey.",
  },
  {
    Icon: CiDumbbell,
    title: "Resiliency via Refinement",
    description:
      "Learning to bounce back and grow from setbacks is what forges growth for whatever comes next.",
  },
];

export default function Ethics() {
  return (
    <section id="ethics" className="section-padding">
      <div className="section-shell">
        <div className="mx-auto max-w-2xl text-center">
          <div
            className="mx-auto mb-6 flex h-14 w-14 items-center justify-center text-white"
            aria-hidden="true"
          >
            <FontAwesomeIcon icon={faAddressCard} className="h-12 w-12" />
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Who I am lies within these principles
          </h2>
          <p className="mx-auto mt-4 text-base font-normal leading-relaxed text-gray-300 sm:text-lg">
            The following tenets are what I have found to be my guide as I
            personally and professionally develop through work and life.
          </p>
        </div>

        <dl className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-x-12 gap-y-10 sm:mt-16 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-12">
          {principles.map(({ Icon, title, description }) => (
            <div key={title} className="flex gap-5">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gray-800 text-white"
                aria-hidden="true"
              >
                <Icon size={26} />
              </div>
              <div>
                <dt className="text-xl font-semibold leading-7 text-fuchsia-500 sm:text-2xl">
                  {title}
                </dt>
                <dd className="mt-2 text-base leading-7 text-gray-400">
                  {description}
                </dd>
              </div>
            </div>
          ))}
        </dl>

        <p className="mt-16 text-center text-sm text-gray-500 sm:text-base">
          Proof is in the pudding - keep scrolling to find out more
        </p>
      </div>
    </section>
  );
}
