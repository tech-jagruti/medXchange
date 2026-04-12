import { motion } from 'framer-motion';
import { FiClock, FiShoppingCart, FiFileText, FiShield } from "react-icons/fi";

const features = [
  // ... rest same ...
  {
    icon: FiClock,
    title: "Real-Time Stock Updates",
    description:
      "Monitor inventory levels across multiple distributors instantly. Never miss a stock opportunity again.",
  },
  {
    icon: FiShoppingCart,
    title: "Multi-Distributor Cart",
    description:
      "Order from multiple distributors in a single transaction. Streamline your procurement process.",
  },
  {
    icon: FiFileText,
    title: "GST Invoicing",
    description:
      "Automated GST-compliant invoicing for every transaction. Stay compliant effortlessly.",
  },
  {
    icon: FiShield,
    title: "Secure JWT Authentication",
    description:
      "Enterprise-grade security with JWT authentication. Your data is always protected.",
  },
];

export default function Features({ dark }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.4, ease: "easeOut" }
    }
  };

  return (
    <section
      id="features"
      className={`
        py-20 
        ${dark ? 'bg-[#0B1A25]' : 'bg-[#F2F9FF]'}
        transition-all duration-300
      `}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className={`text-4xl sm:text-5xl font-bold 
                          ${dark ? 'text-white' : 'text-[#0B1A25]'}`}>
            Powerful Features
          </h2>

          <p className={`text-xl 
                         ${dark ? 'text-gray-300' : 'text-gray-700'} 
                         max-w-2xl mx-auto mt-4`}>
            Everything you need to manage medical distribution efficiently and securely
          </p>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={cardVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className={`
                group rounded-2xl p-8 shadow-lg
                ${dark ? 'bg-[#102733] text-white' : 'bg-white text-[#0B1A25]'}
                hover:shadow-2xl
                transition-all duration-300
              `}
            >
              <div
                className={`
                  w-16 h-16 rounded-xl mb-6 flex items-center justify-center
                  bg-linear-to-br
                  ${dark 
                    ? "from-[#A0E4CB] to-[#59C1BD]" 
                    : "from-[#0D4C92] to-[#016B61]"
                  }
                  group-hover:rotate-6 transition-transform duration-300
                `}
              >
                <feature.icon 
                  className={`text-2xl ${dark ? "text-[#0D4C92]" : "text-white"}`} 
                />
              </div>

              <h3 className="text-xl font-bold mb-3">
                {feature.title}
              </h3>

              <p className={`${dark ? 'text-gray-300' : 'text-gray-600'}`}>
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
