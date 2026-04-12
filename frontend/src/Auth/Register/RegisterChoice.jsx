import React from "react";
import { Link } from "react-router-dom";
import { ImOffice, ImCart } from "react-icons/im";
import { AiOutlineCheckCircle } from "react-icons/ai";

export default function RegisterChoice({ dark }) {
  return (
    <div
      className={`min-h-screen flex items-center justify-center px-6 py-20 transition-all duration-500
        ${dark ? "bg-[#0D1B2A]" : "bg-[#FAFDFC]"}
      `}
    >
      <div className="max-w-4xl w-full text-center">

        {/* Title */}
        <h1
          className={`text-4xl sm:text-5xl font-extrabold mb-14 tracking-wide
            ${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}
          `}
        >
          Register As
        </h1>

        {/* Two Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">

          {/* Distributor Box */}
          <Link
            to="/register/distributor"
            className={`p-10 rounded-2xl shadow-xl border-2 group cursor-pointer 
              transition-all duration-300 hover:scale-105 hover:border-[#0D4C92]
              ${dark ? "bg-[#112B3C] border-[#59C1BD]/30 hover:border-[#59C1BD]" :
                       "bg-white border-[#0D4C92]/20"}
            `}
          >
            <ImOffice
              className={`text-6xl mx-auto mb-5 
                ${dark ? "text-[#A0E4CB]" : "text-[#0D4C92]"}
              `}
            />

            <h2
              className={`text-2xl font-semibold mb-4
                ${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}
              `}
            >
              Distributor
            </h2>

            {/* POINT-WISE WITH CHECK ICONS */}
            <ul
              className={`text-left space-y-4 mt-3 text-[15px] leading-relaxed 
                ${dark ? "text-[#A0E4CB]/80" : "text-gray-700"}
              `}
            >
              <li className="flex items-start gap-2">
                <AiOutlineCheckCircle className="text-green-600 text-xl mt-0.5" />
                Sell medicines to medical shops
              </li>

              <li className="flex items-start gap-2">
                <AiOutlineCheckCircle className="text-green-600 text-xl mt-0.5" />
                Manage inventory easily
              </li>

              <li className="flex items-start gap-2">
                <AiOutlineCheckCircle className="text-green-600 text-xl mt-0.5" />
                Track orders in real time
              </li>

              <li className="flex items-start gap-2">
                <AiOutlineCheckCircle className="text-green-600 text-xl mt-0.5" />
                View analytics to grow business
              </li>

              <li className="flex items-start gap-2">
                <AiOutlineCheckCircle className="text-green-600 text-xl mt-0.5" />
                Reach more verified buyers
              </li>
            </ul>
          </Link>

          {/* Medical Shop Box */}
          <Link
            to="/register/medical"
            className={`p-10 rounded-2xl shadow-xl border-2 group cursor-pointer 
              transition-all duration-300 hover:scale-105 hover:border-[#016B61]
              ${dark ? "bg-[#112B3C] border-[#59C1BD]/30 hover:border-[#59C1BD]" :
                       "bg-white border-[#0D4C92]/20"}
            `}
          >
            <ImCart
              className={`text-6xl mx-auto mb-5 
                ${dark ? "text-[#A0E4CB]" : "text-[#016B61]"}
              `}
            />

            <h2
              className={`text-2xl font-semibold mb-4
                ${dark ? "text-[#CFF5E7]" : "text-[#016B61]"}
              `}
            >
              Medical Shop
            </h2>

            {/* POINT-WISE WITH CHECK ICONS */}
            <ul
              className={`text-left space-y-4 mt-3 text-[15px] leading-relaxed 
                ${dark ? "text-[#A0E4CB]/80" : "text-gray-700"}
              `}
            >
              <li className="flex items-start gap-2">
                <AiOutlineCheckCircle className="text-green-600 text-xl mt-0.5" />
                Buy medicines from verified distributors
              </li>

              <li className="flex items-start gap-2">
                <AiOutlineCheckCircle className="text-green-600 text-xl mt-0.5" />
                Access wide variety of stock
              </li>

              <li className="flex items-start gap-2">
                <AiOutlineCheckCircle className="text-green-600 text-xl mt-0.5" />
                Get competitive pricing
              </li>

              <li className="flex items-start gap-2">
                <AiOutlineCheckCircle className="text-green-600 text-xl mt-0.5" />
                Manage your store inventory easily
              </li>

              <li className="flex items-start gap-2">
                <AiOutlineCheckCircle className="text-green-600 text-xl mt-0.5" />
                Fast delivery from trusted suppliers
              </li>
            </ul>
          </Link>

        </div>
      </div>
    </div>
  );
}
