import React, { useState, useEffect } from 'react';

const About = () => {
  const [activeTab, setActiveTab] = useState('mission');
  const [isVisible, setIsVisible] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  useEffect(() => {
    setIsVisible(true);
    
    // Auto-rotate testimonials
    const interval = setInterval(() => {
      setCurrentTestimonial(prev => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const testimonials = [
    {
      name: "Dr. Emily Watson",
      role: "Cardiologist, London",
      quote: "Worldwide Health has revolutionized how I connect with patients globally. The platform is intuitive and secure.",
      rating: 5,
      avatar: "👩‍⚕️"
    },
    {
      name: "Ahmed Hassan",
      role: "Patient, Dubai",
      quote: "I received excellent care from specialists I never would have had access to locally. Truly life-changing experience.",
      rating: 5,
      avatar: "👨‍💼"
    },
    {
      name: "Dr. James Miller",
      role: "Pediatrician, New York",
      quote: "The quality of consultations and patient outcomes through this platform exceed my expectations every time.",
      rating: 5,
      avatar: "👨‍⚕️"
    }
  ];

  const achievements = [
    { year: "2020", title: "Founded", desc: "Worldwide Health established with a revolutionary vision", icon: "🚀" },
    { year: "2021", title: "Global Expansion", desc: "Successfully expanded to 50+ countries worldwide", icon: "🌍" },
    { year: "2022", title: "1M Milestone", desc: "Proudly served our millionth patient", icon: "🎉" },
    { year: "2023", title: "AI Integration", desc: "Launched advanced AI-powered diagnostic tools", icon: "🤖" },
    { year: "2024", title: "Excellence Award", desc: "Received Best Healthcare Platform Award", icon: "🏆" }
  ];

  const features = [
    {
      icon: "🔒",
      title: "Advanced Security",
      description: "End-to-end encryption and HIPAA compliance ensure your data is always protected."
    },
    {
      icon: "⚡",
      title: "Instant Consultations",
      description: "Connect with healthcare professionals in under 60 seconds, 24/7."
    },
    {
      icon: "🌐",
      title: "Multi-Language Support",
      description: "Available in 50+ languages to serve our global patient community."
    },
    {
      icon: "📱",
      title: "Mobile Excellence",
      description: "Native mobile apps for seamless healthcare access on any device."
    },
    {
      icon: "🔬",
      title: "AI-Powered Insights",
      description: "Advanced algorithms assist doctors in providing more accurate diagnoses."
    },
    {
      icon: "💊",
      title: "Digital Prescriptions",
      description: "Electronic prescriptions sent directly to your preferred pharmacy."
    }
  ];

  const values = [
    {
      icon: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
      title: "Compassion",
      description: "We believe healthcare should be delivered with empathy and understanding, putting patients first."
    },
    {
      icon: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: "Innovation",
      description: "We continuously improve our platform with cutting-edge technology and forward-thinking solutions."
    },
    {
      icon: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      title: "Collaboration",
      description: "We work together with healthcare providers to deliver the best possible care outcomes."
    },
    {
      icon: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
      title: "Privacy",
      description: "Your health information is secure and protected with the highest industry standards."
    },
    {
      icon: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: "Excellence",
      description: "We strive for the highest standards in everything we do, from technology to patient care."
    },
    {
      icon: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9 3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
      ),
      title: "Accessibility",
      description: "Making quality healthcare available and affordable for everyone, regardless of location."
    }
  ];

  const teamMembers = [
    {
      name: "Dr. Sarah Johnson",
      title: "Chief Medical Officer",
      bio: "Board-certified physician with 20+ years of experience in telemedicine and global health initiatives. Leading our medical excellence standards.",
      image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      credentials: ["MD, Harvard Medical School", "Board Certified Internal Medicine"]
    },
    {
      name: "Michael Chen",
      title: "CEO & Co-Founder",
      bio: "Technology entrepreneur passionate about making healthcare accessible through innovative solutions. Previously founded two successful healthtech companies.",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      credentials: ["MBA, Stanford Graduate School", "BS Computer Science, MIT"]
    },
    {
      name: "Dr. Maria Rodriguez",
      title: "Head of Global Operations",
      bio: "International health expert specializing in cross-border healthcare delivery and regulatory compliance across multiple countries.",
      image: "https://images.unsplash.com/photo-1594824475600-b5d9f2b7d7a2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      credentials: ["MD, Johns Hopkins", "MPH, Global Health"]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 text-white overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-300/10 rounded-full blur-2xl animate-bounce"></div>
          <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-blue-300/10 rounded-full blur-xl animate-ping"></div>
        </div>
        
        <div className="relative z-20 max-w-7xl mx-auto px-8 grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 animate-fade-in-up">
            <h1 className="text-6xl lg:text-7xl font-black bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent leading-tight">
              About Worldwide Health
            </h1>
            <p className="text-xl lg:text-2xl text-blue-100 leading-relaxed">
              Revolutionizing global healthcare through innovative technology and compassionate care
            </p>
            
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
              {[
                { label: "Countries", value: "150+" },
                { label: "Doctors", value: "10K+" }, 
                { label: "Patients", value: "1M+" },
                { label: "Success Rate", value: "99%" }
              ].map((stat, index) => (
                <div 
                  key={stat.label} 
                  className="group p-6 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl text-center transition-all duration-300 hover:-translate-y-2 hover:bg-white/20 hover:scale-105"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="text-4xl font-bold text-yellow-300 group-hover:text-yellow-200 transition-colors">
                    {stat.value}
                  </div>
                  <div className="text-sm font-medium text-blue-200 mt-2">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Hero Visual */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative">
              <div className="w-80 h-80 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-3xl opacity-30 animate-pulse"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-9xl animate-bounce">🏥</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-24 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
              Our Purpose
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover what drives us to transform healthcare globally
            </p>
          </div>
          
          <div className="bg-white rounded-3xl shadow-2xl p-12 border border-gray-100 backdrop-blur-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: "🎯",
                  title: "Our Mission",
                  description: "To provide accessible, high-quality healthcare to everyone, everywhere through innovative technology."
                },
                {
                  icon: "👁️",
                  title: "Our Vision", 
                  description: "A world where quality healthcare knows no boundaries or barriers."
                },
                {
                  icon: "💫",
                  title: "Our Impact",
                  description: "Transforming lives through better health outcomes and improved access to care."
                }
              ].map((card, index) => (
                <div 
                  key={card.title} 
                  className="group p-8 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border border-gray-200 hover:border-blue-300 transition-all duration-500 hover:-translate-y-2 hover:shadow-xl"
                >
                  <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-300">
                    <span className="text-3xl">{card.icon}</span>
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-gray-800 group-hover:text-blue-600 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-6">
              Why Choose Us
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Advanced features that set us apart in global healthcare
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="group bg-white/80 backdrop-blur-sm rounded-3xl p-8 border border-white/50 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 hover:bg-white"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-4 text-gray-800 group-hover:text-blue-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-24 bg-gradient-to-br from-gray-900 to-blue-900 text-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <h2 className="text-5xl font-bold bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent">
                Our Journey
              </h2>
              <div className="space-y-6 text-lg leading-relaxed text-gray-300">
                <p>
                  Founded in 2020, Worldwide Health emerged from a simple yet powerful vision: to make quality healthcare accessible to everyone, regardless of their location or circumstances.
                </p>
                <p>
                  Our founders, a team of healthcare professionals and technology experts, recognized the growing need for accessible medical consultations in an increasingly connected world.
                </p>
                <p>
                  Today, we're proud to serve millions of patients worldwide, connecting them with certified healthcare professionals who provide compassionate, expert care through our secure platform.
                </p>
              </div>
            </div>
            
            <div className="space-y-6">
              {achievements.map((item, index) => (
                <div 
                  key={index} 
                  className="group flex items-start space-x-4 p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105"
                >
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-blue-300 font-semibold text-sm mb-1">{item.year}</div>
                    <h4 className="text-xl font-bold mb-2 group-hover:text-blue-300 transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-gray-400 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
              Our Values
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <div 
                key={index}
                className="group bg-white/80 backdrop-blur-sm rounded-3xl p-8 border border-white/50 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-3"
              >
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                  {value.icon}
                </div>
                <h3 className="text-xl font-bold mb-4 text-gray-800 group-hover:text-purple-600 transition-colors">
                  {value.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 bg-gradient-to-br from-gray-100 to-blue-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-6">
              Meet Our Leadership
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The passionate team behind Worldwide Health's success
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {teamMembers.map((member, index) => (
              <div 
                key={index}
                className="group bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
              >
                <div className="relative overflow-hidden">
                  <img 
                    src={member.image} 
                    alt={member.name}
                    className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-4 left-4 right-4 flex space-x-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition-colors cursor-pointer">
                        💼
                      </div>
                      <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white hover:bg-purple-700 transition-colors cursor-pointer">
                        📧
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="p-8">
                  <h3 className="text-2xl font-bold mb-2 text-gray-800 group-hover:text-blue-600 transition-colors">
                    {member.name}
                  </h3>
                  <p className="text-blue-600 font-semibold mb-4">{member.title}</p>
                  <p className="text-gray-600 leading-relaxed mb-6">{member.bio}</p>
                  
                  <div className="space-y-2">
                    {member.credentials.map((credential, credIndex) => (
                      <div key={credIndex} className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full inline-block mr-2">
                        {credential}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-gradient-to-br from-indigo-900 to-purple-900 text-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent mb-6">
              What People Say
            </h2>
            <p className="text-xl text-indigo-200 max-w-3xl mx-auto">
              Real stories from our global healthcare community
            </p>
          </div>
          
          <div className="relative">
            <div className="overflow-hidden rounded-3xl">
              {testimonials.map((testimonial, index) => (
                <div 
                  key={index}
                  className={`transition-all duration-500 ${
                    index === currentTestimonial 
                      ? 'opacity-100 transform translate-x-0' 
                      : 'opacity-0 transform translate-x-full absolute inset-0'
                  }`}
                >
                  <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-12 border border-white/20">
                    <div className="flex items-center space-x-6 mb-8">
                      <div className="text-6xl">{testimonial.avatar}</div>
                      <div>
                        <div className="flex text-yellow-400 text-2xl mb-2">
                          {'⭐'.repeat(testimonial.rating)}
                        </div>
                        <h4 className="text-xl font-bold">{testimonial.name}</h4>
                        <p className="text-indigo-300">{testimonial.role}</p>
                      </div>
                    </div>
                    <blockquote className="text-2xl italic leading-relaxed text-indigo-100">
                      "{testimonial.quote}"
                    </blockquote>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-center space-x-3 mt-8">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentTestimonial 
                      ? 'bg-white scale-125' 
                      : 'bg-white/50 hover:bg-white/75'
                  }`}
                  onClick={() => setCurrentTestimonial(index)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-blue-600 to-purple-700 text-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center">
            <h2 className="text-5xl lg:text-6xl font-bold mb-6">
              Ready to Transform Your Healthcare Experience?
            </h2>
            <p className="text-xl text-blue-100 mb-12 max-w-3xl mx-auto leading-relaxed">
              Join millions of patients worldwide who trust Worldwide Health for their medical needs. 
              Experience the future of healthcare today.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
              <button className="group bg-white text-blue-600 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-blue-50 transition-all duration-300 hover:scale-105 hover:shadow-xl flex items-center justify-center space-x-2">
                <span>Get Started Now</span>
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
              <button className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-white hover:text-blue-600 transition-all duration-300 hover:scale-105">
                Learn More
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {[
                { icon: "👥", value: "1M+", name: "Happy Patients" },
                { icon: "⭐", value: "4.9/5", name: "Average Rating" },
                { icon: "🌍", value: "150+", name: "Countries" }
              ].map((stat, index) => (
                <div key={index} className="flex items-center justify-center space-x-4 bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                  <div className="text-4xl">{stat.icon}</div>
                  <div>
                    <div className="text-3xl font-bold text-yellow-300">{stat.value}</div>
                    <div className="text-blue-200">{stat.name}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-xl font-bold">W</span>
                </div>
                <span className="text-xl font-bold">Worldwide Health</span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Making quality healthcare accessible to everyone, everywhere through innovative technology and compassionate care.
              </p>
              <div className="flex space-x-4">
                {['📘', '🐦', '📷', '💼'].map((icon, index) => (
                  <div key={index} className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors cursor-pointer">
                    {icon}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-white">Services</h3>
              <div className="space-y-3">
                {['Online Consultations', 'Specialist Referrals', 'Digital Prescriptions', 'Health Records', 'Emergency Care'].map((service, index) => (
                  <div key={index} className="text-gray-400 hover:text-white transition-colors cursor-pointer">
                    {service}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-white">Company</h3>
              <div className="space-y-3">
                {['About Us', 'Our Mission', 'Careers', 'Press', 'Blog'].map((item, index) => (
                  <div key={index} className="text-gray-400 hover:text-white transition-colors cursor-pointer">
                    {item}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-white">Contact</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-sm">
                    📧
                  </div>
                  <span className="text-gray-400">support@worldwidehealth.com</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-sm">
                    📞
                  </div>
                  <span className="text-gray-400">+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-sm">
                    📍
                  </div>
                  <span className="text-gray-400">Global Healthcare Hub, Medical District</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-gray-400">
                © 2024 Worldwide Health. All rights reserved.
              </div>
              <div className="flex space-x-8">
                {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((link, index) => (
                  <div key={index} className="text-gray-400 hover:text-white transition-colors cursor-pointer">
                    {link}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default About;