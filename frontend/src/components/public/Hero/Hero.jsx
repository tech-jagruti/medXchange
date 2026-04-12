import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from "react-icons/fi";

export default function Hero({ dark }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  };

  return (
    <section
      id="home"
      className={`pt-28 pb-20 min-h-screen flex items-center transition-all duration-300
      ${
        dark
          ? "bg-[#0B1A2A] text-white"
          : "bg-linear-to-r from-[#E8F5F4] via-white to-[#F4FAFA] text-gray-900"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center"
        >
          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className={`text-5xl sm:text-6xl lg:text-7xl font-extrabold mb-6 transition-all duration-300
            ${dark ? "text-white" : "text-gray-900"}`}
          >
            Revolutionizing Medical
            <span
              className={`block bg-clip-text text-transparent transition-all duration-300
              ${
                dark
                  ? "bg-linear-to-r from-[#59C1BD] to-[#A0E4CB]"
                  : "bg-linear-to-r from-[#0D4C92] to-[#016B61]"
              }`}
            >
              Distribution
            </span>
          </motion.h1>

          {/* Subtext */}
          <motion.p
            variants={itemVariants}
            className={`text-xl sm:text-2xl mb-12 max-w-3xl mx-auto leading-relaxed transition-all duration-300
            ${dark ? "text-gray-300" : "text-gray-700"}`}
          >
            Connecting distributors and pharmacies with real-time stock, fast
            ordering, and secure transactions.
          </motion.p>

          {/* Buttons */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            {/* Primary Button */}
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to="/register-choice"
              className={`px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300 flex items-center gap-2 group 
              ${
                dark
                  ? "bg-linear-to-r from-[#59C1BD] to-[#A0E4CB] text-[#0B1A2A]"
                  : "bg-linear-to-r from-[#0D4C92] to-[#016B61] text-white"
              }`}
            >
              Get Started
              <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
            </motion.div>

            {/* Secondary Button */}
            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: dark ? "#10273F" : "#0D4C92", color: "white" }}
              whileTap={{ scale: 0.95 }}
              className={`px-8 py-4 text-lg font-semibold rounded-xl border-2 transition-all duration-300
              ${
                dark
                  ? "bg-[#0B1A2A] text-white border-[#59C1BD]"
                  : "bg-white text-[#0D4C92] border-[#0D4C92]"
              }`}
            >
              Learn More
            </motion.button>
          </motion.div>

          {/* Stats */}
          <motion.div 
            variants={itemVariants}
            className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto"
          >
            {[
              { number: "500+", text: "Pharmacies Connected" },
              { number: "50+", text: "Trusted Distributors" },
              { number: "24/7", text: "Real-Time Updates" },
            ].map((item, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className={`rounded-2xl p-6 shadow-lg backdrop-blur-sm border transition-all duration-300
                ${
                  dark
                    ? "bg-[#10273F]/70 border-white/10"
                    : "bg-white/90 border-[#016B61]/10"
                }`}
              >
                <h3
                  className={`text-4xl font-bold mb-2 transition-all duration-300 
                  ${dark ? "text-[#A0E4CB]" : "text-[#0D4C92]"}`}
                >
                  {item.number}
                </h3>
                <p className={`${dark ? "text-gray-300" : "text-gray-600"}`}>
                  {item.text}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
