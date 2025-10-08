import React from 'react';

const steps = [
  {
    id: 1,
    title: 'Search for a Doctor',
    description: 'Browse through our extensive network of qualified healthcare professionals by specialty, location, or availability.',
    icon: '🔍'
  },
  {
    id: 2,
    title: 'Book Appointment',
    description: 'Select your preferred time slot and book an appointment with just a few clicks.',
    icon: '📅'
  },
  {
    id: 3,
    title: 'Consult via Secure Video Call',
    description: 'Connect with your doctor through our secure, HIPAA-compliant video consultation platform.',
    icon: '🎥'
  },
  {
    id: 4,
    title: 'Get Digital Reports',
    description: 'Receive prescriptions, test recommendations, and follow-up instructions digitally after your consultation.',
    icon: '📋'
  }
];

const HowItWorks: React.FC = () => {
  return (
    <section className="relative py-24 bg-gradient-to-br from-indigo-100 to-blue-50 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(37,99,235,0.1)_0%,transparent_50%)] z-0"></div>
      <div className="container max-w-6xl mx-auto px-6 relative z-10">
        <h2 className="text-4xl font-extrabold text-center bg-gradient-to-r from-indigo-900 to-blue-500 text-transparent bg-clip-text mb-6">
          How It Works
        </h2>
        <p className="text-center text-gray-600 text-lg leading-relaxed mb-16 max-w-xl mx-auto">
          Get the healthcare you need in four simple steps
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step) => (
            <div 
              key={step.id} 
              className="bg-white rounded-xl shadow-lg p-8 text-center relative transition-transform duration-300 ease-in-out border border-blue-100 hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="absolute top-2 left-4 bg-gradient-to-br from-blue-600 to-indigo-700 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-md">
                {step.id}
              </div>
              
              <div className="text-5xl mb-6 drop-shadow-md">{step.icon}</div>
              
              <h3 className="text-xl font-bold mb-3 text-gray-800">{step.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
        
        <div className="hidden lg:flex justify-center mt-10">
          <div className="flex items-center">
            {[1, 2, 3].map((index) => (
              <div key={index} className="w-24 h-1 bg-gradient-to-r from-blue-600 to-blue-200 mx-6 rounded relative
                before:content-[''] before:absolute before:w-3 before:h-3 before:bg-blue-600 before:rounded-full before:top-1/2 before:-left-1.5 before:-translate-y-1/2
                after:content-[''] after:absolute after:w-3 after:h-3 after:bg-blue-600 after:rounded-full after:top-1/2 after:-right-1.5 after:-translate-y-1/2">
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;