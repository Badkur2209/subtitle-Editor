import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import banner1 from "../assets/Banner-V-1.jpg";
import banner2 from "../assets/Banner-V-2.jpg";
import banner3 from "../assets/Banner-V-3.jpg";
import banner4 from "../assets/Banner-V-4.jpg";
import banner5 from "../assets/Banner-V-5.jpg";

// --- 1. The Slideshow Component ---
const Slideshow = () => {
  const slides = [
    {
      url: banner1,
      caption: "Nature Wide",
    },
    {
      url: banner2,
      caption: "Snow Wide",
    },
    {
      url: banner3,
      caption: "Mountains Wide",
    },
    {
      url: banner4,
      caption: "Mountains Wide",
    },
    {
      url: banner5,
      caption: "Mountains Wide",
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 2000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="w-full relative">
      <h3 className="text-lg font-bold mb-2 text-gray-700">
        Automatic Slideshow
      </h3>

      {/* Container */}
      <div className="relative w-full max-w-[300px] mx-auto overflow-hidden rounded-lg shadow-md bg-white">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`${
              index === currentIndex ? "block" : "hidden"
            } animate-fade`}
          >
            {/* Number Text */}
            <div className="absolute top-0 left-0 text-white text-xs px-2 py-1 z-10 drop-shadow-md">
              {index + 1} / {slides.length}
            </div>
            {/* Image */}
            <img
              src={slide.url}
              alt={slide.caption}
              className="w-full h-auto align-middle"
            />
            {/* Caption */}
            <div className="absolute bottom-2 w-full text-center text-white text-xs sm:text-sm drop-shadow-md px-2">
              {slide.caption}
            </div>
          </div>
        ))}
      </div>

      {/* Dots */}
      <div className="text-center mt-3">
        {slides.map((_, index) => (
          <span
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`inline-block h-3 w-3 mx-1 rounded-full cursor-pointer transition-colors duration-300 ${
              index === currentIndex ? "bg-gray-600" : "bg-gray-300"
            }`}
          ></span>
        ))}
      </div>

      {/* Styles for the Fade Animation */}
      <style>{`
        @keyframes fade { from { opacity: .4 } to { opacity: 1 } }
        .animate-fade { animation-name: fade; animation-duration: 1.5s; }
      `}</style>
    </div>
  );
};

// --- 2. The Main HomePage Component ---
const HomePage = () => {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = ["Form One", "Form Two", "Form Three", "Form Four"];
  return (
    // Changed to flex-col so Nav, Body, and Footer stack vertically
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
      {/* --- NAV SECTION --- */}
      <div className="w-full bg-white shadow-sm p-4 flex items-center justify-between border-b border-gray-200">
        <div className="flex items-center gap-2 font-bold text-xl">
          {/* Placeholder Logo */}
          <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center text-white">
            L
          </div>
          <span>Tathastu Titles</span>
        </div>

        <div className="flex gap-6 text-sm font-medium text-gray-600">
          <a href="#" className="hover:text-blue-500 transition">
            Home
          </a>
          <a href="#" className="hover:text-blue-500 transition">
            Request
          </a>
          <a href="#" className="hover:text-blue-500 transition">
            Contact Us
          </a>
          {/* <a
            href="#"
            className="text-blue-500 border border-blue-500 px-4 py-1 rounded hover:bg-blue-500 hover:text-white transition"
          >
            Log In
          </a> */}
          <Link
            to="/login"
            className="text-blue-500 border border-blue-500 px-4 py-1 rounded hover:bg-blue-500 hover:text-white transition"
          >
            Log In
          </Link>
        </div>
      </div>

      {/* --- MIDDLE SECTION (Holds Left and Right) --- */}
      {/* flex-1 makes it fill remaining height. flex-row makes them sit side-by-side */}
      <div className="flex flex-1 flex-row w-full max-w-7xl mx-auto p-4 gap-6">
        {/* --- LEFT SIDE (30%) --- */}
        <div className="w-[30%] bg-white p-4 rounded shadow-sm border border-gray-100 h-fit">
          {/* SLIDESHOW INTEGRATED HERE */}
          <Slideshow />

          <div className="mt-8 p-4 bg-blue-50 rounded text-sm text-blue-800">
            <p>Other sidebar content can go here.</p>
          </div>
        </div>

        {/* --- RIGHT SIDE (70%) --- */}
        {/* <div className="w-[70%] bg-white p-6 rounded shadow-sm border border-gray-100">
          <h1 className="text-2xl font-bold mb-4">Main Content Area</h1>
          <p className="text-gray-600 mb-4">
            This is the right side of the layout. It takes up the remaining
            space.
          </p>
          <div className="h-64 bg-gray-100 rounded flex items-center justify-center text-gray-400">
            Content Placeholder
          </div>
        </div>
      </div> */}
        <div className="w-[70%] bg-white p-6 rounded shadow-sm border border-gray-100">
          <h1 className="text-2xl font-bold mb-4">Main Content Area</h1>

          {/* Tabs */}
          <div className="flex border-b mb-6">
            {tabs.map((tab, index) => (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition
              ${
                activeTab === index
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="bg-gray-50 p-4 rounded">
            {activeTab === 0 && (
              <form className="space-y-4">
                <input
                  type="text"
                  placeholder="First Name"
                  className="w-full border rounded px-3 py-2"
                />
                <input
                  type="email"
                  placeholder="Email"
                  className="w-full border rounded px-3 py-2"
                />
                <button className="bg-blue-600 text-white px-4 py-2 rounded">
                  Submit
                </button>
              </form>
            )}

            {activeTab === 1 && (
              <form className="space-y-4">
                <input
                  type="text"
                  placeholder="Company Name"
                  className="w-full border rounded px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="Role"
                  className="w-full border rounded px-3 py-2"
                />
                <button className="bg-blue-600 text-white px-4 py-2 rounded">
                  Save
                </button>
              </form>
            )}

            {activeTab === 2 && (
              <form className="space-y-4">
                <textarea
                  placeholder="Message"
                  className="w-full border rounded px-3 py-2"
                  rows="4"
                />
                <button className="bg-blue-600 text-white px-4 py-2 rounded">
                  Send
                </button>
              </form>
            )}

            {activeTab === 3 && (
              <form className="space-y-4">
                <input
                  type="password"
                  placeholder="Password"
                  className="w-full border rounded px-3 py-2"
                />
                <input
                  type="password"
                  placeholder="Confirm Password"
                  className="w-full border rounded px-3 py-2"
                />
                <button className="bg-blue-600 text-white px-4 py-2 rounded">
                  Update
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
      {/* --- BOTTOM SECTION --- */}
      <div className="w-full bg-gray-800 text-gray-300 p-4 text-center text-sm">
        &copy; 2023 My Website. All rights reserved.
      </div>
    </div>
  );
};

export default HomePage;
