

import React, { useRef } from "react";
import emailjs from "@emailjs/browser";
import { useToast } from "../../hooks/useToast";

export default function Contact({ dark }) {
  // Form ka reference create kiya
  const form = useRef();
  const toast = useToast();

  const sendEmail = (e) => {
    e.preventDefault();

    // --- YE IDs EMAILJS DASHBOARD SE COPY KAREIN ---
    const serviceID = "service_3d8fb2q";
    const templateID = "template_ms9ge1d"; 
    const publicKey = "ex_pYONdnCgZG197P";
   

    emailjs
      .sendForm(serviceID, templateID, form.current, publicKey)
      .then(
        (result) => {
          console.log("SUCCESS!", result.text);
          toast.success("Message sent successfully!");
          form.current.reset(); // Form khali karne ke liye
        },
        (error) => {
          console.log("FAILED...", error.text);
          toast.error("Failed to send message: " + error.text);
        }
      );
  };

  return (
    <section
      className={`min-h-screen py-24 px-6 sm:px-12 transition-all duration-500 flex items-center justify-center ${
        dark ? "bg-[#0B132B]" : "bg-gradient-to-br from-[#E0F7FA] to-[#FFFFFF]"
      }`}
    >
      <div className="max-w-2xl w-full mx-auto">
        {/* Section Header */}
        <div className="text-center mb-10">
          <h1
            className={`text-4xl sm:text-5xl font-black mb-3 tracking-tight ${
              dark ? "text-white" : "text-[#0D4C92]"
            }`}
          >
            Get in <span className="text-[#59C1BD]">Touch</span>
          </h1>
          <p className={`text-base font-medium ${dark ? "text-gray-400" : "text-gray-600"}`}>
             We are here to help. Send us a message!
          </p>
        </div>

        {/* Contact Form Card */}
        <div
          className={`p-8 sm:p-10 rounded-3xl border shadow-2xl transition-all ${
            dark ? "bg-[#1C2541] border-gray-700" : "bg-white border-white"
          }`}
        >
          <form ref={form} className="space-y-5" onSubmit={sendEmail}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className={`text-sm font-semibold ${dark ? "text-gray-300" : "text-[#0D4C92]"}`}>
                  First Name
                </label>
                <input
                  name="from_name" // EmailJS template me {{from_name}} likhna
                  type="text"
                  placeholder="John"
                  className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-[#59C1BD] outline-none transition-all ${
                    dark ? "bg-[#0B132B] border-gray-600 text-white" : "bg-gray-50 border-gray-200"
                  }`}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className={`text-sm font-semibold ${dark ? "text-gray-300" : "text-[#0D4C92]"}`}>
                  Last Name
                </label>
                <input
                  name="last_name"
                  type="text"
                  placeholder="Doe"
                  className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-[#59C1BD] outline-none transition-all ${
                    dark ? "bg-[#0B132B] border-gray-600 text-white" : "bg-gray-50 border-gray-200"
                  }`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={`text-sm font-semibold ${dark ? "text-gray-300" : "text-[#0D4C92]"}`}>
                Email Address
              </label>
              <input
                name="from_email" // EmailJS template me {{from_email}} likhna
                type="email"
                placeholder="name@example.com"
                className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-[#59C1BD] outline-none transition-all ${
                  dark ? "bg-[#0B132B] border-gray-600 text-white" : "bg-gray-50 border-gray-200"
                }`}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className={`text-sm font-semibold ${dark ? "text-gray-300" : "text-[#0D4C92]"}`}>
                Your Message
              </label>
              <textarea
                name="message" // EmailJS template me {{message}} likhna
                placeholder="How can we help you?"
                rows={4}
                className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-[#59C1BD] outline-none resize-none transition-all ${
                  dark ? "bg-[#0B132B] border-gray-600 text-white" : "bg-gray-50 border-gray-200"
                }`}
                required
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full px-10 py-4 rounded-xl font-bold text-white bg-[#59C1BD] hover:bg-[#4CAEA4] shadow-lg shadow-[#59C1BD]/30 transform transition hover:-translate-y-1 active:scale-95"
            >
              Send Message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}