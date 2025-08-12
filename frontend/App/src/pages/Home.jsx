import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { Link as ScrollLink } from "react-scroll";
import { AuthContext } from "../context/AuthContext";
import { Slide } from "react-slideshow-image";
import "react-slideshow-image/dist/styles.css";

const slides = [
  {
    url: "/image/smart-wastebin1.jpg",
    caption: "Smart, Connected Trash Bins",
  },
  {
    url: "/image/smart-wastebin2.jpg",
    caption: "Efficient & Clean Streets",
  },
  {
    url: "/image/smart-wastebin3.jpg",
    caption: "Sustainable Urban Living",
  },
];

export default function Home() {
  const { isAuthenticated, logout } = useContext(AuthContext);
  const [current, setCurrent] = useState(0);
const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div
      className="min-h-screen flex flex-col relative"
      style={{
        backgroundImage:
          "url('/image/green-leaves-bg.jpg'), linear-gradient(rgba(0, 100, 0, 0.8), rgba(0, 100, 0, 0.8))",
        backgroundBlendMode: "overlay",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Navbar */}
      <header
      className="relative z-20 w-full"
      style={{
        backgroundColor: "rgba(17, 24, 39, 1)",
        boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.25)",
        backdropFilter: "blur(10px)",
      }}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        {/* Left: Logo + Title */}
        <div className="flex items-center space-x-3">
          <img
            src="/image/smart-wastebin.jpg"
            alt="Logo"
            className="h-12 w-25 rounded-full object-cover shadow-md border-2 border-white/50 bg-white/30"
            style={{ boxShadow: "0 6px 28px 0 rgba(16,185,129,0.35)" }}
          />
          <span
            className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-lime-300 via-white to-emerald-400 bg-clip-text text-transparent drop-shadow-xl select-none"
            style={{
              fontFamily: "'Russo One', 'Bebas Neue', 'Orbitron', sans-serif",
            }}
          >
            NovaCleanTech
          </span>
        </div>

        {/* Mobile Menu Button */}
        <div className="lg:hidden">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-white focus:outline-none"
          >
            <svg
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {menuOpen ? (
                <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Desktop Links */}
        <div className="hidden lg:flex space-x-6 items-center">
          <Link
            to="/"
            className="text-lg text-white font-medium transition duration-300 hover:text-lime-300 hover:scale-105"
          >
            Home
          </Link>
          <ScrollLink
            to="about-us"
            smooth={true}
            duration={600}
            offset={-80}
            className="cursor-pointer text-white text-lg font-medium transition duration-300 hover:text-lime-300 hover:scale-105"
          >
            About Us
          </ScrollLink>
          <Link
            to="/login"
            className="text-lg text-white font-medium px-3 py-1 rounded-md hover:bg-white/30 hover:text-lime-300"
          >
            Supervisor Login
          </Link>
          <Link
            to="/contact"
            className="text-lg text-white font-medium px-3 py-1 rounded-md hover:bg-white/30 hover:text-lime-300"
          >
            Apply
          </Link>
          {isAuthenticated && (
            <>
              <Link
                to="/dashboard"
                className="text-lg text-white font-medium px-3 py-1 rounded-md hover:bg-white/30 hover:text-lime-300"
              >
                Dashboard
              </Link>
              <button
                onClick={logout}
                className="text-lg text-white font-medium px-3 py-1 rounded-md hover:bg-white/30 hover:text-red-400"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="lg:hidden flex flex-col items-start px-6 pb-4 space-y-4">
          <Link to="/" onClick={() => setMenuOpen(false)} className="text-lg font-medium text-white hover:text-lime-300">
            Home
          </Link>
          <ScrollLink
            to="about-us"
            smooth={true}
            duration={600}
            offset={-80}
            onClick={() => setMenuOpen(false)}
            className="text-lg font-medium text-white hover:text-lime-300 cursor-pointer"
          >
            About Us
          </ScrollLink>
          <Link to="/login" onClick={() => setMenuOpen(false)} className="text-lg font-medium text-white hover:text-lime-300">
            Supervisor Login
          </Link>
          <Link to="/contact" onClick={() => setMenuOpen(false)} className="text-lg font-medium text-white hover:text-lime-300">
            Apply
          </Link>
          {isAuthenticated && (
            <>
              <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="text-lg font-medium text-white hover:text-lime-300">
                Dashboard
              </Link>
              <button
                onClick={() => {
                  logout();
                  setMenuOpen(false);
                }}
                className="text-lg font-medium text-red-400 hover:text-red-300"
              >
                Logout
              </button>
            </>
          )}
        </div>
      )}

      {/* Subtle Bottom Border */}
      <div className="h-[2px] bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-70" />
    </header>

      {/* Slideshow */}
      <div className="relative z-10">
        <Slide
          duration={4000}
          transitionDuration={600}
          arrows={false}
          autoplay={true}
          infinite={true}
          onChange={(index) => setCurrent(index)}
        >
          {slides.map((slide, idx) => (
            <div
              key={idx}
              className="relative h-[60vh] bg-cover bg-center rounded-b-3xl shadow-xl"
              style={{ backgroundImage: `url(${slide.url})` }}
            >
              <div className="absolute inset-0 bg-black opacity-40 rounded-b-3xl"></div>
              <div className="absolute inset-0 flex items-center justify-center px-4">
                <div className="relative flex items-center justify-center w-full max-w-4xl">
                  {/* Glow backgrounds */}
                  <div
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    aria-hidden="true"
                  >
                    <div
                      className="rounded-xl opacity-90 w-3/4 h-2/3 blur-[64px]"
                      style={{
                        background:
                          "linear-gradient(90deg, #34d399 0%, #06b6d4 100%)",
                      }}
                    />
                    <div
                      className="rounded-xl opacity-60 w-2/4 h-1/3 blur-[32px]"
                      style={{
                        background:
                          "radial-gradient(circle, #f472b6 0%, transparent 80%)",
                      }}
                    />
                  </div>
                  <h2
                    key={current}
                    className="relative z-10 slide-caption-animate text-white text-3xl md:text-5xl font-extrabold px-6 text-center drop-shadow-2xl select-none"
                    style={{ textShadow: "0 0 12px rgba(0,0,0,0.7)" }}
                  >
                    {slide.caption}
                  </h2>
                </div>
              </div>
            </div>
          ))}
        </Slide>
      </div>

      {/* Info Section */}
      <section
        className="relative px-6 py-24 bg-gradient-to-br from-green-800 via-emerald-900 to-green-800 text-white overflow-hidden mt-12 rounded-3xl max-w-7xl mx-auto shadow-2xl"
      >
        {/* Decorative blurred circles */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-green-400 opacity-30 rounded-full filter blur-3xl" />
        <div className="absolute -bottom-36 right-0 w-96 h-96 bg-lime-300 opacity-25 rounded-full filter blur-3xl" />

        <div className="relative z-10">
          <h2 className="text-center text-5xl font-extrabold mb-10 drop-shadow-xl tracking-tight">
            Welcome to{" "}
            <span className="bg-white/20 px-4 py-1 rounded-xl select-text">
              NovaCleanTech
            </span>
          </h2>
          <p className="text-center max-w-3xl mx-auto mb-20 text-lg font-semibold opacity-95 leading-relaxed">
            Revolutionizing waste management with{" "}
            <span className="font-bold text-lime-300">intelligent bins</span>,{" "}
            <span className="font-bold text-green-300">data-driven insights</span>
            , and{" "}
            <span className="font-bold text-emerald-200">greener communities</span>.
          </p>

          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                icon: (
                  <svg
                    className="w-14 h-14 mx-auto mb-5 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="5" />
                    <path d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364-6.364l-1.414 1.414M6.05 17.95l-1.414 1.414m12.728 0l-1.414-1.414M6.05 6.05L4.636 4.636" />
                  </svg>
                ),
                title: "Smart Bins",
                desc: "Sensor-equipped bins that notify when full, keeping your city clean and efficient.",
              },
              {
                icon: (
                  <svg
                    className="w-14 h-14 mx-auto mb-5 text-lime-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="9" y="7" width="6" height="10" rx="2" ry="2" />
                    <path d="M9 17v-2a4 4 0 014-4h3" />
                  </svg>
                ),
                title: "Data Analytics",
                desc: "AI-powered insights optimize collection routes and schedules in real-time.",
              },
              {
                icon: (
                  <svg
                    className="w-14 h-14 mx-auto mb-5 text-green-300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 8c-1.657 0-3 1.343-3 3 0 1.306.835 2.417 2 2.83V17h2v-3.17c1.165-.413 2-1.524 2-2.83 0-1.657-1.343-3-3-3z" />
                    <path d="M12 2v2m0 16v2m8-8h2M2 12H4" />
                    <path d="M15.364 5.636l-1.414 1.414M6.05 17.95l-1.414 1.414M18.778 17.364l-1.414-1.414M6.05 6.05L4.636 4.636" />
                  </svg>
                ),
                title: "Eco-Friendly",
                desc: "Reduce carbon footprint & promote recycling for a sustainable tomorrow.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white/20 backdrop-blur-xl rounded-3xl p-10 shadow-2xl border border-white/40 hover:scale-105 transition-transform duration-300 cursor-default"
              >
                {item.icon}
                <h3 className="text-3xl font-bold mb-3 text-white drop-shadow-md">
                  {item.title}
                </h3>
                <p className="text-white/90 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-16 px-6 lg:px-28 mt-20">
            {/* Left Side: Image */}
            {/* Left Side: Image */}
<div className="lg:w-1/2 mr-12 flex justify-center">
  <img
    src="image/smart-wastebin.jpg"
    alt="Smart Wastebin"
    style={{
      width: "1000px",       // increased width
      height: "300px",
     borderRadius: "2rem",
      border: "4px solid rgba(255,255,255,0.4)",
      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.3)",
      transition: "transform 0.5s ease",
      userSelect: "none",
    }}
    onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
    onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
    loading="lazy"
  />
</div>

            {/* Right Side: Text */}
            <div  id="about-us" className="lg:w-1/2 text-center lg:text-left max-w-lg">
              <h2 className="text-5xl font-extrabold mb-6 drop-shadow-xl">
                About Us
              </h2>
              <p className="mb-6 text-xl font-semibold text-white/95 leading-relaxed">
                At{" "}
                <span className="font-bold text-lime-300">NovaCleanTech</span>, we're
                reimagining waste management for a smarter, cleaner future. Our
                IoT-powered Smart Wastebin brings innovation to everyday
                environmental challenges using advanced sensors, real-time data,
                and cloud connectivity.
              </p>
              <p className="mb-6 text-xl font-semibold text-white/95 leading-relaxed">
                We believe technology should serve sustainability. Our smart bins
                monitor fill levels, detect overflow, and send real-time
                alerts—reducing unnecessary pickups, saving fuel, and cutting
                emissions.
              </p>
              <p className="text-xl font-semibold text-white/95 leading-relaxed">
                Backed by a passionate team of engineers, designers, and
                environmentalists, we're committed to making smart cities a
                reality—one wastebin at a time.
                <br />
                <span className="font-bold text-green-300">
                  Join us as we turn trash into a smarter task.
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 text-center select-none mt-16 shadow-inner">
        <p className="text-sm md:text-base">
          &copy; 2025 NovaCleanTech. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
