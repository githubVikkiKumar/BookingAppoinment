import React from 'react';

const AppPreview: React.FC = () => {
  return (
    <section className="py-32 bg-gradient-to-br from-indigo-100 to-gray-100 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Left side - App screenshots */}
          <div className="relative" style={{ perspective: '1000px' }}>
            <div className="relative p-8">
              {/* Main phone mockup */}
              <div 
                className="relative w-70 h-140 bg-white rounded-3xl border-8 border-gray-900 shadow-2xl transition-all duration-500 ease-in-out hover:-translate-y-2.5 hover:shadow-3xl z-10"
                style={{ 
                  width: '280px', 
                  height: '560px',
                  transform: 'translateX(10%) rotateY(-10deg)',
                  zIndex: 2
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-10px) rotateY(0deg)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateX(10%) rotateY(-10deg)';
                }}
              >
                {/* Notch */}
                <div className="w-30 h-5 bg-gray-900 rounded-b-xl absolute top-0 left-1/2 transform -translate-x-1/2" style={{ width: '120px' }}></div>
                
                {/* Volume buttons */}
                <div className="w-1 h-10 bg-gray-500 absolute -left-3 top-20 rounded-sm"></div>
                <div className="w-1 h-10 bg-gray-500 absolute -left-3 top-32 rounded-sm" style={{ top: '130px' }}></div>
                
                {/* Power button */}
                <div className="w-1 h-20 bg-gray-500 absolute -right-3 top-25 rounded-sm" style={{ top: '100px' }}></div>
                
                {/* Screen */}
                <div className="w-full h-full overflow-hidden rounded-3xl">
                  <img 
                    src="https://img.freepik.com/free-photo/portrait-male-doctor_23-2148480369.jpg?semt=ais_hybrid&w=740&q=80" 
                    className="w-full h-full object-cover rounded-3xl"
                    alt="Health App UI"
                  />
                </div>
              </div>
              
              {/* Secondary phone mockup (positioned behind) */}
              <div 
                className="absolute top-16 left-0 w-65 h-130 bg-white rounded-3xl border-8 border-gray-900 shadow-2xl transition-all duration-500 ease-in-out hover:-translate-y-2.5 hover:shadow-3xl z-0"
                style={{ 
                  width: '260px', 
                  height: '520px',
                  transform: 'translateX(-10%) rotateY(10deg)',
                  zIndex: 1
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-10px) rotateY(0deg)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateX(-10%) rotateY(10deg)';
                }}
              >
                {/* Notch */}
                <div className="w-30 h-5 bg-gray-900 rounded-b-xl absolute top-0 left-1/2 transform -translate-x-1/2" style={{ width: '120px' }}></div>
                
                {/* Screen */}
                <div className="w-full h-full overflow-hidden rounded-3xl">
                  <img 
                    src="https://img.freepik.com/free-photo/portrait-male-doctor_23-2148480369.jpg?semt=ais_hybrid&w=740&q=80" 
                    className="w-full h-full object-cover rounded-3xl"
                    alt="Doctor Profile Screen"
                  />
                </div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-600 bg-opacity-20 rounded-full transform -translate-x-12 translate-y-12" style={{ zIndex: 0 }}></div>
              <div className="absolute top-0 right-0 w-50 h-50 bg-blue-600 bg-opacity-20 rounded-full transform translate-x-12 -translate-y-12" style={{ zIndex: 0, width: '200px', height: '200px' }}></div>
            </div>
          </div>
          
          {/* Right side - App features */}
          <div className="p-8">
            <h2 className="text-4xl font-extrabold text-blue-800 mb-6 leading-tight bg-gradient-to-r from-blue-800 to-blue-500 bg-clip-text text-transparent">
              Healthcare in Your Pocket
            </h2>
            <p className="text-gray-600 text-lg mb-10 leading-relaxed max-w-lg">
              Download our mobile app to access world-class healthcare services anytime, anywhere. 
              Book appointments, consult with doctors, access medical records, and more—all from your smartphone.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Feature 1 */}
              <div className="group relative overflow-hidden bg-gradient-to-br from-white via-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100 shadow-lg hover:-translate-y-3 hover:shadow-2xl hover:shadow-blue-200/50 transition-all duration-500 cursor-pointer">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-transparent to-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10 flex items-start">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mr-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-700 transition-colors duration-300">Easy Appointment Booking</h3>
                    <p className="text-gray-600 text-sm leading-relaxed group-hover:text-gray-700 transition-colors duration-300">Schedule appointments with just a few taps</p>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-400/20 to-transparent rounded-full transform translate-x-10 -translate-y-10 group-hover:scale-150 transition-transform duration-700"></div>
              </div>
              
              {/* Feature 2 */}
              <div className="group relative overflow-hidden bg-gradient-to-br from-white via-emerald-50 to-teal-50 p-6 rounded-2xl border border-emerald-100 shadow-lg hover:-translate-y-3 hover:shadow-2xl hover:shadow-emerald-200/50 transition-all duration-500 cursor-pointer">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/5 via-transparent to-teal-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10 flex items-start">
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center mr-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-emerald-700 transition-colors duration-300">Video Consultations</h3>
                    <p className="text-gray-600 text-sm leading-relaxed group-hover:text-gray-700 transition-colors duration-300">Connect with doctors through secure video calls</p>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-emerald-400/20 to-transparent rounded-full transform translate-x-10 -translate-y-10 group-hover:scale-150 transition-transform duration-700"></div>
              </div>
              
              {/* Feature 3 */}
              <div className="group relative overflow-hidden bg-gradient-to-br from-white via-purple-50 to-pink-50 p-6 rounded-2xl border border-purple-100 shadow-lg hover:-translate-y-3 hover:shadow-2xl hover:shadow-purple-200/50 transition-all duration-500 cursor-pointer">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 via-transparent to-pink-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10 flex items-start">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mr-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-purple-700 transition-colors duration-300">Medical Records</h3>
                    <p className="text-gray-600 text-sm leading-relaxed group-hover:text-gray-700 transition-colors duration-300">Access your health records and prescriptions anytime</p>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-purple-400/20 to-transparent rounded-full transform translate-x-10 -translate-y-10 group-hover:scale-150 transition-transform duration-700"></div>
              </div>
              
              {/* Feature 4 */}
              <div className="group relative overflow-hidden bg-gradient-to-br from-white via-orange-50 to-red-50 p-6 rounded-2xl border border-orange-100 shadow-lg hover:-translate-y-3 hover:shadow-2xl hover:shadow-orange-200/50 transition-all duration-500 cursor-pointer">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-600/5 via-transparent to-red-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10 flex items-start">
                  <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mr-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-orange-700 transition-colors duration-300">24/7 Support</h3>
                    <p className="text-gray-600 text-sm leading-relaxed group-hover:text-gray-700 transition-colors duration-300">Get help whenever you need it with in-app support</p>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-orange-400/20 to-transparent rounded-full transform translate-x-10 -translate-y-10 group-hover:scale-150 transition-transform duration-700"></div>
              </div>
            </div>
            
            {/* App store buttons */}
            <div className="flex gap-4 mt-10">
              <a href="https://www.apple.com/app-store/" className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                <svg className="w-7 h-7 mr-3" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.5227 19.3325C16.9324 20.0081 16.2764 19.9507 15.6468 19.6732C14.9898 19.3957 14.2755 19.3814 13.5612 19.6732C12.6855 20.0368 12.1809 19.9507 11.6476 19.3325C8.84706 16.4367 9.24376 11.8848 12.4844 11.7699C13.2561 11.8131 13.7894 12.2341 14.2324 12.2772C14.9035 12.1624 15.5317 11.7269 16.2459 11.7986C17.1359 11.8848 17.8071 12.2485 18.2469 12.8954C15.8898 14.2448 16.3583 17.3 18.5244 18.0469C18.1704 18.5397 17.7737 19.0324 17.5227 19.3325ZM14.1467 11.6694C14.0324 10.1481 15.2612 8.91347 16.6898 8.77139C16.8899 10.4642 15.1754 11.7699 14.1467 11.6694Z" />
                </svg>
                <div className="flex flex-col">
                  <div className="text-xs font-normal">Download on the</div>
                  <div className="text-base font-semibold">App Store</div>
                </div>
              </a>
              
              <a href="https://play.google.com/store/games" className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                <svg className="w-7 h-7 mr-3" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3.60001 3.60001L12.3429 12.3429L3.60001 21.0857H7.37144L14.2286 14.2286L7.37144 7.37144H3.60001ZM10.6286 7.37144L12.3429 9.08573L14.0571 7.37144H10.6286ZM14.0571 17.3143L12.3429 15.6L10.6286 17.3143H14.0571Z" />
                  <path d="M17.3143 3.60001L12.3429 8.57144L14.0571 10.2857L20.4 3.60001H17.3143Z" />
                  <path d="M20.4 21.0857L14.0571 14.7429L12.3429 16.4571L17.3143 21.0857H20.4Z" />
                </svg>
                <div className="flex flex-col">
                  <div className="text-xs font-normal">GET IT ON</div>
                  <div className="text-base font-semibold">Google Play</div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AppPreview;