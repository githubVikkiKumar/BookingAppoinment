import React, { useState } from 'react';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  
  const faqs: FAQItem[] = [
    {
      question: "How do I book an appointment with a doctor?",
      answer: "Booking an appointment is simple. You can search for doctors by specialty, location, or availability, then select a convenient time slot. You'll receive a confirmation email with all the details and reminders before your appointment."
    },
    {
      question: "What happens if I need to cancel or reschedule?",
      answer: "You can cancel or reschedule your appointment up to 4 hours before the scheduled time without any penalty. Simply go to 'My Appointments' in your account dashboard and select the reschedule or cancel option."
    },
    {
      question: "How do video consultations work?",
      answer: "Our video consultations use secure, encrypted technology. At your appointment time, you'll receive a notification to join. Ensure you have a stable internet connection, a working camera and microphone. The doctor will join the call and conduct your consultation just like an in-person visit."
    },
    {
      question: "Are my medical records secure?",
      answer: "Yes, we take data security very seriously. All your medical records and personal information are protected with end-to-end encryption and stored in HIPAA-compliant systems. Only authorized healthcare providers involved in your care can access your records."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit and debit cards, digital wallets like Apple Pay and Google Pay, and PayPal. For eligible services, we can also bill your insurance directly if you provide your insurance information before the appointment."
    },
    {
      question: "Can I get prescriptions through this platform?",
      answer: "Yes, doctors can issue prescriptions when medically necessary. These can be sent electronically to your preferred pharmacy, or you can choose to have medications delivered to your home through our partner pharmacies (service available in select locations)."
    },
    {
      question: "Is the service available internationally?",
      answer: "Yes, our platform connects patients with healthcare providers globally. However, please note that doctors can only practice in regions where they are licensed, and prescription services vary by country due to different regulations."
    },
    {
      question: "What if I experience technical issues during a consultation?",
      answer: "If you experience technical difficulties during a consultation, try refreshing your browser or restarting the app. Our 24/7 technical support team is available via live chat or phone. If issues persist, we'll reschedule your appointment at no additional cost."
    },
  ];
  
  const toggleFAQ = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };
  
  return (
    <section className="bg-gradient-to-b from-blue-50 via-purple-50 to-pink-50 py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 animate-pulse">
            Frequently Asked Questions
          </h2>
          <p className="mt-4 text-lg text-gray-700 max-w-2xl mx-auto">
            Discover answers to common questions about our healthcare platform with ease.
          </p>
        </div>
        
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 transform hover:scale-[1.03] hover:shadow-2xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 group"
            >
              <button
                className="w-full flex justify-between items-center p-6 text-left focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
                onClick={() => toggleFAQ(index)}
              >
                <span className="text-lg font-semibold text-gray-900 pr-6 group-hover:bg-clip-text group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 transition-all duration-200">
                  {faq.question}
                </span>
                <svg
                  className={`w-6 h-6 text-purple-600 transform transition-transform duration-300 ${
                    activeIndex === index ? 'rotate-180' : ''
                  } group-hover:scale-110 group-hover:text-pink-600`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              <div
                className={`${
                  activeIndex === index ? 'block' : 'hidden'
                } px-6 pb-6 text-gray-700 text-base leading-relaxed transition-all duration-300 bg-opacity-50 bg-white`}
              >
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <p className="text-lg text-gray-700 font-medium">Still have questions?</p>
          <a
            href="/contact"
            className="mt-4 inline-block px-8 py-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white font-semibold rounded-lg shadow-lg hover:from-pink-600 hover:via-purple-700 hover:to-blue-700 transform hover:scale-105 hover:shadow-2xl transition-all duration-300"
          >
            Contact Support
          </a>
        </div>
      </div>
    </section>
  );
};

export default FAQ;