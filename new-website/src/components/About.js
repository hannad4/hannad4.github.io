import React from "react";
import { TypeAnimation } from "react-type-animation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleDown } from "@fortawesome/free-solid-svg-icons";

export default function About() {
  return (
    <section id="about" className="relative flex min-h-[100svh] flex-col">
      <div className="section-shell flex flex-1 flex-col items-center justify-center gap-10 py-16 sm:gap-12 sm:py-20 lg:flex-row lg:justify-between lg:gap-16 lg:py-24">
        <div className="flex w-full max-w-xl flex-col items-center text-center lg:items-start lg:text-left">
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl xl:text-6xl">
            Hey, I'm Danny
          </h1>

          <div className="mt-4 flex min-h-[4rem] w-full items-center justify-center sm:min-h-[3.5rem] lg:justify-start xl:min-h-[3rem]">
            <TypeAnimation
              speed={25}
              deletionSpeed={35}
              repeat={Infinity}
              className="inline-block text-xl font-medium text-gray-200 sm:text-2xl xl:text-3xl"
              sequence={[
                // Same String at the start will only be typed once, initially
                "I solve complex problems",
                3000,
                "I conceptualize innovative solutions",
                3000,
                "I plan strategically for success",
                3000,
                "I think critically & creatively",
                3000,
                "I collaborate to achieve results",
                3000,
                "I am committed to excellence",
                15000,
              ]}
            />
          </div>

          <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center sm:gap-4 lg:justify-start">
            <a
              href="#ethics"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg bg-green-700 px-6 py-2.5 text-base font-medium text-white transition-colors hover:bg-green-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 sm:text-lg"
            >
              Learn more
            </a>

            <a
              href="/resume.pdf"
              download="Daniel-Hanna-Resume.pdf"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg bg-gray-800 px-6 py-2.5 text-base font-medium text-gray-300 transition-colors hover:bg-gray-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 sm:text-lg"
            >
              Download my Resume
            </a>
          </div>
        </div>

        <div className="w-56 shrink-0 sm:w-64 lg:w-80 xl:w-96">
          <img
            className="aspect-square w-full rounded-full object-cover shadow-2xl ring-1 ring-white/10"
            alt="Daniel Hanna"
            src="profile.webp"
          />
        </div>
      </div>

      <a
        href="#ethics"
        aria-label="Scroll to the next section"
        className="mx-auto pb-8 text-3xl text-white transition-colors hover:text-gray-300"
      >
        <FontAwesomeIcon icon={faAngleDown} className="fa-bounce" />
      </a>
    </section>
  );
}
