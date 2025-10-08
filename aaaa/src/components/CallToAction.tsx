import React, { useState } from 'react';
import UserRegistrationModal from './UserRegistrationModal'; // Adjust the import path as needed

const CallToAction: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Optional: Add any logic after successful submission
    console.log('Form submitted');
    setIsModalOpen(false); // Close modal after submission
  };

  return (
    <>
      <section className="relative py-32 bg-gradient-to-br from-sky-100 to-blue-50 overflow-hidden isolate">
        <div className="absolute -top-[20%] -left-[20%] w-[140%] h-[140%] bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.2)_0%,transparent_70%)] z-0 animate-[pulse_12s_infinite_ease-in-out]" />
        <div className="container max-w-[1320px] mx-auto px-8 relative z-10">
          <div className="text-center max-w-[800px] mx-auto">
            <h2 className="text-[3rem] font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-900 to-blue-500 mb-6 drop-shadow-[0_3px_6px_rgba(0,0,0,0.1)] animate-[slideIn_1s_ease-out]">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-gray-700 leading-loose mb-12 max-w-[600px] mx-auto opacity-90 animate-[slideIn_1.2s_ease-out]">
              Join thousands of patients and healthcare providers who trust our platform for their telemedicine needs.
            </p>

            <div className="flex justify-center gap-6 flex-wrap mb-16">
              <button
                onClick={handleOpenModal}
                className="relative px-10 py-4 bg-gradient-to-r from-indigo-900 to-blue-500 text-white font-bold text-[1.1rem] uppercase tracking-[0.05em] rounded-xl shadow-[0_6px_20px_rgba(59,130,246,0.4)] hover:-translate-y-[3px] hover:shadow-[0_10px_25px_rgba(59,130,246,0.5)] hover:bg-gradient-to-r hover:from-indigo-950 hover:to-blue-600 transition-all duration-300 overflow-hidden group"
              >
                Sign Up Now
                <span className="absolute top-0 left-[-100%] w-full h-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.3),transparent)] group-hover:left-[100%] transition-[left] duration-500" />
              </button>
              <button className="px-10 py-4 bg-transparent text-indigo-900 border-2 border-blue-500 font-bold text-[1.1rem] uppercase tracking-[0.05em] rounded-xl shadow-[0_4px_15px_rgba(59,130,246,0.2)] hover:-translate-y-[3px] hover:bg-blue-50/10 hover:border-blue-600 hover:shadow-[0_8px_20px_rgba(59,130,246,0.3)] transition-all duration-300">
                Learn More
              </button>
            </div>

            <div className="flex flex-col items-center gap-6">
              <div className="flex items-center gap-4 animate-[fadeIn_1.4s_ease-out]">
                <div className="flex items-center">
                  <img
                    className="w-12 h-12 rounded-full object-cover border-2 border-white -ml-4 first:ml-0 hover:scale-110 transition-transform duration-300 z-10"
                    src="https://ui-avatars.com/api/?name=Sarah&size=48&background=4F46E5&color=fff&rounded=true&bold=true"
                    alt="User"
                  />
                  <img
                    className="w-12 h-12 rounded-full object-cover border-2 border-white -ml-4 hover:scale-110 transition-transform duration-300 z-10"
                    src="https://ui-avatars.com/api/?name=John&size=48&background=10B981&color=fff&rounded=true&bold=true"
                    alt="User"
                  />
                  <img
                    className="w-12 h-12 rounded-full object-cover border-2 border-white -ml-4 hover:scale-110 transition-transform duration-300 z-10"
                    src="https://ui-avatars.com/api/?name=Emma&size=48&background=F59E0B&color=fff&rounded=true&bold=true"
                    alt="User"
                  />
                  <img
                    className="w-12 h-12 rounded-full object-cover border-2 border-white -ml-4 hover:scale-110 transition-transform duration-300 z-10"
                    src="https://ui-avatars.com/api/?name=Mike&size=48&background=EF4444&color=fff&rounded=true&bold=true"
                    alt="User"
                  />
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-900 text-white flex items-center justify-center font-bold text-sm border-2 border-white -ml-4 hover:scale-110 transition-transform duration-300">
                    +2K
                  </div>
                </div>
                <p className="text-base text-gray-700 font-semibold">Joined this month</p>
              </div>

              <div className="flex items-center gap-4 animate-[fadeIn_1.6s_ease-out]">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className="w-6 h-6 text-amber-400 drop-shadow-[0_2px_3px_rgba(0,0,0,0.1)]"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-base text-gray-700 font-semibold">4.9/5 from 10,000+ reviews</p>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none">
          <svg
            className="w-full h-[120px] rotate-y-180"
            data-name="Layer 1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path
              d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
              className="fill-white opacity-90 animate-[waveMove_20s_linear_infinite]"
            />
          </svg>
        </div>
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <UserRegistrationModal onClose={handleCloseModal} onSubmit={handleSubmit} />
          </div>
        </div>
      )}
    </>
  );
};

export default CallToAction;