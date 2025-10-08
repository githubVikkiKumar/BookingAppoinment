// TopSpecialties.tsx
import React from 'react';
import { Link } from 'react-router-dom';

const specialties = [
  {
    id: 1,
    name: 'Cardiology',
    icon: '❤️',
    description: 'Heart and cardiovascular system specialists'
  },
  {
    id: 2,
    name: 'Neurology',
    icon: '🧠',
    description: 'Brain, spinal cord and nervous system experts'
  },
  {
    id: 3,
    name: 'Orthopedics',
    icon: '🦴',
    description: 'Bone, joint, ligament and muscle specialists'
  },
  {
    id: 4,
    name: 'Oncology',
    icon: '🔬',
    description: 'Cancer diagnosis and treatment experts'
  },
  {
    id: 5,
    name: 'Pediatrics',
    icon: '👶',
    description: 'Child and adolescent healthcare specialists'
  },
  {
    id: 6,
    name: 'Dermatology',
    icon: '🧬',
    description: 'Skin, hair and nail health experts'
  },
  {
    id: 7,
    name: 'Gastroenterology',
    icon: '🩺',
    description: 'Digestive system and gastrointestinal specialists'
  },
  {
    id: 8,
    name: 'Psychiatry',
    icon: '🧘',
    description: 'Mental health and behavioral disorder experts'
  },
  {
    id: 9,
    name: 'Endocrinology',
    icon: '🩺',
    description: 'Hormone and metabolic disorder specialists'
  },
  {
    id: 10,
    name: 'Ophthalmology',
    icon: '👁️',
    description: 'Eye and vision care specialists'
  },
  {
    id: 11,
    name: 'Pulmonology',
    icon: '🫁',
    description: 'Lung and respiratory system experts'
  },
  {
    id: 12,
    name: 'Nephrology',
    icon: '🩺',
    description: 'Kidney function and disease specialists'
  },
  {
    id: 13,
    name: 'Rheumatology',
    icon: '🦴',
    description: 'Autoimmune and joint disorder experts'
  },
  {
    id: 14,
    name: 'Urology',
    icon: '🩺',
    description: 'Urinary tract and male reproductive specialists'
  },
  {
    id: 15,
    name: 'Gynecology',
    icon: '🩺',
    description: 'Female reproductive health specialists'
  },
  {
    id: 16,
    name: 'Allergy & Immunology',
    icon: '🛡️',
    description: 'Allergy and immune system specialists'
  },
  {
    id: 17,
    name: 'Hematology',
    icon: '🩺',
    description: 'Blood disorder and disease experts'
  },
  {
    id: 18,
    name: 'Infectious Disease',
    icon: '🦠',
    description: 'Infection prevention and treatment specialists'
  },
  {
    id: 19,
    name: 'Anesthesiology',
    icon: '💉',
    description: 'Anesthesia and pain management experts'
  },
  {
    id: 20,
    name: 'Radiology',
    icon: '📷',
    description: 'Medical imaging and diagnosis specialists'
  },
  {
    id: 21,
    name: 'Physical Therapy',
    icon: '🏋️',
    description: 'Rehabilitation and mobility specialists'
  },
  {
    id: 22,
    name: 'Dentistry',
    icon: '🦷',
    description: 'Oral health and dental care experts'
  },
  {
    id: 23,
    name: 'Podiatry',
    icon: '🦶',
    description: 'Foot and ankle health specialists'
  },
  {
    id: 24,
    name: 'Otolaryngology',
    icon: '👂',
    description: 'Ear, nose, and throat specialists'
  },
  {
    id: 25,
    name: 'Geriatrics',
    icon: '👴',
    description: 'Elderly healthcare specialists'
  },
  {
    id: 26,
    name: 'Neonatology',
    icon: '👶',
    description: 'Newborn and premature infant specialists'
  },
  {
    id: 27,
    name: 'Plastic Surgery',
    icon: '✂️',
    description: 'Reconstructive and cosmetic surgery experts'
  },
  {
    id: 28,
    name: 'Sports Medicine',
    icon: '🏃',
    description: 'Athletic injury and performance specialists'
  },
  {
    id: 29,
    name: 'Pathology',
    icon: '🔬',
    description: 'Disease diagnosis through lab analysis'
  },

];

const TopSpecialties: React.FC = () => {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
          Top Specialties
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {specialties.map((specialty) => (
            <div 
              key={specialty.id} 
              className="group bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 p-6 border border-gray-100 hover:border-blue-200"
            >
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {specialty.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300">
                {specialty.name}
              </h3>
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                {specialty.description}
              </p>
              <Link 
                to={`/doctors/${specialty.name.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`} 
                className="inline-flex items-center text-blue-600 font-medium hover:text-blue-800 transition-colors duration-300 group-hover:underline"
              >
                Find Doctors 
                <svg className="ml-1 w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TopSpecialties;