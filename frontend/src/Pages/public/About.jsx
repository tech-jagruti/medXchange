import about1 from "../../assets/banners/about1.jpg"
import about2 from "../../assets/banners/about2.jpg";

export default function About({ dark }) {
  return (
    <section
      className={`min-h-screen py-20 px-6 sm:px-12 relative transition-colors duration-500 ${
        dark ? "bg-[#0D1B2A]/80" : "bg-white/80"
      }`}
      style={{
        backgroundImage: `url(${about1})`,
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right center", 
        backgroundAttachment: "fixed",
      }}
    >
      <div className="max-w-7xl mx-auto">
        {/* ----------- TOP SECTION ------------- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Left Text ONLY (Right image removed) */}
          <div>
            <h1
              className={`text-4xl sm:text-5xl font-extrabold leading-tight mb-6 ${
                dark ? "text-white" : "text-[#0D1B2A]"
              }`}
            >
              Building a Smarter{" "}
              <span className={`${dark ? "text-[#59C1BD]" : "text-[#0D4C92]"}`}>
                Healthcare Supply Chain
              </span>
            </h1>

            <p
              className={`text-lg mb-8 ${
                dark ? "text-gray-300" : "text-gray-700"
              }`}
            >
              MedXchange ensures that pharmacies get medicines on time with
              verified distributors, transparent pricing, and instant stock
              visibility. No calls. No waiting. No uncertainty. Just
              technology-driven distribution that works fast and accurately.
            </p>

            {/* Buttons */}
            <div className="flex gap-4">
              <button
                className={`px-5 py-2 rounded-lg font-semibold text-white text-sm ${
                  dark
                    ? "bg-[#59C1BD] hover:bg-[#4CAEA4]"
                    : "bg-[#0D4C92] hover:bg-[#015a75]"
                }`}
              >
                Start Using
              </button>
              <button
                className={`px-5 py-2 rounded-lg font-semibold border-2 text-sm transition ${
                  dark
                    ? "border-[#59C1BD] text-[#59C1BD] hover:bg-[#59C1BD] hover:text-[#0D1B2A]"
                    : "border-[#0D4C92] text-[#0D4C92] hover:bg-[#0D4C92] hover:text-white"
                }`}
              >
                Explore Features
              </button>
            </div>
          </div>
        </div>

        {/* ----------- SECTION 2 ------------- */}
        <div
          className={`mt-20 p-10 rounded-2xl shadow-lg grid md:grid-cols-2 gap-10 items-center max-w-6xl mx-auto ${
            dark ? "bg-[#12263A]" : "bg-[#cff5e7a2]"
          }`}
        >
          {/* Left Side Image */}
          <div className="flex justify-center">
            <img
              src={about2}
              alt="Medical Distribution"
              className="rounded-xl shadow-lg w-[80%] max-w-sm object-cover"
            />
          </div>

          {/* Right Side Text */}
          <div>
            <h2
              className={`text-3xl font-extrabold mb-4 ${
                dark ? "text-[#A0E4CB]" : "text-[#0D4C92]"
              }`}
            >
              What Makes Us Different?
            </h2>

            <p
              className={`text-lg ${dark ? "text-gray-300" : "text-gray-700"}`}
            >
              MedXchange gives distributors real-time demand insights, smart
              sales analytics, automated GST billing, digital payment tracking,
              and error-free order processing — helping them scale faster while
              reducing wastage and manual effort.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
