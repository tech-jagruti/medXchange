import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImPlus } from "react-icons/im";
import { HiMenu, HiX } from "react-icons/hi";
import { IoMoonOutline } from "react-icons/io5";
import { IoSunnyOutline } from "react-icons/io5";
import { Link } from "react-router-dom";

function Navbar({ dark, setDark }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav
      className={`
        fixed w-full z-50 backdrop-blur-md transition-all duration-300
        ${dark ? "bg-[#09161f]/90 shadow-lg" : "bg-white/95 shadow-md"}
      `}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: 15 }}
              className={`
                w-10 h-10 rounded-xl flex items-center justify-center shadow-sm border
                ${dark ? "bg-[#59C1BD] border-[#A0E4CB]" : "bg-[#E6F4F3] border-[#016B61]/20"}
              `}
            >
              <ImPlus className={`${dark ? "text-white" : "text-[#0D4C92]"} text-xl`} />
            </motion.div>

            <span
              className={`
                text-2xl font-extrabold bg-clip-text text-transparent 
                bg-linear-to-r
                ${dark ? "from-[#CFF5E7] to-[#A0E4CB]" : "from-[#0D4C92] to-[#016B61]"}
              `}
            >
              MedXchange
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className={`nav-link ${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}`}>
              Home
            </Link>

            <Link to="/about" className={`nav-link ${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}`}>
              About
            </Link>

            <Link to="/contact" className={`nav-link ${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}`}>
              Contact
            </Link>

            {/* Login Button */}
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/login"
                className={`
                  px-6 py-2 rounded-lg font-medium shadow transition-all duration-300
                  bg-linear-to-r block
                  ${dark
                    ? "from-[#A0E4CB] to-[#59C1BD] text-[#0D4C92]"
                    : "from-[#0D4C92] to-[#016B61] text-white"
                  }
                `}
              >
                Login
              </Link>
            </motion.div>

            {/* Dark Mode Toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setDark(!dark)}
              className={`
                ml-4 rounded-full w-10 h-10 flex items-center justify-center
                transition-all duration-300 text-xl
                ${dark ? "bg-[#59C1BD]/40 text-white" : "bg-[#0D4C92]/10 text-[#0D4C92]"}
              `}
            >
              {dark ? <IoMoonOutline /> : <IoSunnyOutline />}
            </motion.button>
          </div>

          {/* Mobile Toggle */}
          <button
            className={`${dark ? "text-white" : "text-[#0D4C92]"} md:hidden`}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <HiX className="text-3xl" /> : <HiMenu className="text-3xl" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden pb-4 space-y-3 overflow-hidden"
            >
              <Link
                to="/"
                className={`mobile-link ${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}`}
                onClick={() => setIsOpen(false)}
              >
                Home
              </Link>

              <Link
                to="/about"
                className={`mobile-link ${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}`}
                onClick={() => setIsOpen(false)}
              >
                About
              </Link>

              <Link
                to="/contact"
                className={`mobile-link ${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}`}
                onClick={() => setIsOpen(false)}
              >
                Contact
              </Link>

              {/* Mobile Register */}
              <Link
                to="/register-choice"
                className={`
                  w-full px-6 py-2 rounded-lg border shadow block text-center
                  ${dark
                    ? "border-[#A0E4CB] text-[#A0E4CB] hover:bg-[#A0E4CB]/10"
                    : "border-[#0D4C92] text-[#0D4C92] hover:bg-[#0D4C92]/10"
                  }
                `}
                onClick={() => setIsOpen(false)}
              >
                Register
              </Link>

              {/* Mobile Login */}
              <Link
                to="/login"
                className={`
                  w-full px-6 py-2 rounded-lg shadow transition-all duration-300 block text-center
                  bg-linear-to-r
                  ${dark
                    ? "from-[#A0E4CB] to-[#59C1BD] text-[#0D4C92]"
                    : "from-[#0D4C92] to-[#016B61] text-white"
                  }
                `}
                onClick={() => setIsOpen(false)}
              >
                Login
              </Link>

              {/* Mobile Dark Mode */}
              <button
                onClick={() => setDark(!dark)}
                className={`
                  mt-2 w-full py-2 rounded-lg text-center
                  ${dark ? "bg-[#59C1BD]/30 text-white" : "bg-[#0D4C92]/10 text-[#0D4C92]"}
                `}
              >
                {dark ? "Dark Mode" : "Light Mode"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .nav-link {
          font-weight: 500;
          transition: 0.3s;
          position: relative;
        }
        .nav-link::after {
          content: '';
          position: absolute;
          width: 0;
          height: 2px;
          bottom: -4px;
          left: 0;
          background: currentColor;
          transition: 0.3s;
        }
        .nav-link:hover::after {
          width: 100%;
        }

        .mobile-link {
          display: block;
          font-weight: 500;
          transition: 0.3s;
          padding: 0.5rem 0;
        }
        .mobile-link:hover {
          opacity: 0.8;
          padding-left: 0.5rem;
        }
      `}</style>
    </nav>
  );
}

export default Navbar;
