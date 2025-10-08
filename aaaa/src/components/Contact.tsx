import React, { useState, useEffect } from 'react';

interface ContactForm {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  userType: 'patient' | 'doctor' | 'other';
}

interface ContactInfo {
  icon: string;
  title: string;
  description: string;
  details: string;
  link?: string;
}

const Contact: React.FC = () => {
  const [formData, setFormData] = useState<ContactForm>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    userType: 'patient'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);
  const [errors, setErrors] = useState<Partial<ContactForm>>({});
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const contactInfo: ContactInfo[] = [
    {
      icon: '🚨',
      title: 'Emergency Helpline',
      description: '24/7 Medical Emergency Support',
      details: '+91 1800-123-4567',
      link: 'tel:+911800123456'
    },
    {
      icon: '✉️',
      title: 'Email Support',
      description: 'General Inquiries & Support',
      details: 'support@mediconnect.in',
      link: 'mailto:support@mediconnect.in'
    },
    {
      icon: '💬',
      title: 'Live Chat',
      description: 'Instant Support Available',
      details: 'Available 9 AM - 9 PM',
      link: '#'
    },
    {
      icon: '📍',
      title: 'Our Office',
      description: 'Visit Our Headquarters',
      details: 'MediConnect Tower, Cyber City, Gurgaon, Haryana - 122002',
      link: 'https://maps.google.com'
    }
  ];

  const quickHelp = [
    {
      icon: '🩺',
      title: 'Book Appointment',
      description: 'Schedule with top doctors',
      action: 'Book Now',
      color: '#4F46E5'
    },
    {
      icon: '💊',
      title: 'Medicine Delivery',
      description: 'Order medicines online',
      action: 'Order Now',
      color: '#059669'
    },
    {
      icon: '📋',
      title: 'Health Records',
      description: 'Access your medical history',
      action: 'View Records',
      color: '#DC2626'
    },
    {
      icon: '🏥',
      title: 'Find Hospitals',
      description: 'Locate nearby hospitals',
      action: 'Find Now',
      color: '#7C3AED'
    }
  ];

  const faqData = [
    {
      question: 'How can I book an appointment?',
      answer: 'You can book appointments through our website, mobile app, or by calling our helpline. Simply select your doctor, choose available time slots, and confirm your booking.'
    },
    {
      question: 'Do you provide online consultations?',
      answer: 'Yes, we offer secure video consultations with certified doctors. You can book online consultations from the comfort of your home.'
    },
    {
      question: 'How can I access my medical records?',
      answer: 'Your medical records are securely stored in your account. Log in to access your complete health history, test results, and prescriptions.'
    },
    {
      question: 'Is medicine delivery available?',
      answer: 'Yes, we provide home delivery of medicines across major cities in India. Upload your prescription and get medicines delivered to your doorstep.'
    },
    {
      question: 'What are your consultation fees?',
      answer: 'Consultation fees vary by doctor and specialization. You can view fees on each doctor\'s profile before booking. We also offer affordable packages for regular checkups.'
    },
    {
      question: 'Do you accept insurance?',
      answer: 'Yes, we accept most major health insurance plans. Please check with our support team to confirm if your insurance is accepted.'
    }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name as keyof ContactForm]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<ContactForm> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s-()]{10,}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    } else if (formData.subject.trim().length < 3) {
      newErrors.subject = 'Subject must be at least 3 characters';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters long';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Form submitted:', formData);
      
      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        userType: 'patient'
      });
    } catch (error) {
      setSubmitStatus('error');
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#667eea] to-[#764ba2]">
      {/* Hero Section */}
      <section className={`relative min-h-[70vh] flex items-center overflow-hidden bg-gradient-to-br from-[#667eea] via-[#764ba2] to-[#f093fb] transition-opacity duration-800 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(255,255,255,0.1)_0%,transparent_50%),radial-gradient(circle_at_75%_75%,rgba(255,255,255,0.05)_0%,transparent_50%)] bg-[length:100px_100px] animate-[patternMove_20s_linear_infinite]" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-16 py-20">
          <div className={`transition-all duration-800 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-white text-sm font-medium mb-5">
              <span className="text-base">💙</span>
              <span>We're here to help</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-5 leading-tight">
              Get in <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#ffd89b] to-[#19547b]">Touch</span>
            </h1>
            <p className="text-lg text-white/90 mb-10 max-w-md leading-relaxed">
              Connect with our healthcare experts for personalized support. We're committed to providing you with the best medical assistance.
            </p>
            <div className="flex flex-wrap gap-5 mt-10 justify-center md:justify-start">
              {[
                { number: '24/7', label: 'Support Available' },
                { number: '50K+', label: 'Happy Patients' },
                { number: '< 2min', label: 'Response Time' }
              ].map((stat, index) => (
                <React.Fragment key={index}>
                  <div className="text-center">
                    <span className="block text-2xl font-bold text-white">{stat.number}</span>
                    <span className="block text-sm text-white/80 mt-1">{stat.label}</span>
                  </div>
                  {index < 2 && <div className="w-px h-10 bg-white/30 mx-5" />}
                </React.Fragment>
              ))}
            </div>
          </div>
          <div className="relative h-[300px] md:h-[500px]">
            {[
              { icon: '🩺', text: 'Expert Doctors', top: '20%', left: '10%', delay: '0.2s' },
              { icon: '💊', text: 'Medicine Delivery', top: '50%', right: '20%', delay: '2s' },
              { icon: '📱', text: '24/7 Support', bottom: '20%', left: '20%', delay: '4s' }
            ].map((card, index) => (
              <div
                key={index}
                className={`absolute flex items-center gap-3 px-5 py-5 bg-white/15 backdrop-blur-xl rounded-lg text-white border border-white/20 min-w-[180px] transform transition-all duration-800 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'} animate-[float_6s_ease-in-out_infinite] ${card.top} ${card.left} ${card.right} ${card.bottom}`}
                style={{ animationDelay: card.delay, transitionDelay: card.delay }}
              >
                <span className="text-2xl">{card.icon}</span>
                <span className="font-medium">{card.text}</span>
              </div>
            ))}
            {[
              { size: 100, top: '10%', right: '10%', delay: '1s' },
              { size: 60, bottom: '30%', right: '40%', delay: '1.5s' },
              { size: 80, top: '60%', left: '5%', delay: '2s' }
            ].map((circle, index) => (
              <div
                key={index}
                className={`absolute rounded-full bg-white/10 transition-opacity duration-1000 transform animate-[fadeInScale_2s_ease-out_forwards] ${circle.top} ${circle.right} ${circle.bottom} ${circle.left}`}
                style={{ width: `${circle.size}px`, height: `${circle.size}px`, animationDelay: circle.delay }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Quick Help Section */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Quick Actions</h2>
            <p className="mt-4 text-lg text-gray-600 max-w-xl mx-auto">
              Need immediate help? Try these quick options
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-16">
            {quickHelp.map((item, index) => (
              <div
                key={index}
                className="relative bg-white rounded-xl p-8 text-center shadow-lg border border-gray-100 transition-all duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] hover:-translate-y-2 hover:shadow-2xl"
                style={{ '--card-color': item.color } as React.CSSProperties}
              >
                <div className="absolute top-0 left-0 right-0 h-1 bg-[var(--card-color)] transform scale-x-0 origin-left transition-transform duration-300 ease-out hover:scale-x-100" />
                <div className="text-5xl mb-5">{item.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">{item.description}</p>
                <button
                  className="px-7 py-3 bg-[var(--card-color)] text-white rounded-full font-medium text-sm hover:scale-105 hover:shadow-lg transition-all duration-300 ease-out"
                >
                  {item.action}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-[1fr_400px] gap-16">
          {/* Contact Form */}
          <div className="bg-white rounded-2xl p-12 shadow-lg border border-gray-100">
            <div className="mb-10">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Send us a Message</h2>
              <p className="mt-3 text-gray-600 text-base leading-relaxed">
                Fill out the form below and we'll get back to you within 24 hours
              </p>
            </div>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                    <span>Full Name</span>
                    <span className="text-red-500 font-semibold">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full p-4 border-2 rounded-lg ${errors.name ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-300 focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)]`}
                    placeholder="Enter your full name"
                  />
                  {errors.name && <span className="text-red-500 text-sm flex items-center gap-1.5"><span className="text-xs">⚠</span>{errors.name}</span>}
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                    <span>I am a</span>
                    <span className="text-red-500 font-semibold">*</span>
                  </label>
                  <select
                    id="userType"
                    name="userType"
                    value={formData.userType}
                    onChange={handleInputChange}
                    className="w-full p-4 border-2 border-gray-200 bg-gray-50 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white cursor-pointer transition-all duration-300 focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)]"
                  >
                    <option value="patient">Patient</option>
                    <option value="doctor">Doctor</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                    <span>Email Address</span>
                    <span className="text-red-500 font-semibold">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`w-full p-4 border-2 rounded-lg ${errors.email ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-300 focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)]`}
                    placeholder="your.email@example.com"
                  />
                  {errors.email && <span className="text-red-500 text-sm flex items-center gap-1.5"><span className="text-xs">⚠</span>{errors.email}</span>}
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                    <span>Phone Number</span>
                    <span className="text-red-500 font-semibold">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={`w-full p-4 border-2 rounded-lg ${errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-300 focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)]`}
                    placeholder="+91 98765 43210"
                  />
                  {errors.phone && <span className="text-red-500 text-sm flex items-center gap-1.5"><span className="text-xs">⚠</span>{errors.phone}</span>}
                </div>
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                  <span>Subject</span>
                  <span className="text-red-500 font-semibold">*</span>
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  className={`w-full p-4 border-2 rounded-lg ${errors.subject ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-300 focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)]`}
                  placeholder="What can we help you with?"
                />
                {errors.subject && <span className="text-red-500 text-sm flex items-center gap-1.5"><span className="text-xs">⚠</span>{errors.subject}</span>}
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-1 text-sm font-medium text-gray-700">
                  <span>Message</span>
                  <span className="text-red-500 font-semibold">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  className={`w-full p-4 border-2 rounded-lg ${errors.message ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none focus:border-blue-500 focus:bg-white min-h-[120px] resize-y transition-all duration-300 focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)]`}
                  placeholder="Please describe your inquiry in detail..."
                />
                {errors.message && <span className="text-red-500 text-sm flex items-center gap-1.5"><span className="text-xs">⚠</span>{errors.message}</span>}
              </div>
              <button
                type="submit"
                className={`w-full flex items-center justify-center gap-2.5 px-8 py-4 bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white rounded-lg font-semibold text-base hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending Message...
                  </>
                ) : (
                  <>
                    Send Message
                    <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </>
                )}
              </button>
              {submitStatus === 'success' && (
                <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg mt-5">
                  <div className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold">✓</div>
                  <div>
                    <h4 className="text-base font-semibold text-green-600">Message Sent Successfully!</h4>
                    <p className="text-gray-600 text-sm leading-relaxed">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                  </div>
                </div>
              )}
              {submitStatus === 'error' && (
                <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg mt-5">
                  <div className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold">✗</div>
                  <div>
                    <h4 className="text-base font-semibold text-red-600">Something went wrong</h4>
                    <p className="text-gray-600 text-sm leading-relaxed">Sorry, there was an error sending your message. Please try again.</p>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Contact Info */}
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Get in Touch</h2>
              <p className="mt-3 text-gray-600 text-base leading-relaxed">
                Multiple ways to reach us for any healthcare assistance
              </p>
            </div>
            <div className="space-y-5">
              {contactInfo.map((info, index) => (
                <div
                  key={index}
                  className="bg-white rounded-lg p-6 flex items-center gap-4 shadow-md border border-gray-100 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center text-2xl">{info.icon}</div>
                  <div className="flex-1">
                    <h3 className="text-base font-semibold text-gray-900 mb-1">{info.title}</h3>
                    <p className="text-gray-600 text-sm mb-1.5">{info.description}</p>
                    {info.link ? (
                      <a href={info.link} className="text-blue-600 text-sm font-medium hover:text-blue-800 transition-colors duration-300">{info.details}</a>
                    ) : (
                      <p className="text-gray-700 text-sm font-medium">{info.details}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-lg p-8 shadow-md border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-5 text-center">Office Hours</h3>
              <div className="space-y-3">
                {[
                  { day: 'Monday - Friday', time: '9:00 AM - 6:00 PM' },
                  { day: 'Saturday', time: '10:00 AM - 4:00 PM' },
                  { day: 'Sunday', time: 'Emergency Only' }
                ].map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-b-0">
                    <span className="text-gray-700 font-medium">{item.day}</span>
                    <span className="text-blue-600 font-semibold">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-lg p-8 shadow-md border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-5 text-center">Find Us</h3>
              <div className="rounded-lg overflow-hidden shadow-lg">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3507.2494385044544!2d77.08785931508142!3d28.459489782494487!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d19c3c0000001%3A0x3ffce2f8c1c7e1a5!2sCyber%20City%2C%20Gurugram%2C%20Haryana!5e0!3m2!1sen!2sin!4v1635000000000!5m2!1sen!2sin"
                  width="100%"
                  height="250"
                  className="border-0 rounded-lg"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="MediConnect Office Location"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Frequently Asked Questions</h2>
            <p className="mt-4 text-lg text-gray-600 max-w-xl mx-auto">
              Quick answers to common questions about our services
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16">
            {faqData.map((faq, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-lg p-8 border-2 border-transparent transition-all duration-300 ease-out hover:bg-white hover:border-gray-200 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 leading-tight flex-1 mr-4">{faq.question}</h3>
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-lg font-semibold transition-all duration-300 hover:bg-blue-800 hover:rotate-45">+</div>
                </div>
                <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-gray-900 text-white py-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(79,70,229,0.1)_0%,transparent_50%),radial-gradient(circle_at_80%_80%,rgba(124,58,237,0.1)_0%,transparent_50%)] bg-[length:200px_200px]" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr_1.5fr] gap-12 mb-16">
            <div className="text-center md:text-left max-w-sm mx-auto md:mx-0">
              <div className="flex items-center gap-3 mb-6 justify-center md:justify-start">
                <span className="text-3xl">🏥</span>
                <span className="text-2xl font-bold">MediConnect</span>
              </div>
              <p className="text-gray-200 leading-relaxed mb-8">
                Your trusted healthcare partner providing comprehensive medical services with cutting-edge technology and compassionate care.
              </p>
              <div className="flex gap-4 justify-center md:justify-start">
                {['Facebook', 'Twitter', 'Instagram', 'LinkedIn'].map((platform, index) => (
                  <a
                    key={index}
                    href="#"
                    className="w-11 h-11 bg-white/10 rounded-lg flex items-center justify-center text-gray-300 hover:bg-white/20 hover:text-white hover:-translate-y-0.5 transition-all duration-300 backdrop-blur-md border border-white/10"
                    aria-label={platform}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      {platform === 'Facebook' && (
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      )}
                      {platform === 'Twitter' && (
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                      )}
                      {platform === 'Instagram' && (
                        <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987 6.62 0 11.987-5.367 11.987-11.987C24.014 5.367 18.637.001 12.017.001zM8.449 16.988c-2.524 0-4.57-2.046-4.57-4.57s2.046-4.57 4.57-4.57 4.57 2.046 4.57 4.57-2.046 4.57-4.57 4.57zm7.138 0c-2.524 0-4.57-2.046-4.57-4.57s2.046-4.57 4.57-4.57 4.57 2.046 4.57 4.57-2.046 4.57-4.57 4.57z" />
                      )}
                      {platform === 'LinkedIn' && (
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      )}
                    </svg>
                  </a>
                ))}
              </div>
            </div>
            {[
              { title: 'Services', links: ['Online Consultations', 'Appointment Booking', 'Medicine Delivery', 'Health Records', 'Lab Tests'] },
              { title: 'Specialties', links: ['Cardiology', 'Dermatology', 'Pediatrics', 'Orthopedics', 'Neurology'] },
              { title: 'Support', links: ['Help Center', 'Contact Us', 'Privacy Policy', 'Terms of Service', 'Insurance'] }
            ].map((section, index) => (
              <div key={index} className="text-center md:text-left">
                <h3 className="text-lg font-semibold text-white mb-6">{section.title}</h3>
                <ul className="space-y-3">
                  {section.links.map((link, i) => (
                    <li key={i}>
                      <a href="#" className="text-gray-300 text-sm hover:text-white hover:translate-x-1 transition-all duration-300">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="text-center md:text-left">
              <h3 className="text-lg font-semibold text-white mb-6">Contact Info</h3>
              <div className="space-y-4">
                {[
                  { icon: '📞', text: '+91 1800-123-4567' },
                  { icon: '✉️', text: 'support@mediconnect.in' },
                  { icon: '📍', text: 'Cyber City, Gurgaon, Haryana' }
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3 justify-center md:justify-start">
                    <span className="text-lg w-9 text-center">{item.icon}</span>
                    <span className="text-gray-300 text-sm">{item.text}</span>
                  </div>
                ))}
                <div className="flex items-center gap-3 mt-6 bg-red-500/20 border border-red-500/30 rounded-lg p-4 justify-center md:justify-start">
                  <span className="text-lg">🚨</span>
                  <span className="text-red-200 font-medium text-sm">24/7 Emergency Support Available</span>
                </div>
              </div>
            </div>
          </div>
          <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-10" />
          <div className="flex flex-col md:flex-row justify-between items-center gap-5">
            <p className="text-gray-300 text-sm">
              © 2024 MediConnect. All rights reserved. | Made with ❤️ for better healthcare
            </p>
            <div className="flex gap-3">
              {['ISO Certified', 'HIPAA Compliant', 'SSL Secured'].map((badge, index) => (
                <span key={index} className="bg-white/10 text-gray-200 px-3 py-1.5 rounded-full text-xs font-medium border border-white/10 backdrop-blur-md">{badge}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Contact;