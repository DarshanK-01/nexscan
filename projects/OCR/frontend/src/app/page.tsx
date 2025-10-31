// app/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaRocket, FaBrain, FaLock, FaSync, FaCheck, FaStar, FaLightbulb, FaMoon } from 'react-icons/fa';

export default function Home() {
  const [darkMode, setDarkMode] = useState(false);
  
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
  }, []);
  
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${darkMode ? 'bg-gray-900 text-gray-100' : 'bg-gradient-to-b from-blue-50 to-indigo-50 text-gray-900'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-50 backdrop-blur-md ${darkMode ? 'bg-gray-900/90' : 'bg-white/90'} border-b ${darkMode ? 'border-gray-800' : 'border-gray-200'} transition-colors duration-300`}>
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center"
          >
            <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center">
              <FaSync className="text-white" />
            </div>
            <h1 className="ml-3 text-2xl font-bold">Nex<span className="text-blue-500">Scan</span></h1>
          </motion.div>
          
          <div className="flex items-center space-x-6">
            <nav className="hidden md:flex space-x-8">
              <a href="#features" className="hover:text-blue-500 transition-colors">Features</a>
              <a href="#how-it-works" className="hover:text-blue-500 transition-colors">How It Works</a>
              <a href="#pricing" className="hover:text-blue-500 transition-colors">Pricing</a>
              <a href="#contact" className="hover:text-blue-500 transition-colors">Contact</a>
            </nav>
            
            <button 
              onClick={toggleDarkMode}
              className={`p-2 rounded-full ${darkMode ? 'bg-gray-800 text-yellow-300' : 'bg-gray-200 text-gray-700'} transition-colors`}
              aria-label="Toggle dark mode"
            >
              {darkMode ? <FaLightbulb /> : <FaMoon />}
            </button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-6 py-2 rounded-full font-medium ${darkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700'} text-white transition-colors`}
            >
              Get Started
            </motion.button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-1/2 -left-1/4 w-[150%] h-[150%]">
            <div className={`absolute inset-0 bg-gradient-to-r ${darkMode ? 'from-blue-900/10 to-indigo-900/10' : 'from-blue-200/30 to-indigo-200/30'} rounded-full`}></div>
            <div className={`absolute top-1/3 left-1/4 w-80 h-80 ${darkMode ? 'bg-blue-900/20' : 'bg-blue-300/30'} rounded-full blur-3xl`}></div>
            <div className={`absolute top-2/3 right-1/4 w-64 h-64 ${darkMode ? 'bg-indigo-900/20' : 'bg-indigo-300/30'} rounded-full blur-3xl`}></div>
          </div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="lg:w-1/2 mb-12 lg:mb-0"
            >
              <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm mb-6">
                <span className="h-2 w-2 bg-white rounded-full mr-2 animate-pulse"></span>
                Next Generation OCR Platform
              </div>
              
              <motion.h1 
                className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                Transform Text Extraction with <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-600">AI-Powered OCR</span>
              </motion.h1>
              
              <p className={`text-xl ${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-10 max-w-xl`}>
                NexScan delivers unparalleled accuracy in optical character recognition. Extract text from any document, image, or scan with industry-leading precision.
              </p>
              
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-8 py-4 rounded-xl font-bold ${darkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700'} text-white transition-colors`}
                >
                  Start Free Trial
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-8 py-4 rounded-xl font-bold ${darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-100'} border ${darkMode ? 'border-gray-700' : 'border-gray-200'} text-blue-500 transition-colors`}
                >
                  Schedule a Demo
                </motion.button>
              </div>
            </motion.div>
            
            <motion.div 
              className="lg:w-1/2 flex justify-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.3 }}
            >
              <div className="relative">
                <div className={`absolute -inset-4 rounded-2xl ${darkMode ? 'bg-gradient-to-r from-blue-900/30 to-indigo-900/30' : 'bg-gradient-to-r from-blue-200/50 to-indigo-200/50'} blur-xl`}></div>
                
                <div className={`relative rounded-2xl overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      </div>
                      <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>OCR Preview</div>
                    </div>
                    
                    <div className={`rounded-lg overflow-hidden ${darkMode ? 'bg-gray-900' : 'bg-gray-100'} p-4 mb-6`}>
                      <div className="flex">
                        <div className={`w-1/2 p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                          <div className="text-center mb-3 font-medium">Input Document</div>
                          <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded h-32 mb-3 relative overflow-hidden`}>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="text-center">
                                <div className={`${darkMode ? 'bg-gray-600' : 'bg-gray-300'} w-16 h-4 mb-2 mx-auto rounded`}></div>
                                <div className={`${darkMode ? 'bg-gray-600' : 'bg-gray-300'} w-24 h-4 mb-2 mx-auto rounded`}></div>
                                <div className={`${darkMode ? 'bg-gray-600' : 'bg-gray-300'} w-20 h-4 mb-2 mx-auto rounded`}></div>
                                <div className={`${darkMode ? 'bg-gray-600' : 'bg-gray-300'} w-28 h-4 mx-auto rounded`}></div>
                              </div>
                            </div>
                          </div>
                          <div className="text-xs text-center">Scan, Photo or PDF</div>
                        </div>
                        
                        <div className="w-1/2 flex items-center justify-center">
                          <motion.div 
                            animate={{ rotate: 360 }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                            className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center"
                          >
                            <FaSync className="text-white" />
                          </motion.div>
                        </div>
                        
                        <div className="w-1/2 p-4 rounded-lg">
                          <div className="text-center mb-3 font-medium">Extracted Text</div>
                          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded p-4 border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                            <div className="mb-2">
                              <div className={`${darkMode ? 'bg-blue-900/30' : 'bg-blue-100'} p-2 rounded`}>
                                <div className="font-medium">Invoice #: INV-2023-0456</div>
                              </div>
                            </div>
                            <div className="mb-2">
                              <div className={`${darkMode ? 'bg-indigo-900/30' : 'bg-indigo-100'} p-2 rounded`}>
                                <div>Date: September 28, 2023</div>
                              </div>
                            </div>
                            <div>
                              <div className={`${darkMode ? 'bg-green-900/20' : 'bg-green-100'} p-2 rounded`}>
                                <div>Total: $1,245.75</div>
                              </div>
                            </div>
                          </div>
                          <div className="text-xs text-center">Structured Data Output</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex justify-center">
                      <div className={`px-4 py-2 rounded-full ${darkMode ? 'bg-green-900/20 text-green-400' : 'bg-green-100 text-green-800'} text-sm flex items-center`}>
                        <FaCheck className="mr-2" /> 99.7% Accuracy
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 relative">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-1/2 h-full">
            <div className={`absolute top-1/4 -right-1/4 w-96 h-96 ${darkMode ? 'bg-blue-900/10' : 'bg-blue-200/20'} rounded-full blur-3xl`}></div>
          </div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div 
            className="text-center max-w-3xl mx-auto mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm mb-6">
              Cutting-Edge Technology
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Powerful Features for Text Extraction</h2>
            <p className={`text-xl ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              NexScan combines AI and OCR to deliver unprecedented accuracy and speed
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className={`rounded-2xl p-8 ${darkMode ? 'bg-gray-800 hover:bg-gray-800/80' : 'bg-white hover:bg-white/80'} shadow-xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} transition-all duration-300 hover:-translate-y-2`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="w-16 h-16 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                <p className={`mb-6 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{feature.description}</p>
                <ul className="space-y-3">
                  {feature.bullets.map((bullet, bulletIndex) => (
                    <li key={bulletIndex} className="flex items-center">
                      <FaCheck className="text-green-500 mr-3 flex-shrink-0" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className={`py-20 ${darkMode ? 'bg-gray-800' : 'bg-gray-100'} relative overflow-hidden`}>
        <div className="absolute inset-0 overflow-hidden">
          <div className={`absolute top-0 left-0 w-full h-full ${darkMode ? 'bg-gradient-to-br from-gray-900/30 to-indigo-900/20' : 'bg-gradient-to-br from-blue-50/50 to-indigo-50/50'}`}></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div 
            className="text-center max-w-3xl mx-auto mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm mb-6">
              Simple Integration
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">How NexScan Works</h2>
            <p className={`text-xl ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Transform your documents into actionable data in just a few steps
            </p>
          </motion.div>
          
          <div className="relative">
            <div className="hidden lg:block absolute top-1/4 left-1/4 right-1/4 h-1 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  className="text-center"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.2 }}
                >
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-8 z-10 relative">
                      <span className="text-2xl font-bold text-white">{index + 1}</span>
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{step.title}</h3>
                  <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{step.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900 to-indigo-900 overflow-hidden">
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10"></div>
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-black/30"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <motion.h2 
              className="text-3xl md:text-4xl font-bold mb-6 text-white"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              Ready to Transform Your Document Processing?
            </motion.h2>
            
            <motion.p 
              className="text-xl text-blue-200 mb-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              Join our early access program and get 3 months free
            </motion.p>
            
            <motion.div
              className="flex flex-col sm:flex-row justify-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white text-blue-900 hover:bg-blue-100 font-bold py-4 px-8 rounded-lg text-lg transition-colors"
              >
                Start Free Trial
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-transparent border-2 border-white text-white hover:bg-blue-800/50 font-bold py-4 px-8 rounded-lg text-lg transition-colors"
              >
                Request Demo
              </motion.button>
            </motion.div>
            
            <motion.p 
              className="mt-8 text-blue-300"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              No credit card required • 14-day free trial • Cancel anytime
            </motion.p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`py-12 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} border-t ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center">
                  <FaSync className="text-white" />
                </div>
                <h2 className="ml-2 text-xl font-bold">NexScan</h2>
              </div>
              <p className={`mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                High-performance OCR platform transforming documents into actionable data.
              </p>
              <div className="flex space-x-4">
                {socialLinks.map((social, index) => (
                  <a 
                    key={index} 
                    href="#" 
                    className={`${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}
                    aria-label={social.name}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
            
            {footerLinks.map((column, index) => (
              <div key={index}>
                <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{column.title}</h3>
                <ul className="space-y-3">
                  {column.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <a 
                        href="#" 
                        className={`${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          <div className="mt-12 pt-8 border-t text-center">
            <p className={`${darkMode ? 'text-gray-500' : 'text-gray-600'}`}>
              © {new Date().getFullYear()} NexScan Technologies. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: <FaRocket className="text-white text-2xl" />,
    title: "Lightning Fast Processing",
    description: "Extract text from documents in milliseconds with our optimized OCR engine",
    bullets: [
      "Process thousands of documents per minute",
      "Real-time text extraction API",
      "Batch processing capabilities",
      "Scalable cloud infrastructure"
    ]
  },
  {
    icon: <FaBrain className="text-white text-2xl" />,
    title: "AI-Powered Accuracy",
    description: "Our neural networks achieve unprecedented text recognition accuracy",
    bullets: [
      "99.7% character recognition accuracy",
      "Handwriting recognition support",
      "Context-aware text extraction",
      "Multi-language support (50+ languages)"
    ]
  },
  {
    icon: <FaLock className="text-white text-2xl" />,
    title: "Enterprise Security",
    description: "Military-grade security for your sensitive documents",
    bullets: [
      "End-to-end encryption",
      "GDPR & SOC 2 compliant",
      "Private cloud deployment options",
      "Role-based access control"
    ]
  }
];

const steps = [
  {
    title: "Upload Documents",
    description: "Drag & drop files or use our API to send documents for processing"
  },
  {
    title: "AI Processing",
    description: "Our advanced OCR engine extracts text with industry-leading accuracy"
  },
  {
    title: "Get Results",
    description: "Receive structured data in JSON, CSV or integrate directly with your systems"
  }
];

const socialLinks = [
  { name: "Twitter", icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"/></svg> },
  { name: "GitHub", icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg> },
  { name: "LinkedIn", icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg> }
];

const footerLinks = [
  {
    title: "Product",
    links: ["Features", "Solutions", "Pricing", "Documentation", "Releases"]
  },
  {
    title: "Company",
    links: ["About", "Blog", "Careers", "Press", "Contact"]
  },
  {
    title: "Legal",
    links: ["Privacy Policy", "Terms of Service", "Cookie Policy", "GDPR", "Security"]
  }
];