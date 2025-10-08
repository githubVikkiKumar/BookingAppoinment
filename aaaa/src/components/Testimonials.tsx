import React, { useState } from 'react';

const testimonials = [
  {
    id: 1,
    name: 'Jennifer Smith',
    country: 'United States',
    rating: 5,
    review: 'The video consultation was seamless and the doctor was very attentive. I got my prescription within minutes after the call ended!',
    image: 'https://ui-avatars.com/api/?name=Jennifer+Smith&size=80&background=4F46E5&color=fff&rounded=true&bold=true'
  },
  {
    id: 2,
    name: 'Rahul Mehta',
    country: 'India',
    rating: 5,
    review: 'Being able to consult with specialists from around the world has been life-changing. The platform is easy to use and the doctors are excellent.',
    image: 'https://ui-avatars.com/api/?name=Rahul+Mehta&size=80&background=10B981&color=fff&rounded=true&bold=true'
  },
  {
    id: 3,
    name: 'Maria Rodriguez',
    country: 'Spain',
    rating: 4,
    review: 'I love that I can choose doctors who speak my native language. The appointment scheduling is flexible and works with my busy schedule.',
    image: 'https://ui-avatars.com/api/?name=Maria+Rodriguez&size=80&background=F59E0B&color=fff&rounded=true&bold=true'
  },
  {
    id: 4,
    name: 'James Wilson',
    country: 'Australia',
    rating: 5,
    review: 'The quality of care I received was outstanding. Being able to get a second opinion from a specialist overseas without traveling was invaluable.',
    image: 'https://ui-avatars.com/api/?name=James+Wilson&size=80&background=EF4444&color=fff&rounded=true&bold=true'
  },
];

const Testimonials: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const nextTestimonial = () => {
    setActiveIndex((prevIndex) => (prevIndex + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveIndex((prevIndex) => (prevIndex - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">Patient Testimonials</h2>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Hear what our patients have to say about their experience
          </p>
        </div>
        
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="flex items-center gap-8">
              <div className="flex-shrink-0">
                <img 
                  src={testimonials[activeIndex].image} 
                  alt={testimonials[activeIndex].name}
                  className="w-24 h-24 rounded-full object-cover"
                />
              </div>
              <div className="flex-grow">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <svg 
                      key={i}
                      className={`w-5 h-5 ${i < testimonials[activeIndex].rating ? 'text-yellow-400' : 'text-gray-300'}`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-lg text-gray-600 italic leading-relaxed mb-6">"{testimonials[activeIndex].review}"</p>
                <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-1">{testimonials[activeIndex].name}</h4>
                  <p className="text-gray-500">{testimonials[activeIndex].country}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center mt-8 gap-4">
            <button 
              onClick={prevTestimonial}
              className="w-10 h-10 rounded-full bg-white border border-gray-200 text-gray-600 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all flex items-center justify-center"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button 
              onClick={nextTestimonial}
              className="w-10 h-10 rounded-full bg-white border border-gray-200 text-gray-600 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all flex items-center justify-center"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          
          <div className="flex justify-center mt-4 gap-2">
            {testimonials.map((_, index) => (
              <button 
                key={index}
                onClick={() => setActiveIndex(index)}
                className={`w-3 h-3 rounded-full ${index === activeIndex ? 'bg-blue-600' : 'bg-gray-300'} transition-colors`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;