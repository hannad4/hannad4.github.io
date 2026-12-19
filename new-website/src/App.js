import "./App.css";

import React from "react";
import PageScrollProgressBar from "react-page-scroll-progress-bar";
import About from "./components/About";
import Ethics from "./components/Ethics";
import Work from "./components/Work";
import ContactNew from "./components/ContactNew";
import Footer from "./components/Footer";
// Navbar intentionally omitted; Projects and wordCloud were decommissioned
// (removing the Projects section so the site doesn't read as a coding portfolio).

export default function App() {
  return (
    <>
      <PageScrollProgressBar
        color="#22C55E"
        bgColor="transparent"
        height="6px"
        className="z-50"
      />
      <main className="bg-gray-900 text-gray-400 antialiased">
        <About />
        <Ethics />
        <Work />
        <ContactNew />
      </main>
      <Footer />
    </>
  );
}
