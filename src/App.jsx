import React, { useState, useEffect, useContext, createContext } from 'react';
import { Play, MapPin, Star, User, Menu, X, Globe, Camera, Heart } from 'lucide-react';

// Mock Firebase functions (replace with actual Firebase SDK)
const mockFirebase = {
  auth: {
    signInWithEmailAndPassword: (email, password) => 
      Promise.resolve({ user: { uid: '123', email } }),
    createUserWithEmailAndPassword: (email, password) => 
      Promise.resolve({ user: { uid: '123', email } }),
    signOut: () => Promise.resolve(),
    onAuthStateChanged: (callback) => {
      // Mock user state
      setTimeout(() => callback(null), 100);
    }
  },
  firestore: {
    collection: (name) => ({
      getDocs: () => Promise.resolve({
        docs: mockDestinations.map(dest => ({
          id: dest.id,
          data: () => dest
        }))
      }),
      add: (data) => Promise.resolve({ id: Date.now().toString() })
    })
  }
};

// Mock destinations data
const mockDestinations = [
  {
    id: '1',
    name: 'Tokyo, Japan',
    description: 'Experience the bustling metropolis where tradition meets innovation',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&h=600&fit=crop',
    video: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
    category: 'Urban',
    rating: 4.9
  },
  {
    id: '2',
    name: 'Santorini, Greece',
    description: 'White-washed buildings against the deep blue Aegean Sea',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&h=600&fit=crop',
    video: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
    category: 'Beach',
    rating: 4.8
  },
  {
    id: '3',
    name: 'Machu Picchu, Peru',
    description: 'Ancient Incan citadel high in the Andes Mountains',
    image: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800&h=600&fit=crop',
    video: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
    category: 'Historical',
    rating: 4.9
  },
  {
    id: '4',
    name: 'Aurora Borealis, Iceland',
    description: 'Witness the magical dance of lights in the Arctic sky',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&h=600&fit=crop',
    video: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
    category: 'Nature',
    rating: 4.7
  }
];

// Context for global state
const AppContext = createContext();

const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('home');

  useEffect(() => {
    // Mock auth state listener
    mockFirebase.auth.onAuthStateChanged((user) => {
      setUser(user);
      setLoading(false);
    });

    // Load destinations
    loadDestinations();
  }, []);

  const loadDestinations = async () => {
    try {
      const snapshot = await mockFirebase.firestore.collection('destinations').getDocs();
      const destinationsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDestinations(destinationsData);
    } catch (error) {
      console.error('Error loading destinations:', error);
      // Fallback to mock data
      setDestinations(mockDestinations);
    }
  };

const signIn = (email, password) => {
  return mockFirebase.auth.signInWithEmailAndPassword(email, password)
    .then(result => {
      setUser(result.user);
      return result.user;
    });
};

const signUp = (email, password) => {
  return mockFirebase.auth.createUserWithEmailAndPassword(email, password)
    .then(result => {
      setUser(result.user);
      return result.user;
    });
};

const signOut = () => {
  return mockFirebase.auth.signOut()
    .then(() => setUser(null));
};


  const toggleFavorite = (destinationId) => {
    setFavorites(prev => 
      prev.includes(destinationId) 
        ? prev.filter(id => id !== destinationId)
        : [...prev, destinationId]
    );
  };

  const navigateTo = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppContext.Provider value={{
      user,
      destinations,
      favorites,
      loading,
      currentPage,
      signIn,
      signUp,
      signOut,
      toggleFavorite,
      navigateTo
    }}>
      {children}
    </AppContext.Provider>
  );
};

const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

// Navbar Component
const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, signOut, currentPage, navigateTo } = useApp();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', page: 'home' },
    { name: 'Interactive Tours', page: 'tours' },
    { name: 'Map Navigation', page: 'map' },
    { name: 'Recommendations', page: 'recommendations' },
    { name: 'About', page: 'about' }
  ];

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-gray-900/80 backdrop-blur-md border-b border-gray-700/50' 
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="flex items-center space-x-2 cursor-pointer group"
            onClick={() => navigateTo('home')}
          >
            <Globe className="w-8 h-8 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
            <span className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              GLOBEVISTA
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => navigateTo(link.page)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                    currentPage === link.page
                      ? 'text-cyan-400 bg-gray-800/50'
                      : 'text-gray-300 hover:text-white hover:bg-gray-700/30'
                  }`}
                >
                  {link.name}
                </button>
              ))}
            </div>
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-gray-300">{user.email}</span>
                <button
                  onClick={signOut}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigateTo('auth')}
                className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white px-4 py-2 rounded-md transition-all duration-300"
              >
                Sign In
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-400 hover:text-white focus:outline-none focus:text-white"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-900/95 backdrop-blur-md">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => {
                  navigateTo(link.page);
                  setIsMobileMenuOpen(false);
                }}
                className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${
                  currentPage === link.page
                    ? 'text-cyan-400 bg-gray-800/50'
                    : 'text-gray-300 hover:text-white hover:bg-gray-700/30'
                }`}
              >
                {link.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

// Hero Component
import GlobeVideo from './assets/GLOBEVIsTA.mp4'; // Import video

const Hero = () => {
  const [showText, setShowText] = useState(false);
  const { navigateTo } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => setShowText(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const scrollToTours = () => navigateTo('tours');

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Video Background */}
      <video
        className="absolute inset-0 w-full h-full object-cover"
        src={GlobeVideo}
        autoPlay
        loop
        muted
      />

      {/* Overlay to darken the video */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* Content */}
      <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8">
        <div className={`transition-all duration-1000 ${showText ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <p className="text-gray-300 text-lg sm:text-xl mb-4 animate-pulse">
            Welcome to
          </p>
          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-bold mb-8">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent animate-pulse">
              GlobeVista
            </span>
          </h1>
          <p className="text-xl sm:text-2xl lg:text-3xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed animate-bounce">
            Explore. Experience. Embrace.
          </p>
          <button
            onClick={scrollToTours}
            className="group relative px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full text-white font-semibold text-lg transition-all duration-300 hover:from-cyan-600 hover:to-purple-700 hover:scale-105 animate-pulse"
          >
            <span className="relative z-10 flex items-center space-x-2">
              <span>GET STARTED</span>
              <Play className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 blur opacity-30 group-hover:opacity-50 transition-opacity"></div>
          </button>
        </div>
      </div>
    </div>
  );
};

// Interactive Tours Component
const InteractiveTours = () => {
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [showContent, setShowContent] = useState(false);
  const { destinations, favorites, toggleFavorite } = useApp();

  useEffect(() => {
    setShowContent(true);
    if (destinations.length > 0) {
      setSelectedDestination(destinations[0]);
    }
  }, [destinations]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-screen lg:h-[80vh]">
          {/* Left Panel */}
          <div className={`flex flex-col justify-center transition-all duration-1000 ${showContent ? 'opacity-100 transform translate-x-0' : 'opacity-0 transform -translate-x-10'}`}>
            <div className="space-y-6">
              <h2 className="text-5xl lg:text-7xl font-bold text-white mb-4">
                <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent animate-pulse">
                  Glide & Explore
                </span>
              </h2>
              
              <div className="w-24 h-1 bg-gradient-to-r from-cyan-400 to-purple-500 animate-pulse"></div>
              
              <p className="text-xl text-gray-300 max-w-lg animate-bounce">
                Discover destinations in a tap.
              </p>

              {/* Destination List */}
              <div className="space-y-4 max-w-md">
                {destinations.map((destination, index) => (
                  <div
                    key={destination.id}
                    className={`p-4 rounded-lg cursor-pointer transition-all duration-300 ${
                      selectedDestination?.id === destination.id
                        ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-l-4 border-cyan-400'
                        : 'bg-gray-800/30 hover:bg-gray-700/50'
                    } animate-bounce`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                    onMouseEnter={() => setSelectedDestination(destination)}
                    onClick={() => setSelectedDestination(destination)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-white font-semibold">{destination.name}</h3>
                        <p className="text-gray-400 text-sm">{destination.category}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400" />
                          <span className="text-gray-300 text-sm">{destination.rating}</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(destination.id);
                          }}
                          className={`p-1 rounded transition-colors ${
                            favorites.includes(destination.id)
                              ? 'text-red-400 hover:text-red-300'
                              : 'text-gray-400 hover:text-red-400'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${favorites.includes(destination.id) ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel - Media Display */}
          <div className={`relative overflow-hidden rounded-2xl transition-all duration-1000 ${showContent ? 'opacity-100 transform translate-x-0' : 'opacity-0 transform translate-x-10'}`}>
            {selectedDestination && (
              <div className="relative h-full group">
                <img
                  src={selectedDestination.image}
                  alt={selectedDestination.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                
                {/* Overlay Content */}
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-3xl font-bold mb-2">{selectedDestination.name}</h3>
                  <p className="text-gray-200 mb-4">{selectedDestination.description}</p>
                  
                  <div className="flex items-center space-x-4">
                    <button className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white px-6 py-3 rounded-full transition-all duration-300 hover:scale-105 flex items-center space-x-2">
                      <Camera className="w-5 h-5" />
                      <span>Start Tour</span>
                    </button>
                    
                    <button className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-6 py-3 rounded-full transition-all duration-300 flex items-center space-x-2">
                      <MapPin className="w-5 h-5" />
                      <span>View on Map</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>


    </div>
  );
};

// Recommendations Component
const Recommendations = () => {
  const { destinations } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % destinations.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + destinations.length) % destinations.length);
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [destinations.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-white mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              Recommended Destinations
            </span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Curated experiences tailored to inspire your wanderlust
          </p>
        </div>

        {/* Carousel */}
        <div className="relative">
          <div className="overflow-hidden rounded-2xl">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {destinations.map((destination) => (
                <div key={destination.id} className="w-full flex-shrink-0">
                  <div className="relative h-96 md:h-[500px]">
                    <img
                      src={destination.image}
                      alt={destination.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
                    <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                      <h3 className="text-4xl font-bold mb-4">{destination.name}</h3>
                      <p className="text-lg text-gray-200 mb-6 max-w-2xl">{destination.description}</p>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <Star className="w-5 h-5 text-yellow-400 fill-current" />
                          <span className="text-lg font-semibold">{destination.rating}</span>
                        </div>
                        <span className="px-3 py-1 bg-cyan-500/20 backdrop-blur-sm rounded-full text-cyan-300 text-sm">
                          {destination.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/30 backdrop-blur-sm hover:bg-black/50 text-white p-3 rounded-full transition-all duration-300"
          >
            ←
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/30 backdrop-blur-sm hover:bg-black/50 text-white p-3 rounded-full transition-all duration-300"
          >
            →
          </button>

          {/* Indicators */}
          <div className="flex justify-center space-x-2 mt-8">
            {destinations.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? 'bg-cyan-400 scale-125'
                    : 'bg-gray-600 hover:bg-gray-500'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Map Navigation Placeholder
const MapNavigation = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black pt-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="text-center">
        <MapPin className="w-24 h-24 text-cyan-400 mx-auto mb-8" />
        <h2 className="text-4xl font-bold text-white mb-4">Interactive Map Navigation</h2>
        <p className="text-xl text-gray-300 mb-8">Explore the world through our interactive 3D map</p>
        <div className="bg-gray-800/30 backdrop-blur-sm rounded-lg p-8">
          <p className="text-gray-400">Map component coming soon...</p>
          <p className="text-gray-500 text-sm mt-2">Integration with Three.js globe and destination markers</p>
        </div>
      </div>
    </div>
  );
};

// About Component
const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-white mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              About GlobeVista
            </span>
          </h2>
          <p className="text-xl text-gray-300">
            Revolutionizing virtual travel experiences
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white">Our Mission</h3>
            <p className="text-gray-300 leading-relaxed">
              GlobeVista is dedicated to making the world's most incredible destinations accessible to everyone through immersive virtual reality experiences. We believe that travel should have no boundaries.
            </p>
            
            <h3 className="text-2xl font-bold text-white">Technology</h3>
            <p className="text-gray-300 leading-relaxed">
              Built with cutting-edge web technologies including React, Three.js, and Firebase, our platform delivers smooth, responsive, and visually stunning virtual tours that feel almost real.
            </p>
          </div>

          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white">Our Vision</h3>
            <p className="text-gray-300 leading-relaxed">
              To create a world where geographical boundaries don't limit exploration. Through virtual reality and immersive experiences, we're making distant cultures, breathtaking landscapes, and hidden gems accessible to curious minds everywhere.
            </p>

            <h3 className="text-2xl font-bold text-white">Features</h3>
            <ul className="text-gray-300 space-y-2">
              <li>• 360° immersive virtual tours</li>
              <li>• Interactive destination exploration</li>
              <li>• Personalized recommendations</li>
              <li>• Social sharing and favorites</li>
              <li>• Real-time destination information</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

// Auth Component
const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signIn, signUp, navigateTo } = useApp();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isSignUp) {
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
      navigateTo('home');
    } catch (error) {
      setError('Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black pt-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Globe className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-white">
            {isSignUp ? 'Create Account' : 'Sign In'}
          </h2>
          <p className="text-gray-300 mt-2">
            {isSignUp ? 'Join GlobeVista today' : 'Welcome back to GlobeVista'}
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                Email address
              </label>
              <input
                  id="email"
                  name="email"
                  type="email"  // ✅ Correct type
                  autoComplete="email"
                  required
                  value={email}  // ✅ Bind to email state
                  onChange={(e) => setEmail(e.target.value)} // ✅ Update email state
                  className="mt-1 block w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  placeholder="Enter your email"
                />              

            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                Password
              </label>
              <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  placeholder="Enter your password"
                />

            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : (isSignUp ? 'Sign Up' : 'Sign In')}
            </button>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </div>
        </form>

        <div className="text-center">
          <button
            onClick={() => navigateTo('home')}
            className="text-gray-400 hover:text-gray-300 transition-colors"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

// Page Router Component
const PageRouter = () => {
  const { currentPage } = useApp();

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Hero />;
      case 'tours':
        return <InteractiveTours />;
      case 'map':
        return <MapNavigation />;
      case 'recommendations':
        return <Recommendations />;
      case 'about':
        return <About />;
      case 'auth':
        return <Auth />;
      default:
        return <Hero />;
    }
  };

  return renderPage();
};

// Main App Component
const App = () => {
  return (
    <AppProvider>
      <div className="bg-gray-900 min-h-screen text-white">
        <Navbar />
        <PageRouter />
      </div>
    </AppProvider>
  );
};

export default App;