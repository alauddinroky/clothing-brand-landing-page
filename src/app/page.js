"use client";

import React, { useState, useEffect, useRef } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, onSnapshot, doc, updateDoc, query } from 'firebase/firestore';
import { db, auth, appId } from '@/lib/firebase';
import CustomerOrderForm from '@/components/CustomerOrderForm';
import AdminDashboard from '@/components/AdminDashboard';

// Utility function to format Firestore timestamp
const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'N/A';
  const date = timestamp.toDate();
  return date.toLocaleString();
};

// Modal Component
const Modal = ({ message, onClose, onConfirm, showConfirmButton = false }) => {
  return (
    <div className="fixed inset-0 bg-primary-black bg-opacity-80 flex items-center justify-center z-50 p-4 font-inter animate-fade-in-down">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center border-2 border-light-purple transform transition-all duration-300 scale-95 hover:scale-100">
        <p className="text-xl font-bold text-dark-gray mb-6">{message}</p>
        <div className="flex justify-center gap-4">
          {showConfirmButton && (
            <button
              onClick={onConfirm}
              className="px-6 py-3 bg-accent-red text-white rounded-full hover:bg-accent-red-darker focus:outline-none focus:ring-4 focus:ring-accent-red focus:ring-opacity-50 transition-all duration-300 transform hover:-translate-y-1"
            >
              Confirm
            </button>
          )}
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 text-dark-gray rounded-full hover:bg-gray-300 focus:outline-none focus:ring-4 focus:ring-gray-400 focus:ring-opacity-50 transition-all duration-300 transform hover:-translate-y-1"
          >
            {showConfirmButton ? 'Cancel' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Countdown Timer Component
const CountdownTimer = ({ endDate }) => {
  const calculateTimeLeft = () => {
    const difference = +new Date(endDate) - +new Date();
    let timeLeft = {};
    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }
    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    if (Object.keys(timeLeft).length === 0) clearTimeout(timer);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  return (
    <div className="flex justify-center gap-4 text-4xl md:text-5xl font-extrabold font-poppins tracking-tight">
      {Object.keys(timeLeft).length ? (
        ['days', 'hours', 'minutes', 'seconds'].map((interval) => (
          timeLeft[interval] !== undefined && (
            <div key={interval} className="bg-white text-accent-red rounded-xl px-6 py-3 shadow-lg transform hover:scale-105 transition-all duration-300">
              <span>{timeLeft[interval] < 10 ? `0${timeLeft[interval]}` : timeLeft[interval]}</span>
              <span className="text-sm block capitalize">{interval}</span>
            </div>
          )
        ))
      ) : (
        <span className="text-2xl text-white bg-accent-red rounded-xl px-6 py-3">Offer Ended!</span>
      )}
    </div>
  );
};

// FAQ Item Component
const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-off-white transition-all duration-300 hover:shadow-xl">
      <button
        className="flex justify-between items-center w-full text-xl font-semibold text-dark-gray focus:outline-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{question}</span>
        <svg
          className={`w-6 h-6 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </button>
      {isOpen && (
        <p className="mt-4 text-gray-600 animate-fade-in-down leading-relaxed">{answer}</p>
      )}
    </div>
  );
};

export default function Home() {
  const [currentPage, setCurrentPage] = useState('customer');
  const [userId, setUserId] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adminPassword, setAdminPassword] = useState('');
  const [modal, setModal] = useState(null);
  const orderFormRef = useRef(null);

  const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD
  const countdownEndDate = new Date();
  countdownEndDate.setDate(countdownEndDate.getDate() + 3);

  useEffect(() => {
    document.body.classList.add('js-ready');
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUserId(user ? user.uid : crypto.randomUUID());
      setIsAuthReady(true);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAdminLogin = () => {
    if (adminPassword === ADMIN_PASSWORD) {
      setCurrentPage('admin-dashboard');
      setModal({ message: 'Admin login successful!', onClose: () => setModal(null) });
    } else {
      setModal({ message: 'Incorrect admin password.', onClose: () => setModal(null) });
    }
  };

  const scrollToOrderForm = () => {
    orderFormRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading || !isAuthReady) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-off-white font-inter">
        <div className="text-3xl font-bold text-dark-gray animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-off-white text-dark-gray font-inter antialiased">
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Poppins:wght@600;700;800&display=swap" rel="stylesheet" />
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css" crossOrigin="anonymous" referrerPolicy="no-referrer" />

      {modal && <Modal {...modal} />}

      <div className="w-full bg-gradient-to-r from-accent-red to-light-purple text-white text-center py-3 text-sm font-semibold sticky top-0 z-20 shadow-lg">
        <p className="animate-pulse">🚚 Free Shipping on Orders Over $50!</p>
      </div>

      <header className="bg-white shadow-lg py-4 px-6 flex flex-col sm:flex-row justify-between items-center sticky top-12 z-10">
        <h1 className="text-4xl font-poppins font-extrabold text-primary-black mb-4 sm:mb-0 animate-fade-in-down">TrendVibe</h1>
        <nav className="flex gap-4">
          <button
            onClick={() => setCurrentPage('customer')}
            className={`px-6 py-2 rounded-full font-semibold transition-all duration-300 ${
              currentPage === 'customer' ? 'bg-accent-red text-white shadow-xl' : 'bg-off-white text-dark-gray hover:bg-gray-200'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setCurrentPage('admin-login')}
            className={`px-6 py-2 rounded-full font-semibold transition-all duration-300 ${
              currentPage === 'admin-login' || currentPage === 'admin-dashboard' ? 'bg-accent-red text-white shadow-xl' : 'bg-off-white text-dark-gray hover:bg-gray-200'
            }`}
          >
            Admin
          </button>
        </nav>
      </header>

      <main className="flex-grow">
        {currentPage === 'customer' && (
          <>
            <section
              className="relative h-screen bg-cover bg-center flex items-center justify-center text-white p-6"
              style={{ backgroundImage: "url('https://images.pexels.com/photos/322207/pexels-photo-322207.jpeg?_gl=1*dxudgr*_ga*NTUwMjU3MTY1LjE3NDQyMDAzOTE.*_ga_8JE65Q40S6*czE3NTQ0NzA2NDckbzI2JGcxJHQxNzU0NDcwNjcxJGozNiRsMCRoMA..')" }}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-primary-black/60 to-primary-black/80"></div>
              <div className="relative z-10 text-center max-w-5xl mx-auto">
                <h2 className="text-5xl md:text-7xl font-poppins font-extrabold leading-tight mb-6 animate-fade-in-up">New Arrivals Await</h2>
                <p className="text-xl md:text-2xl mb-8 animate-fade-in-up-delay-200">Discover bold, modern styles crafted for you.</p>
                <button
                  onClick={scrollToOrderForm}
                  className="bg-accent-red hover:bg-accent-red-darker text-white font-bold py-4 px-10 rounded-full text-xl uppercase tracking-wider shadow-2xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-accent-red focus:ring-opacity-50 animate-fade-in-up-delay-400"
                >
                  Shop Now
                </button>
                <p className="mt-6 text-lg font-semibold animate-fade-in-up-delay-600">
                  Join <span className="text-light-purple">10,000+</span> trendsetters!
                </p>
              </div>
            </section>

            <section className="py-20 bg-off-white">
              <div className="container mx-auto px-6">
                <h2 className="text-4xl font-poppins font-bold text-primary-black text-center mb-12 animate-fade-in-up">Top Picks</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {[
                    { name: 'Urban Tee', price: '$29.99', image: 'https://placehold.co/400x400/1A1A1A/FFFFFF?text=Urban+Tee', badge: 'Trending' },
                    { name: 'Essential Hoodie', price: '$59.99', image: 'https://placehold.co/400x400/1A1A1A/FFFFFF?text=Essential+Hoodie', badge: null },
                    { name: 'Signature Jeans', price: '$79.99', image: 'https://placehold.co/400x400/1A1A1A/FFFFFF?text=Signature+Jeans', badge: 'Limited' },
                    { name: 'Classic Overshirt', price: '$69.99', image: 'https://placehold.co/400x400/1A1A1A/FFFFFF?text=Overshirt', badge: null },
                  ].map((product, index) => (
                    <div key={index} className="group bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 border border-off-white">
                      <div className="relative overflow-hidden">
                        <img src={product.image} alt={product.name} className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110" />
                        {product.badge && (
                          <span className="absolute top-4 left-4 bg-accent-red text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">{product.badge}</span>
                        )}
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-poppins font-semibold text-primary-black mb-2">{product.name}</h3>
                        <p className="text-accent-red text-lg font-bold mb-4">{product.price}</p>
                        <button
                          onClick={scrollToOrderForm}
                          className="w-full bg-primary-black text-white font-bold py-3 rounded-full transition-all duration-300 hover:bg-accent-red-darker transform hover:-translate-y-1"
                        >
                          Order Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="py-20 bg-gradient-to-r from-light-purple to-accent-red text-white text-center">
              <div className="container mx-auto px-6">
                <h2 className="text-4xl font-poppins font-bold mb-4 animate-fade-in-up">Flash Sale!</h2>
                <p className="text-xl mb-8 animate-fade-in-up-delay-200">Grab 20% Off Your First Order – Hurry!</p>
                <CountdownTimer endDate={countdownEndDate} />
              </div>
            </section>

            <section className="py-20 bg-off-white">
              <div className="container mx-auto px-6">
                <h2 className="text-4xl font-poppins font-bold text-primary-black text-center mb-12 animate-fade-in-up">Customer Love</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {[
                    { review: "This hoodie is my new favorite! Super comfy and stylish.", author: "Alex P.", avatar: 'https://placehold.co/80x80/A29BFE/FFFFFF?text=AP' },
                    { review: "Fast shipping and amazing quality. Obsessed with my tee!", author: "Jamie L.", avatar: 'https://placehold.co/80x80/A29BFE/FFFFFF?text=JL' },
                    { review: "The jeans fit perfectly and look so cool!", author: "Chris M.", avatar: 'https://placehold.co/80x80/A29BFE/FFFFFF?text=CM' },
                    { review: "Top-notch customer service and great products!", author: "Sam D.", avatar: 'https://placehold.co/80x80/A29BFE/FFFFFF?text=SD' },
                  ].map((testimonial, index) => (
                    <div key={index} className="bg-white p-6 rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-2 border border-off-white">
                      <img src={testimonial.avatar} alt={testimonial.author} className="w-16 h-16 rounded-full mx-auto mb-4 ring-2 ring-light-purple" />
                      <p className="text-lg text-dark-gray italic mb-4">"{testimonial.review}"</p>
                      <p className="text-primary-black font-semibold text-right">— {testimonial.author}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="py-20 bg-white">
              <div className="container mx-auto px-6 text-center max-w-3xl">
                <h2 className="text-4xl font-poppins font-bold text-primary-black mb-8 animate-fade-in-up">About TrendVibe</h2>
                <p className="text-lg text-dark-gray leading-relaxed">
                  At **TrendVibe**, we craft bold, minimalist fashion for the modern trendsetter. Our mission is to deliver high-quality, sustainable apparel that blends comfort with cutting-edge style. Join us in redefining fashion.
                </p>
                <div className="mt-8 flex justify-center items-center text-lg font-semibold text-primary-black">
                  <i className="fas fa-check-circle text-accent-red mr-2 text-2xl"></i>
                  <span>100% Satisfaction Guarantee</span>
                </div>
              </div>
            </section>

            <section className="py-20 bg-off-white">
              <div className="container mx-auto px-6">
                <h2 className="text-4xl font-poppins font-bold text-primary-black text-center mb-12 animate-fade-in-up">FAQs</h2>
                <div className="max-w-3xl mx-auto space-y-6">
                  {[
                    { question: "What materials are used?", answer: "We use premium organic cotton, recycled polyester, and ethically sourced fabrics for durability and comfort." },
                    { question: "How long is shipping?", answer: "Standard shipping takes 3-7 business days in the US, 7-14 internationally. Expedited options available." },
                    { question: "What’s the return policy?", answer: "30-day hassle-free returns on unworn items. Check our 'Returns' page for details." },
                    { question: "Do you ship internationally?", answer: "Yes, we ship worldwide! Costs and times are calculated at checkout." },
                    { question: "How do I choose my size?", answer: "Our size guides are on each product page. Contact support for help!" },
                  ].map((faq, index) => (
                    <FAQItem key={index} question={faq.question} answer={faq.answer} />
                  ))}
                </div>
              </div>
            </section>

            <section className="py-20 bg-white">
              <div className="container mx-auto px-6 text-center">
                <h2 className="text-4xl font-poppins font-bold text-primary-black mb-12 animate-fade-in-up">#TrendVibeVibes</h2>
                <p className="text-lg text-dark-gray mb-8">Show off your style! Tag us on Instagram to get featured.</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    'https://placehold.co/300x300/A29BFE/FFFFFF?text=Style+1',
                    'https://placehold.co/300x300/FF6B6B/FFFFFF?text=Style+2',
                    'https://placehold.co/300x300/1A1A1A/FFFFFF?text=Style+3',
                    'https://placehold.co/300x300/F5F5F5/1A1A1A?text=Style+4',
                  ].map((img, index) => (
                    <div key={index} className="rounded-xl overflow-hidden shadow-md transform transition-all duration-300 hover:scale-105">
                      <img src={img} alt={`Style ${index + 1}`} className="w-full h-auto object-cover" />
                    </div>
                  ))}
                </div>
                <a
                  href="#"
                  className="mt-10 inline-block bg-primary-black text-white font-bold py-3 px-8 rounded-full transition-all duration-300 hover:bg-accent-red-darker transform hover:-translate-y-1 shadow-lg"
                >
                  Follow on Instagram
                </a>
              </div>
            </section>

            <section className="py-20 bg-primary-black text-white">
              <div className="container mx-auto px-6 text-center max-w-2xl">
                <h2 className="text-4xl font-poppins font-bold mb-8 animate-fade-in-up">Contact Us</h2>
                <p className="text-lg mb-4">Questions? We’re here for you!</p>
                <p className="text-xl font-semibold text-light-purple mb-2">Email: support@trendvibe.com</p>
                <p className="text-xl font-semibold text-light-purple">Phone: +1 (555) 123-4567</p>
                <p className="text-gray-400 mt-6">Available Monday - Friday, 9 AM - 5 PM EST</p>
              </div>
            </section>

            <section ref={orderFormRef} className="py-20 bg-off-white">
              <div className="container mx-auto px-6 flex justify-center">
                {db && auth && userId && <CustomerOrderForm />}
              </div>
            </section>
          </>
        )}

        {currentPage === 'admin-login' && (
          <div className="flex items-center justify-center min-h-[calc(100vh-160px)] p-6 bg-gradient-to-b from-off-white to-gray-100">
            <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-500 hover:scale-105 border border-light-purple">
              <h2 className="text-3xl font-poppins font-bold text-primary-black text-center mb-8">Admin Login</h2>
              <div className="mb-6">
                <label htmlFor="admin-password" className="block text-dark-gray text-sm font-semibold mb-2">
                  Password
                </label>
                <input
                  type="password"
                  id="admin-password"
                  className="w-full py-3 px-4 border border-gray-300 rounded-full focus:outline-none focus:ring-4 focus:ring-accent-red focus:ring-opacity-50 transition-all duration-200"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                />
              </div>
              <button
                onClick={handleAdminLogin}
                className="w-full bg-accent-red text-white font-bold py-3 rounded-full transition-all duration-300 hover:bg-accent-red-darker transform hover:-translate-y-1 shadow-lg focus:outline-none focus:ring-4 focus:ring-accent-red focus:ring-opacity-50"
              >
                Login
              </button>
            </div>
          </div>
        )}

        {currentPage === 'admin-dashboard' && db && auth && userId && (
          <div className="p-6">
            <AdminDashboard />
          </div>
        )}
      </main>

      <footer className="bg-primary-black text-white py-10 px-6 text-center">
        <div className="container mx-auto">
          <p className="mb-4">&copy; {new Date().getFullYear()} TrendVibe. All rights reserved.</p>
          <div className="flex justify-center gap-6 mb-6 text-2xl">
            <a href="#" className="hover:text-light-purple transition-all duration-200" aria-label="Instagram">
              <i className="fab fa-instagram"></i>
            </a>
            <a href="#" className="hover:text-light-purple transition-all duration-200" aria-label="Facebook">
              <i className="fab fa-facebook-f"></i>
            </a>
            <a href="#" className="hover:text-light-purple transition-all duration-200" aria-label="Twitter">
              <i className="fab fa-twitter"></i>
            </a>
          </div>
          <div className="flex justify-center gap-6 text-sm mb-4">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
            <a href="#" className="hover:underline">Shipping & Returns</a>
          </div>
          <p className="text-gray-500">User ID: <span className="font-mono text-xs bg-gray-700 px-2 py-1 rounded-md">{userId}</span></p>
        </div>
      </footer>
    </div>
  );
}