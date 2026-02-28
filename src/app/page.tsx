'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';

// Plus Jakarta Sans font import
const jakartaFont = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&display=swap');
  
  * {
    font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  }
`;

// Inject font styles
if (typeof document !== 'undefined') {
  const fontElement = document.createElement('style');
  fontElement.textContent = jakartaFont;
  document.head.appendChild(fontElement);
}

// Custom CSS animations
const customStyles = `
  @keyframes float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    33% { transform: translateY(-20px) rotate(2deg); }
    66% { transform: translateY(10px) rotate(-1deg); }
  }
  
  @keyframes float-delayed {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    33% { transform: translateY(15px) rotate(-2deg); }
    66% { transform: translateY(-10px) rotate(1deg); }
  }
  
  @keyframes float-slow {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-15px) rotate(1deg); }
  }
  
  .animate-float {
    animation: float 6s ease-in-out infinite;
  }
  
  .animate-float-delayed {
    animation: float-delayed 8s ease-in-out infinite;
    animation-delay: 2s;
  }
  
  .animate-float-slow {
    animation: float-slow 10s ease-in-out infinite;
    animation-delay: 4s;
  }
  
  @keyframes slideIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  .animate-slideIn {
    animation: slideIn 0.5s ease-out;
  }
  
  @keyframes scoreBoost {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.2); }
  }
  
  .animate-scoreBoost {
    animation: scoreBoost 0.6s ease-in-out;
  }
  
  @keyframes levelUpText {
    0% { 
      opacity: 0; 
      transform: translateY(10px) scale(0.8); 
      text-shadow: 0 0 0px #3b82f6;
    }
    20% { 
      opacity: 1; 
      transform: translateY(-5px) scale(1.1); 
      text-shadow: 0 0 12px #3b82f6, 0 0 24px #3b82f6;
    }
    80% { 
      opacity: 1; 
      transform: translateY(-8px) scale(1.05); 
      text-shadow: 0 0 16px #3b82f6, 0 0 32px #3b82f6;
    }
    100% { 
      opacity: 0; 
      transform: translateY(-20px) scale(0.9); 
      text-shadow: 0 0 8px #3b82f6;
    }
  }
  
  @keyframes starBurst {
    0% { 
      opacity: 0; 
      transform: translateY(0px) scale(0.5) rotate(0deg); 
    }
    30% { 
      opacity: 1; 
      transform: translateY(-15px) scale(1.2) rotate(180deg); 
    }
    60% { 
      opacity: 1; 
      transform: translateY(-25px) scale(1.1) rotate(270deg); 
    }
    100% { 
      opacity: 0; 
      transform: translateY(-40px) scale(0.8) rotate(360deg); 
    }
  }
  
  @keyframes backgroundPulse {
    0%, 100% { 
      opacity: 1; 
      transform: scale(1); 
    }
    50% { 
      opacity: 0.8; 
      transform: scale(1.05); 
    }
  }
  
  @keyframes particleFloat {
    0%, 100% { 
      opacity: 0.3; 
      transform: translateY(0px) translateX(0px) scale(1); 
    }
    25% { 
      opacity: 0.8; 
      transform: translateY(-20px) translateX(10px) scale(1.2); 
    }
    50% { 
      opacity: 0.5; 
      transform: translateY(-10px) translateX(-5px) scale(0.9); 
    }
    75% { 
      opacity: 0.9; 
      transform: translateY(-30px) translateX(15px) scale(1.1); 
    }
  }
  
  @keyframes orbDrift {
    0%, 100% { 
      transform: translate(0px, 0px) rotate(0deg); 
    }
    25% { 
      transform: translate(20px, -15px) rotate(90deg); 
    }
    50% { 
      transform: translate(-10px, -25px) rotate(180deg); 
    }
    75% { 
      transform: translate(-15px, 10px) rotate(270deg); 
    }
  }
  
  .animate-backgroundPulse {
    animation: backgroundPulse 8s ease-in-out infinite;
  }
  
  .animate-particleFloat {
    animation: particleFloat 6s ease-in-out infinite;
  }
  
  .animate-orbDrift {
    animation: orbDrift 20s ease-in-out infinite;
  }
`;

// Add styles to document head
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = customStyles;
  document.head.appendChild(styleElement);
}

interface GameState {
  sequence: number[];
  userSequence: number[];
  isPlaying: boolean;
  isShowingSequence: boolean;
  currentStep: number;
  level: number;
  score: number;
  gameOver: boolean;
  isWaiting: boolean;
  gameMode: 'progressive' | 'random';
  screen: 'start' | 'game' | 'gameOver';
}

interface Theme {
  background: string;
  backgroundGradient: string;
  surface: string;
  surfaceGradient: string;
  shadowDark: string;
  shadowLight: string;
  text: string;
  textSecondary: string;
  insetShadow: string;
  orb1: string;
  orb2: string;
  orb3: string;
}

const COLORS = [
  { bg: '#FF4757', shadow: '#FF3742', glow: '#FF6B7A', dark: '#E84057', light: '#FF8A9B' }, // Vibrant Coral Red
  { bg: '#2ED573', shadow: '#20BF6B', glow: '#4FE085', dark: '#0FBB6C', light: '#7BED99' }, // Fresh Green
  { bg: '#3742FA', shadow: '#2F3A93', glow: '#5A67D8', dark: '#2C5AA0', light: '#7C8AE8' }, // Electric Blue
  { bg: '#1DD1A1', shadow: '#10AC84', glow: '#48E5C2', dark: '#0D9488', light: '#6EE7B7' }, // Emerald Teal
  { bg: '#FF9F43', shadow: '#FF8C00', glow: '#FFB366', dark: '#E67E22', light: '#FFC085' }, // Sunset Orange
  { bg: '#8C7AE6', shadow: '#6C5CE7', glow: '#A4B0F5', dark: '#5B69BC', light: '#BDC9F7' }, // Soft Purple
];

const THEMES: { light: Theme; dark: Theme } = {
  light: {
    background: 'bg-gradient-to-br from-gray-100 via-gray-50 to-gray-200',
    backgroundGradient: `
      radial-gradient(ellipse 800px 600px at 20% 30%, rgba(59,130,246,0.15), transparent 60%),
      radial-gradient(ellipse 700px 500px at 80% 70%, rgba(139,92,246,0.12), transparent 55%),
      radial-gradient(ellipse 600px 400px at 50% 50%, rgba(16,185,129,0.08), transparent 50%),
      radial-gradient(ellipse 400px 300px at 10% 80%, rgba(236,72,153,0.1), transparent 45%),
      radial-gradient(ellipse 500px 350px at 90% 20%, rgba(245,158,11,0.08), transparent 50%),
      linear-gradient(45deg, rgba(59,130,246,0.02), transparent 30%, rgba(139,92,246,0.02))
    `,
    surface: 'linear-gradient(145deg, #f1f5f9, #e2e8f0)',
    surfaceGradient: 'linear-gradient(145deg, #f8fafc, #e2e8f0)',
    shadowDark: '#cbd5e1',
    shadowLight: '#ffffff',
    text: '#1e293b',
    textSecondary: '#64748b',
    insetShadow: 'inset 4px 4px 8px #cbd5e1, inset -4px -4px 8px #ffffff',
    orb1: 'linear-gradient(145deg, #f1f5f9, #e2e8f0)',
    orb2: 'linear-gradient(145deg, #fef3c7, #fde68a)',
    orb3: 'linear-gradient(145deg, #ddd6fe, #c4b5fd)',
  },
  dark: {
    background: 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900',
    backgroundGradient: `
      radial-gradient(ellipse 800px 600px at 20% 30%, rgba(59,130,246,0.25), transparent 60%),
      radial-gradient(ellipse 700px 500px at 80% 70%, rgba(139,92,246,0.2), transparent 55%),
      radial-gradient(ellipse 600px 400px at 50% 50%, rgba(16,185,129,0.15), transparent 50%),
      radial-gradient(ellipse 400px 300px at 10% 80%, rgba(236,72,153,0.18), transparent 45%),
      radial-gradient(ellipse 500px 350px at 90% 20%, rgba(245,158,11,0.12), transparent 50%),
      linear-gradient(45deg, rgba(59,130,246,0.05), transparent 30%, rgba(139,92,246,0.05))
    `,
    surface: 'linear-gradient(145deg, #334155, #1e293b)',
    surfaceGradient: 'linear-gradient(145deg, #475569, #334155)',
    shadowDark: '#0f172a',
    shadowLight: '#475569',
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
    insetShadow: 'inset 4px 4px 8px #0f172a, inset -4px -4px 8px #475569',
    orb1: 'linear-gradient(145deg, #334155, #1e293b)',
    orb2: 'linear-gradient(145deg, #92400e, #78350f)',
    orb3: 'linear-gradient(145deg, #6d28d9, #581c87)',
  }
};

const PatternMemoryGame: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    sequence: [],
    userSequence: [],
    isPlaying: false,
    isShowingSequence: false,
    currentStep: 0,
    level: 1,
    score: 0,
    gameOver: false,
    isWaiting: false,
    gameMode: 'random',
    screen: 'start',
  });

  const [activeButton, setActiveButton] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showScoreAnimation, setShowScoreAnimation] = useState(false);
  const [levelUpAnimation, setLevelUpAnimation] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Get current theme
  const theme = THEMES[isDarkMode ? 'dark' : 'light'];

  // Sound frequencies for each button
  const buttonFrequencies = [262, 330, 392, 494, 587, 698]; // C4, E4, G4, B4, D5, F5

  // Initialize audio context, loading, and dark mode
  useEffect(() => {
    const initAudio = () => {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch (error) {
        console.log('Audio not supported');
      }
    };
    initAudio();
    
    // Load dark mode preference
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode !== null) {
      setIsDarkMode(JSON.parse(savedDarkMode));
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDarkMode(prefersDark);
    }
    
    // Simulate loading and then show content
    const timer = setTimeout(() => setIsLoaded(true), 500);
    return () => clearTimeout(timer);
  }, []);

  // Toggle dark mode
  const toggleDarkMode = useCallback(() => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    localStorage.setItem('darkMode', JSON.stringify(newDarkMode));
  }, [isDarkMode]);

  // Check for mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);



  // Play sound for button
  const playButtonSound = useCallback((buttonIndex: number) => {
    if (!audioContextRef.current) return;
    
    const context = audioContextRef.current;
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    
    oscillator.frequency.setValueAtTime(buttonFrequencies[buttonIndex], context.currentTime);
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0, context.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, context.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.3);
    
    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + 0.3);
  }, []);

  // Generate new sequence
  const generateSequence = useCallback((level: number, mode: 'progressive' | 'random' = 'random', previousSequence?: number[]) => {
    const availableButtons = Math.min(4 + Math.floor(level / 3), 6);
    
    if (mode === 'progressive' && previousSequence && previousSequence.length > 0) {
      // Progressive mode: add one button to the previous sequence
      const newButton = Math.floor(Math.random() * availableButtons);
      return [...previousSequence, newButton];
    } else {
      // Random mode: generate completely new sequence
      const sequenceLength = Math.min(3 + level, 10);
      const newSequence = Array.from({ length: sequenceLength }, () =>
        Math.floor(Math.random() * availableButtons)
      );
      return newSequence;
    }
  }, []);

  // Start new game
  const startGame = useCallback((mode?: 'progressive' | 'random') => {
    const gameMode = mode || gameState.gameMode;
    const newSequence = generateSequence(1, gameMode);
    setGameState(prev => ({
      sequence: newSequence,
      userSequence: [],
      isPlaying: true,
      isShowingSequence: true,
      currentStep: 0,
      level: 1,
      score: 0,
      gameOver: false,
      isWaiting: false,
      gameMode: gameMode,
      screen: 'game',
    }));
  }, [generateSequence, gameState.gameMode]);

  // Screen navigation functions
  const goToStart = useCallback(() => {
    setGameState(prev => ({ ...prev, screen: 'start', isPlaying: false, gameOver: false }));
  }, []);

  const goToGameOver = useCallback(() => {
    setGameState(prev => ({ ...prev, screen: 'gameOver', isPlaying: false, gameOver: true }));
  }, []);

  // Wrapper functions for button clicks
  const startRandomGame = useCallback(() => startGame('random'), [startGame]);
  const startProgressiveGame = useCallback(() => startGame('progressive'), [startGame]);
  const startCurrentGame = useCallback(() => startGame(), [startGame]);

  // Show sequence to player
  const showSequence = useCallback(() => {
    if (!gameState.isPlaying || !gameState.isShowingSequence) return;

    const showStep = (index: number) => {
      if (index >= gameState.sequence.length) {
        setGameState(prev => ({
          ...prev,
          isShowingSequence: false,
          isWaiting: true,
        }));
        return;
      }

      const buttonIndex = gameState.sequence[index];
      setActiveButton(buttonIndex);
      playButtonSound(buttonIndex);

      const duration = Math.max(600 - gameState.level * 50, 300);
      
      timeoutRef.current = setTimeout(() => {
        setActiveButton(null);
        timeoutRef.current = setTimeout(() => showStep(index + 1), 200);
      }, duration);
    };

    timeoutRef.current = setTimeout(() => showStep(0), 1000);
  }, [gameState.sequence, gameState.level, gameState.isPlaying, gameState.isShowingSequence]);

  // Handle user button click
  const handleButtonClick = useCallback((buttonIndex: number) => {
    if (!gameState.isPlaying || gameState.isShowingSequence || gameState.gameOver) return;

    const newUserSequence = [...gameState.userSequence, buttonIndex];
    const currentIndex = gameState.userSequence.length;

    // Flash the button and play sound
    setActiveButton(buttonIndex);
    playButtonSound(buttonIndex);
    setTimeout(() => setActiveButton(null), 200);

    if (gameState.sequence[currentIndex] !== buttonIndex) {
      // Wrong button - game over
      setGameState(prev => ({
        ...prev,
        gameOver: true,
        isPlaying: false,
        isWaiting: false,
        screen: 'gameOver',
      }));
      return;
    }

    if (newUserSequence.length === gameState.sequence.length) {
      // Level completed - trigger animations
      const newLevel = gameState.level + 1;
      const newScore = gameState.score + gameState.level * 10;
      
      // Show score animation
      setShowScoreAnimation(true);
      setTimeout(() => setShowScoreAnimation(false), 1000);
      
      // Show level up animation
      setLevelUpAnimation(true);
      setTimeout(() => setLevelUpAnimation(false), 1500);
      
      const newSequence = generateSequence(newLevel, gameState.gameMode, gameState.sequence);

      setGameState(prev => ({
        ...prev,
        sequence: newSequence,
        userSequence: [],
        level: newLevel,
        score: newScore,
        isShowingSequence: true,
        isWaiting: false,
      }));
    } else {
      // Continue with current sequence
      setGameState(prev => ({
        ...prev,
        userSequence: newUserSequence,
      }));
    }
  }, [gameState, generateSequence]);

  // Effect to show sequence when starting new level
  useEffect(() => {
    if (gameState.isShowingSequence && gameState.isPlaying) {
      showSequence();
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [showSequence, gameState.isShowingSequence, gameState.isPlaying]);



  // Get number of buttons based on level
  const getButtonCount = () => Math.min(4 + Math.floor(gameState.level / 3), 6);

  // SVG Icons
  const PlayIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <polygon points="5,3 19,12 5,21"></polygon>
    </svg>
  );

  const StopIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="6" width="12" height="12" rx="2"></rect>
    </svg>
  );

  const DiceIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
      <circle cx="9" cy="9" r="1"/>
      <circle cx="15" cy="15" r="1"/>
      <circle cx="9" cy="15" r="1"/>
      <circle cx="15" cy="9" r="1"/>
    </svg>
  );

  const ProgressIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
      <path d="M2 4h2v2H2zm0 5h2v2H2zm0 5h2v2H2z"/>
      <circle cx="18" cy="5" r="1"/>
      <circle cx="18" cy="10" r="1"/>
      <circle cx="18" cy="15" r="1"/>
    </svg>
  );

  const HomeIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9,22 9,12 15,12 15,22"/>
    </svg>
  );

  const EndGameIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="10"/>
      <rect x="9" y="9" width="6" height="6"/>
    </svg>
  );

  const SunIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3" stroke="currentColor" strokeWidth="2"/>
      <line x1="12" y1="21" x2="12" y2="23" stroke="currentColor" strokeWidth="2"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="currentColor" strokeWidth="2"/>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="currentColor" strokeWidth="2"/>
      <line x1="1" y1="12" x2="3" y2="12" stroke="currentColor" strokeWidth="2"/>
      <line x1="21" y1="12" x2="23" y2="12" stroke="currentColor" strokeWidth="2"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="currentColor" strokeWidth="2"/>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="currentColor" strokeWidth="2"/>
    </svg>
  );

  const MoonIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
    </svg>
  );

  // Redesigned Modern Light Button component
  const Button: React.FC<{ index: number; color: typeof COLORS[0] }> = ({ index, color }) => {
    const isActive = activeButton === index;
    const isDisabled = !gameState.isPlaying || gameState.isShowingSequence || gameState.gameOver;

    return (
      <div className="relative group">
        {/* Outer atmospheric glow */}
        <div 
          className={`absolute inset-0 rounded-full transition-all duration-200 ${
            isActive ? 'scale-200 opacity-100' : 'scale-100 opacity-0'
          }`}
          style={{
            background: `radial-gradient(circle, ${color.glow}, ${color.glow}80, ${color.glow}40, transparent)`,
            filter: 'blur(20px)',
            boxShadow: isActive ? `0 0 60px ${color.glow}90, 0 0 120px ${color.glow}60` : 'none',
          }}
        />
        
        {/* Secondary glow ring */}
        <div 
          className={`absolute inset-0 rounded-full transition-all duration-150 ${
            isActive ? 'scale-150 opacity-100' : 'scale-100 opacity-0'
          }`}
          style={{
            background: `radial-gradient(circle, transparent 40%, ${color.glow}90, ${color.glow}60, transparent)`,
            filter: 'blur(8px)',
            boxShadow: isActive ? `0 0 40px ${color.glow}80` : 'none',
          }}
        />
        
        {/* Intense inner glow */}
        <div 
          className={`absolute inset-0 rounded-full transition-all duration-100 ${
            isActive ? 'scale-110 opacity-100' : 'scale-100 opacity-0'
          }`}
          style={{
            background: `radial-gradient(circle, ${color.light}, ${color.glow}70, transparent 70%)`,
            filter: 'blur(4px)',
          }}
        />
        
                 {/* Main button container */}
         <div className="relative w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 rounded-full p-1"
              style={{
                background: theme.surfaceGradient,
                boxShadow: `6px 6px 12px ${theme.shadowDark}, -6px -6px 12px ${theme.shadowLight}`,
              }}>
          
          {/* Inner button */}
          <button
            onClick={() => handleButtonClick(index)}
            disabled={isDisabled}
            className={`
              relative w-full h-full rounded-full overflow-hidden
              transition-all duration-300 ease-out
              ${isActive ? 'transform scale-90' : 'transform scale-100 group-hover:scale-105'}
              ${isDisabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}
              focus:outline-none
            `}
            style={{
              background: isActive 
                ? `radial-gradient(circle at 30% 30%, ${color.light}, ${color.glow}, ${color.bg})`
                : `linear-gradient(135deg, ${color.light}20, ${color.bg}, ${color.shadow}20)`,
              boxShadow: isActive
                ? `inset 2px 2px 6px ${color.dark}60, inset -2px -2px 6px ${color.light}, 0 0 20px ${color.glow}80`
                : `inset 2px 2px 4px ${color.shadow}30, inset -2px -2px 4px ${color.light}50`,
              filter: isActive ? 'brightness(1.4) saturate(1.6)' : 'brightness(1)',
            }}
          >
            {/* Glossy top highlight */}
            <div 
              className="absolute top-2 left-2 h-2/4 w-2/4 rounded-full opacity-40"
              style={{
                background: `linear-gradient(90deg, ${color.light}80, transparent)`,
              }}
            />
            
                         {/* LED Icon Container */}
             <div 
               className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                          w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center transition-all duration-200`}
               style={{
                 background: isActive 
                   ? `radial-gradient(circle, ${color.light}, ${color.glow}, ${color.bg})`
                   : `linear-gradient(135deg, ${color.light}40, ${color.bg}60, ${color.shadow}20)`,
                 boxShadow: isActive
                   ? `0 0 20px ${color.glow}, 0 0 10px ${color.light}, inset 0 0 6px ${color.glow}60, 0 0 30px ${color.glow}40`
                   : `inset 2px 2px 4px ${color.shadow}30, inset -2px -2px 4px ${color.light}40, 0 1px 3px ${color.shadow}20`,
                 filter: isActive ? 'brightness(2) saturate(2.5)' : 'brightness(0.8)',
               }}
             >
               {/* LED Icon */}
               <div 
                 className={`transition-all duration-200 ${isActive ? 'scale-110' : 'scale-100'}`}
                 style={{
                   color: isActive ? '#ffffff' : color.shadow,
                   filter: isActive 
                     ? `drop-shadow(0 0 8px ${color.glow}) drop-shadow(0 0 4px #ffffff) brightness(1.5)`
                     : 'brightness(0.6)',
                 }}
               >
                 <svg 
                   width="20" 
                   height="20" 
                   viewBox="0 0 24 24" 
                   fill="currentColor"
                   className="md:w-6 md:h-6 lg:w-8 lg:h-8"
                 >
                   {/* Different LED patterns for each button */}
                   {index === 0 && (
                     // Circle LED
                     <circle cx="12" cy="12" r="8" />
                   )}
                   {index === 1 && (
                     // Diamond LED
                     <path d="M12 2L20 12L12 22L4 12Z" />
                   )}
                   {index === 2 && (
                     // Square LED
                     <rect x="4" y="4" width="16" height="16" rx="2" />
                   )}
                   {index === 3 && (
                     // Triangle LED
                     <path d="M12 2L22 20H2Z" />
                   )}
                   {index === 4 && (
                     // Star LED
                     <path d="M12 2L15.09 8.26L22 9L17 14L18.18 21L12 17.77L5.82 21L7 14L2 9L8.91 8.26L12 2Z" />
                   )}
                   {index === 5 && (
                     // Hexagon LED
                     <path d="M17.5 3.5L22 12L17.5 20.5H6.5L2 12L6.5 3.5H17.5Z" />
                   )}
                 </svg>
               </div>
             </div>
            
            {/* Active state effects */}
            {isActive && (
              <>
                                 {/* Pulsing core light */}
                 <div 
                   className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                            w-2 h-2 md:w-3 md:h-3 lg:w-4 lg:h-4 rounded-full animate-pulse"
                   style={{
                     background: `radial-gradient(circle, #ffffff, ${color.light}, ${color.glow})`,
                     boxShadow: `0 0 12px ${color.glow}, 0 0 6px ${color.light}, 0 0 20px ${color.glow}60`,
                     filter: 'brightness(2) saturate(2)',
                   }}
                 />
                
                {/* Expanding ring effect */}
                <div 
                  className="absolute inset-2 rounded-full animate-ping opacity-50"
                  style={{
                    border: `1px solid ${color.glow}80`,
                    background: `radial-gradient(circle, transparent 60%, ${color.glow}20)`,
                  }}
                />
                
                {/* Shimmer effect */}
                <div 
                  className="absolute inset-0 rounded-full animate-pulse"
                  style={{
                    background: `conic-gradient(from 0deg, transparent, ${color.glow}20, transparent, ${color.glow}30, transparent)`,
                    opacity: 0.6,
                  }}
                />
              </>
            )}
            
            {/* Subtle texture overlay */}
            <div 
              className="absolute inset-0 rounded-full opacity-100"
              style={{
                background: `radial-gradient(circle at 25% 25%, rgba(255,255,255,0.8), transparent 50%), 
                           radial-gradient(circle at 75% 75%, rgba(0,0,0,0.1), transparent 50%)`,
              }}
            />
          </button>
        </div>
      </div>
    );
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (!gameState.isPlaying || gameState.isShowingSequence || gameState.gameOver) return;
      
      const keyMap: { [key: string]: number } = {
        '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5,
        'q': 0, 'w': 1, 'e': 2, 'r': 3, 't': 4, 'y': 5
      };
      
      const buttonIndex = keyMap[event.key.toLowerCase()];
      if (buttonIndex !== undefined && buttonIndex < getButtonCount()) {
        handleButtonClick(buttonIndex);
      }
      
      // Space for start/stop
      if (event.code === 'Space') {
        event.preventDefault();
        if (gameState.screen === 'start') {
          startGame();
        } else if (gameState.screen === 'game' && gameState.isPlaying) {
          goToGameOver();
        } else if (gameState.screen === 'gameOver') {
          goToStart();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState, handleButtonClick, startGame, goToGameOver, goToStart, getButtonCount]);

  // Start Menu Screen Component
  const StartMenuScreen = () => (
    <div className="h-screen w-screen relative overflow-hidden flex flex-col items-center justify-center p-4">
      {/* Enhanced Neumorphic Background */}
      <div className={`absolute inset-0 pointer-events-none ${theme.background}`} />
      <div className="absolute inset-0 pointer-events-none"
           style={{
             background: theme.backgroundGradient
           }} />

      {/* Dark Mode Toggle */}
      <button
        onClick={toggleDarkMode}
        className="absolute top-6 right-6 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-110 active:scale-95 z-50"
        style={{
          background: theme.surface,
          boxShadow: `8px 8px 16px ${theme.shadowDark}, -8px -8px 16px ${theme.shadowLight}`,
          color: theme.text,
        }}
      >
        {isDarkMode ? <SunIcon /> : <MoonIcon />}
      </button>

      {/* Floating neumorphic orbs */}
      <div className="absolute top-10 left-10 w-32 h-32 rounded-full animate-float pointer-events-none"
           style={{
             background: theme.orb1,
             boxShadow: `20px 20px 40px ${theme.shadowDark}, -20px -20px 40px ${theme.shadowLight}`,
           }} />
      <div className="absolute bottom-10 right-10 w-24 h-24 rounded-full animate-float-delayed pointer-events-none"
           style={{
             background: theme.orb2,
             boxShadow: `15px 15px 30px ${theme.shadowDark}, -15px -15px 30px ${theme.shadowLight}`,
           }} />

             <div className="relative z-10 text-center max-w-2xl mx-auto animate-slideIn">
         {/* Title */}
         <div className="mb-8">
           <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-tight mb-4 relative"
               style={{
                 backgroundImage: isDarkMode 
                   ? 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 20%, #f472b6 40%, #fb7185 60%, #fbbf24 80%, #34d399 100%)'
                   : 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 20%, #ec4899 40%, #ef4444 60%, #f59e0b 80%, #10b981 100%)',
                 WebkitBackgroundClip: 'text',
                 WebkitTextFillColor: 'transparent',
                 backgroundClip: 'text',
                 filter: isDarkMode 
                   ? 'drop-shadow(0 2px 6px rgba(0,0,0,0.4)) drop-shadow(0 0 20px rgba(96,165,250,0.3))'
                   : 'drop-shadow(0 2px 6px rgba(0,0,0,0.2)) drop-shadow(0 0 20px rgba(59,130,246,0.2))',
               }}>
             Pattern Memory
           </h1>
           <p className="text-lg md:text-xl font-medium"
              style={{ color: theme.textSecondary }}>
             Test your memory with beautiful neumorphic patterns
           </p>
         </div>

         {/* Game Mode Selection */}
         <div className="mb-8">
           <h2 className="text-xl md:text-2xl font-bold mb-6"
               style={{ color: theme.text }}>Choose Your Challenge</h2>
          <div className="flex flex-col gap-4 max-w-md mx-auto">
                         <button
               onClick={() => {
                 setGameState(prev => ({ ...prev, gameMode: 'random' }));
                 startGame('random');
               }}
               className="group relative px-8 py-6 rounded-3xl font-bold text-lg transition-all duration-300 focus:outline-none transform hover:scale-105 active:scale-95"
               style={{
                 background: theme.surface,
                 boxShadow: `12px 12px 24px ${theme.shadowDark}80, -12px -12px 24px ${theme.shadowLight}`,
                 color: '#1e40af',
               }}
               onMouseEnter={(e) => {
                 const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
                 if (led) {
                   led.style.background = 'radial-gradient(circle, #60a5fa, #3b82f6)';
                   led.style.boxShadow = '0 0 12px #3b82f6, 0 0 6px #60a5fa, inset 0 0 4px #1d4ed8';
                   led.style.filter = 'brightness(1.8)';
                 }
               }}
               onMouseLeave={(e) => {
                 const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
                 if (led) {
                   led.style.background = 'linear-gradient(145deg, #334155, #1e293b)';
                   led.style.boxShadow = 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569';
                   led.style.filter = 'brightness(0.6)';
                 }
               }}
             >
              <div className="flex items-center justify-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300"
                     style={{
                       background: 'linear-gradient(145deg, #1e293b, #0f172a)',
                       boxShadow: `inset 2px 2px 4px #0a0f1a, inset -2px -2px 4px #334155`,
                     }}>
                  <div 
                    className="led-light w-4 h-4 rounded-full transition-all duration-300 group-hover:scale-125"
                    style={{
                      background: 'linear-gradient(145deg, #334155, #1e293b)',
                      boxShadow: 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569',
                      filter: 'brightness(0.6)',
                    }}
                  />
                </div>
                                 <div className="text-left">
                   <div className="font-black">Random Mode</div>
                   <div className="text-sm font-normal" style={{ color: theme.textSecondary }}>Each level brings a completely new sequence</div>
                 </div>
              </div>
            </button>

                                                  <button
               onClick={() => {
                 setGameState(prev => ({ ...prev, gameMode: 'progressive' }));
                 startGame('progressive');
               }}
               className="group relative px-8 py-6 rounded-3xl font-bold text-lg transition-all duration-300 focus:outline-none transform hover:scale-105 active:scale-95"
               style={{
                 background: theme.surface,
                 boxShadow: `12px 12px 24px ${theme.shadowDark}80, -12px -12px 24px ${theme.shadowLight}`,
                 color: '#047857',
               }}
               onMouseEnter={(e) => {
                 const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
                 if (led) {
                   led.style.background = 'radial-gradient(circle, #34d399, #10b981)';
                   led.style.boxShadow = '0 0 12px #10b981, 0 0 6px #34d399, inset 0 0 4px #047857';
                   led.style.filter = 'brightness(1.8)';
                 }
               }}
               onMouseLeave={(e) => {
                 const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
                 if (led) {
                   led.style.background = 'linear-gradient(145deg, #334155, #1e293b)';
                   led.style.boxShadow = 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569';
                   led.style.filter = 'brightness(0.6)';
                 }
               }}
             >
              <div className="flex items-center justify-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300"
                     style={{
                       background: 'linear-gradient(145deg, #1e293b, #0f172a)',
                       boxShadow: `inset 2px 2px 4px #0a0f1a, inset -2px -2px 4px #334155`,
                     }}>
                  <div 
                    className="led-light w-4 h-4 rounded-full transition-all duration-300 group-hover:scale-125"
                    style={{
                      background: 'linear-gradient(145deg, #334155, #1e293b)',
                      boxShadow: 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569',
                      filter: 'brightness(0.6)',
                    }}
                  />
                </div>
                                 <div className="text-left">
                   <div className="font-black">Progressive Mode</div>
                   <div className="text-sm font-normal" style={{ color: theme.textSecondary }}>Each level adds one step to the previous sequence</div>
                 </div>
              </div>
            </button>
          </div>
        </div>

                 {/* Instructions */}
         <div className="text-center text-sm">
           <p style={{ color: theme.textSecondary }}>Use keyboard shortcuts: 1-6 or Q-Y for buttons, Spacebar to start</p>
         </div>
      </div>
    </div>
  );

  // Game Over Screen Component
  const GameOverScreen = () => (
    <div className="h-screen w-screen relative overflow-hidden flex flex-col items-center justify-center p-4">
      {/* Enhanced Neumorphic Background */}
      <div className={`absolute inset-0 ${theme.background}`} />
      <div className="absolute inset-0" 
           style={{
             background: theme.backgroundGradient
           }} />
      
      {/* Dark Mode Toggle */}
      <button
        onClick={toggleDarkMode}
        className="absolute top-6 right-6 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-110 active:scale-95 z-50"
        style={{
          background: theme.surface,
          boxShadow: `8px 8px 16px ${theme.shadowDark}, -8px -8px 16px ${theme.shadowLight}`,
          color: theme.text,
        }}
      >
        {isDarkMode ? <SunIcon /> : <MoonIcon />}
      </button>

      <div className="relative z-10 text-center max-w-2xl mx-auto animate-slideIn">
                 {/* Game Over Title */}
         <div className="mb-8">
           <div className="text-6xl mb-4">🎯</div>
           <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight mb-4"
               style={{ color: '#dc2626' }}>
             Game Over!
           </h1>
         </div>

         {/* Final Stats */}
         <div className="mb-8 space-y-4">
           <div className="px-8 py-6 rounded-3xl"
                style={{
                  background: theme.surface,
                  boxShadow: theme.insetShadow,
                }}>
            <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                             <div className="text-center">
                 <div className="text-3xl md:text-4xl font-black text-green-600 mb-1">{gameState.score}</div>
                 <div className="text-sm font-semibold" style={{ color: theme.textSecondary }}>Final Score</div>
               </div>
               <div className="text-center">
                 <div className="text-3xl md:text-4xl font-black text-blue-600 mb-1">{gameState.level}</div>
                 <div className="text-sm font-semibold" style={{ color: theme.textSecondary }}>Level Reached</div>
               </div>
                             <div className="text-center">
                 <div className="flex items-center justify-center gap-2 mb-1">
                   <div className="w-6 h-6 flex items-center justify-center rounded-full transition-all duration-200"
                        style={{
                          background: 'linear-gradient(145deg, #1e293b, #0f172a)',
                          boxShadow: `inset 1px 1px 2px #0a0f1a, inset -1px -1px 2px #334155, 2px 2px 4px #00000020`,
                        }}>
                     <div 
                       className="w-3 h-3 rounded-full"
                       style={{
                         background: gameState.gameMode === 'random' 
                           ? 'radial-gradient(circle, #60a5fa, #3b82f6)'
                           : 'radial-gradient(circle, #34d399, #10b981)',
                         boxShadow: gameState.gameMode === 'random'
                           ? '0 0 8px #3b82f6, 0 0 4px #60a5fa, inset 0 0 2px #1d4ed8'
                           : '0 0 8px #10b981, 0 0 4px #34d399, inset 0 0 2px #047857',
                         filter: 'brightness(1.5)',
                       }}
                     />
                   </div>
                   <div className="text-lg font-black text-purple-600">
                     {gameState.gameMode === 'random' ? 'Random' : 'Progressive'}
                   </div>
                 </div>
                                    <div className="text-sm font-semibold" style={{ color: theme.textSecondary }}>Game Mode</div>
               </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                     <button
             onClick={startCurrentGame}
             className="group relative flex items-center justify-center gap-3 px-8 py-4 rounded-3xl font-bold text-lg transition-all duration-300 focus:outline-none transform hover:scale-105 active:scale-95"
             style={{
               background: theme.surface,
               boxShadow: `12px 12px 24px ${theme.shadowDark}80, -12px -12px 24px ${theme.shadowLight}`,
               color: '#1e40af',
             }}
             onMouseEnter={(e) => {
               const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
               if (led) {
                 led.style.background = 'radial-gradient(circle, #60a5fa, #3b82f6)';
                 led.style.boxShadow = '0 0 12px #3b82f6, 0 0 6px #60a5fa, inset 0 0 4px #1d4ed8';
                 led.style.filter = 'brightness(1.8)';
               }
             }}
             onMouseLeave={(e) => {
               const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
               if (led) {
                 led.style.background = 'linear-gradient(145deg, #334155, #1e293b)';
                 led.style.boxShadow = 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569';
                 led.style.filter = 'brightness(0.6)';
               }
             }}
           >
                         <div className="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300"
                  style={{
                    background: 'linear-gradient(145deg, #1e293b, #0f172a)',
                    boxShadow: `inset 2px 2px 4px #0a0f1a, inset -2px -2px 4px #334155`,
                  }}>
               <div 
                 className="led-light w-4 h-4 rounded-full transition-all duration-300 group-hover:scale-125"
                 style={{
                   background: 'linear-gradient(145deg, #334155, #1e293b)',
                   boxShadow: 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569',
                   filter: 'brightness(0.6)',
                 }}
               />
             </div>
            <span>Play Again</span>
          </button>

                     <button
             onClick={goToStart}
             className="group relative flex items-center justify-center gap-3 px-8 py-4 rounded-3xl font-bold text-lg transition-all duration-300 focus:outline-none transform hover:scale-105 active:scale-95"
             style={{
               background: theme.surface,
               boxShadow: `12px 12px 24px ${theme.shadowDark}80, -12px -12px 24px ${theme.shadowLight}`,
               color: '#6b7280',
             }}
             onMouseEnter={(e) => {
               const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
               if (led) {
                 led.style.background = 'radial-gradient(circle, #9ca3af, #6b7280)';
                 led.style.boxShadow = '0 0 12px #6b7280, 0 0 6px #9ca3af, inset 0 0 4px #4b5563';
                 led.style.filter = 'brightness(1.8)';
               }
             }}
             onMouseLeave={(e) => {
               const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
               if (led) {
                 led.style.background = 'linear-gradient(145deg, #334155, #1e293b)';
                 led.style.boxShadow = 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569';
                 led.style.filter = 'brightness(0.6)';
               }
             }}
           >
                         <div className="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300"
                  style={{
                    background: 'linear-gradient(145deg, #1e293b, #0f172a)',
                    boxShadow: `inset 2px 2px 4px #0a0f1a, inset -2px -2px 4px #334155`,
                  }}>
               <div 
                 className="led-light w-4 h-4 rounded-full transition-all duration-300 group-hover:scale-125"
                 style={{
                   background: 'linear-gradient(145deg, #334155, #1e293b)',
                   boxShadow: 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569',
                   filter: 'brightness(0.6)',
                 }}
               />
             </div>
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Loading screen component
  if (!isLoaded) {
    const loadingTheme = THEMES[isDarkMode ? 'dark' : 'light'];
    return (
      <div className={`h-screen w-screen flex items-center justify-center ${loadingTheme.background}`}>
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full animate-spin"
               style={{
                 background: loadingTheme.surface,
                 boxShadow: `8px 8px 16px ${loadingTheme.shadowDark}, -8px -8px 16px ${loadingTheme.shadowLight}`,
               }}>
            <div className="w-4 h-4 bg-blue-500 rounded-full absolute top-2 left-1/2 transform -translate-x-1/2"></div>
          </div>
          <p className="font-medium" style={{ color: loadingTheme.textSecondary }}>Loading Pattern Memory...</p>
        </div>
      </div>
    );
  }

  // Render different screens based on game state
  if (gameState.screen === 'start') {
    return <StartMenuScreen />;
  }
  
  if (gameState.screen === 'gameOver') {
    return <GameOverScreen />;
  }

      return (
      <div className="h-screen w-screen relative overflow-hidden flex flex-col p-2 md:p-4 transition-all duration-500 ease-out">
        {/* Base Background */}
        <div className={`absolute inset-0 ${theme.background}`} />
        
        {/* Animated Gradient Overlay */}
        <div className="absolute inset-0 animate-backgroundPulse" 
             style={{
               background: theme.backgroundGradient
             }} />
        
        {/* Dynamic Mesh Gradient */}
        <div className="absolute inset-0 opacity-60"
             style={{
               background: `
                 radial-gradient(circle at 25% 25%, ${isDarkMode ? 'rgba(59,130,246,0.15)' : 'rgba(59,130,246,0.1)'}, transparent 50%),
                 radial-gradient(circle at 75% 75%, ${isDarkMode ? 'rgba(139,92,246,0.15)' : 'rgba(139,92,246,0.1)'}, transparent 50%),
                 radial-gradient(circle at 75% 25%, ${isDarkMode ? 'rgba(16,185,129,0.12)' : 'rgba(16,185,129,0.08)'}, transparent 50%),
                 radial-gradient(circle at 25% 75%, ${isDarkMode ? 'rgba(236,72,153,0.12)' : 'rgba(236,72,153,0.08)'}, transparent 50%)
               `,
               filter: 'blur(1px)',
               animation: 'backgroundPulse 12s ease-in-out infinite reverse'
             }} />
        
        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-110 active:scale-95 z-50"
          style={{
            background: theme.surface,
            boxShadow: `6px 6px 12px ${theme.shadowDark}, -6px -6px 12px ${theme.shadowLight}`,
            color: theme.text,
          }}
        >
          {isDarkMode ? <SunIcon /> : <MoonIcon />}
        </button>
      
        {/* Enhanced Particle System */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Large floating particles */}
          {[...Array(12)].map((_, i) => {
            const colors = isDarkMode 
              ? ['#3b82f6', '#8b5cf6', '#10b981', '#ec4899', '#f59e0b']
              : ['#60a5fa', '#a78bfa', '#34d399', '#f472b6', '#fbbf24'];
            const size = [2, 3, 4, 2, 3][i % 5];
            return (
              <div
                key={`large-${i}`}
                className="absolute rounded-full animate-particleFloat"
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  backgroundColor: colors[i % colors.length],
                  left: `${15 + (i * 7)}%`,
                  top: `${20 + (i % 4) * 20}%`,
                  animationDelay: `${i * 0.8}s`,
                  animationDuration: `${6 + (i % 3)}s`,
                  boxShadow: `0 0 ${size * 2}px ${colors[i % colors.length]}40`,
                  opacity: 0.6,
                }}
              />
            );
          })}
          
          {/* Small twinkling particles */}
          {[...Array(20)].map((_, i) => (
            <div
              key={`small-${i}`}
              className="absolute w-1 h-1 rounded-full animate-float"
              style={{
                backgroundColor: isDarkMode ? '#f1f5f9' : '#64748b',
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.3}s`,
                animationDuration: `${3 + Math.random() * 4}s`,
                opacity: Math.random() * 0.4 + 0.1,
                boxShadow: `0 0 4px ${isDarkMode ? '#f1f5f9' : '#64748b'}40`,
              }}
            />
          ))}
        </div>
        
        {/* Dynamic Neumorphic Orbs */}
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full animate-orbDrift"
             style={{
               background: theme.orb1,
               boxShadow: `20px 20px 40px ${theme.shadowDark}, -20px -20px 40px ${theme.shadowLight}`,
               filter: 'blur(0.5px)',
             }} />
        <div className="absolute bottom-10 right-10 w-24 h-24 rounded-full animate-orbDrift"
             style={{
               background: theme.orb2,
               boxShadow: `15px 15px 30px ${theme.shadowDark}, -15px -15px 30px ${theme.shadowLight}`,
               animationDelay: '5s',
               animationDirection: 'reverse',
               filter: 'blur(0.5px)',
             }} />
        <div className="absolute top-1/2 right-16 w-20 h-20 rounded-full animate-orbDrift"
             style={{
               background: theme.orb3,
               boxShadow: `12px 12px 24px ${theme.shadowDark}, -12px -12px 24px ${theme.shadowLight}`,
               animationDelay: '10s',
               filter: 'blur(0.5px)',
             }} />
        
        {/* Additional smaller orbs for more depth */}
        <div className="absolute top-1/4 left-1/3 w-16 h-16 rounded-full animate-float-slow"
             style={{
               background: theme.orb1,
               boxShadow: `8px 8px 16px ${theme.shadowDark}, -8px -8px 16px ${theme.shadowLight}`,
               opacity: 0.7,
               filter: 'blur(1px)',
             }} />
        <div className="absolute bottom-1/3 left-1/4 w-12 h-12 rounded-full animate-float-delayed"
             style={{
               background: theme.orb3,
               boxShadow: `6px 6px 12px ${theme.shadowDark}, -6px -6px 12px ${theme.shadowLight}`,
               opacity: 0.6,
               filter: 'blur(1px)',
             }} />
      
                    <div className="relative z-10 w-full h-full flex flex-col max-w-7xl mx-auto animate-slideIn">
                    {/* Header Section */}
           <div className="flex-shrink-0 text-center mb-4 md:mb-6 pt-2">
             <div className="relative inline-block mb-4">
                       <h1 className="text-2xl md:text-4xl lg:text-5xl xl:text-6xl font-black tracking-tight leading-tight px-4"
            style={{
              backgroundImage: isDarkMode 
                ? 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 20%, #f472b6 40%, #fb7185 60%, #fbbf24 80%, #34d399 100%)'
                : 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 20%, #ec4899 40%, #ef4444 60%, #f59e0b 80%, #10b981 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: isDarkMode 
                ? 'drop-shadow(0 2px 4px rgba(0,0,0,0.4)) drop-shadow(0 0 15px rgba(96,165,250,0.2))'
                : 'drop-shadow(0 2px 4px rgba(0,0,0,0.2)) drop-shadow(0 0 15px rgba(59,130,246,0.15))',
            }}>
          Pattern Memory
        </h1>
               <div className="absolute -inset-2 rounded-2xl opacity-30 -z-10"
                    style={{
                      background: theme.surfaceGradient,
                      boxShadow: theme.insetShadow,
                    }} />
             </div>
           

          
                                {/* Enhanced Stats Cards with Animations */}
           <div className="flex flex-row items-center justify-center gap-2 md:gap-4 lg:gap-6 px-2 md:px-4">
             <div className={`relative flex-1 max-w-[120px] md:max-w-none md:w-auto px-2 py-1 md:px-4 md:py-3 rounded-xl md:rounded-2xl transition-all duration-300 ${
               levelUpAnimation ? 'scale-110 shadow-2xl' : 'scale-100'
             }`}
                  style={{
                    background: theme.surface,
                    boxShadow: levelUpAnimation 
                      ? `12px 12px 24px ${theme.shadowDark}, -12px -12px 24px ${theme.shadowLight}, 0 0 40px #3b82f6, 0 0 80px #3b82f660, inset 0 0 20px #3b82f620`
                      : `4px 4px 8px ${theme.shadowDark}, -4px -4px 8px ${theme.shadowLight}`,
                  }}>
               <div className="flex items-center justify-center gap-1 md:gap-2">
                 <div className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-all duration-300 ${
                   levelUpAnimation ? 'animate-pulse' : ''
                 }`}
                      style={{
                        background: 'linear-gradient(145deg, #3b82f6, #1d4ed8)',
                        boxShadow: '2px 2px 4px #1e40af, -2px -2px 4px #60a5fa',
                      }} />
                 <span className="font-semibold text-xs md:text-sm" style={{ color: theme.text }}>Level</span>
                 <span className={`text-sm md:text-lg lg:text-xl font-black text-blue-600 transition-all duration-300 ${
                   levelUpAnimation ? 'scale-125' : 'scale-100'
                 }`}>{gameState.level}</span>
                 {levelUpAnimation && (
                   <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 flex items-center gap-1">
                     {/* Animated "LEVEL UP!" text */}
                     <div className="text-xs font-bold tracking-wider animate-pulse"
                          style={{ 
                            color: '#3b82f6',
                            textShadow: '0 0 8px #3b82f6, 0 0 16px #3b82f6',
                            animation: 'levelUpText 1.5s ease-in-out'
                          }}>
                       LEVEL UP!
                     </div>
                     
                     {/* Burst of stars */}
                     <div className="relative">
                       {[...Array(8)].map((_, i) => {
                         const angle = (i * 45) * Math.PI / 180;
                         const distance = 15 + (i % 2) * 8;
                         return (
                           <div key={i} 
                                className="absolute"
                                style={{
                                  left: `${Math.cos(angle) * distance}px`,
                                  top: `${Math.sin(angle) * distance}px`,
                                  animation: `starBurst 1.5s ease-out ${i * 0.08}s`,
                                  color: i % 3 === 0 ? '#fbbf24' : i % 3 === 1 ? '#f59e0b' : '#3b82f6',
                                  filter: 'drop-shadow(0 0 4px currentColor)'
                                }}>
                             <svg width={i % 2 === 0 ? '14' : '10'} height={i % 2 === 0 ? '14' : '10'} viewBox="0 0 24 24" fill="currentColor">
                               <path d="M12 2L15.09 8.26L22 9L17 14L18.18 21L12 17.77L5.82 21L7 14L2 9L8.91 8.26L12 2Z"/>
                             </svg>
                           </div>
                         );
                       })}
                     </div>
                   </div>
                 )}
               </div>
             </div>
             
             <div className={`flex-1 max-w-[120px] md:max-w-none md:w-auto px-2 py-1 md:px-4 md:py-3 rounded-xl md:rounded-2xl transition-all duration-300 ${
               showScoreAnimation ? 'scale-110 shadow-2xl' : 'scale-100'
             }`}
                  style={{
                    background: theme.surface,
                    boxShadow: showScoreAnimation 
                      ? `12px 12px 24px ${theme.shadowDark}, -12px -12px 24px ${theme.shadowLight}, 0 0 30px #10b98160`
                      : `4px 4px 8px ${theme.shadowDark}, -4px -4px 8px ${theme.shadowLight}`,
                  }}>
               <div className="flex items-center justify-center gap-1 md:gap-2">
                 <div className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-all duration-300 ${
                   showScoreAnimation ? 'animate-pulse' : ''
                 }`}
                      style={{
                        background: 'linear-gradient(145deg, #10b981, #047857)',
                        boxShadow: '2px 2px 4px #065f46, -2px -2px 4px #34d399',
                      }} />
                 <span className="font-semibold text-xs md:text-sm" style={{ color: theme.text }}>Score</span>
                 <span className={`text-sm md:text-lg lg:text-xl font-black text-green-600 transition-all duration-300 ${
                   showScoreAnimation ? 'scale-125' : 'scale-100'
                 }`}>{gameState.score}</span>
                 {showScoreAnimation && (
                   <div className="ml-1 md:ml-2 text-green-500 animate-bounce text-xs md:text-sm">+{gameState.level * 10}</div>
                 )}
               </div>
             </div>
             
             {/* Game Mode Indicator (during gameplay) */}
             {gameState.isPlaying && (
               <div className="flex-1 max-w-[100px] md:max-w-none md:w-auto px-2 py-1 md:px-3 md:py-2 rounded-lg md:rounded-xl"
                    style={{
                      background: theme.surface,
                      boxShadow: `inset 2px 2px 4px ${theme.shadowDark}, inset -2px -2px 4px ${theme.shadowLight}`,
                    }}>
                 <div className="flex items-center justify-center gap-1 md:gap-2">
                   <div className="w-2 h-2 rounded-full"
                        style={{
                          background: gameState.gameMode === 'random' 
                            ? 'linear-gradient(145deg, #3b82f6, #1d4ed8)'
                            : 'linear-gradient(145deg, #10b981, #047857)',
                        }} />
                   <span className="text-xs md:text-xs font-medium" style={{ color: theme.text }}>
                     {gameState.gameMode === 'random' ? 'Random' : 'Progressive'}
                   </span>
                 </div>
               </div>
             )}
           </div>
           

        </div>

         {/* Game Area - Main Focus */}
         <div className="flex-1 flex justify-center items-center mb-4 px-4">
           {isMobile ? (
             // Mobile: Compact Vertical Stack Layout
             <div className="flex flex-col items-center justify-center gap-2 w-full max-w-xs">
               {Array.from({ length: getButtonCount() }, (_, index) => (
                 <Button
                   key={index}
                   index={index}
                   color={COLORS[index]}
                 />
               ))}
             </div>
           ) : (
             // Desktop & Tablet: Responsive Circular Layout
             <div className="relative flex items-center justify-center w-full max-w-2xl">
               <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 lg:w-[400px] lg:h-[400px]">
                 {Array.from({ length: getButtonCount() }, (_, index) => {
                   const angle = (index * 360) / getButtonCount();
                   // Responsive radius based on screen size
                   const baseRadius = isMobile ? 80 : 120;
                   const radius = Math.min(baseRadius + (window.innerWidth > 1024 ? 20 : 0), 140);
                   const x = radius * Math.cos((angle - 90) * (Math.PI / 180));
                   const y = radius * Math.sin((angle - 90) * (Math.PI / 180));

                   return (
                     <div
                       key={index}
                       className="absolute flex items-center justify-center"
                       style={{
                         left: `calc(50% + ${x}px)`,
                         top: `calc(50% + ${y}px)`,
                         transform: 'translate(-50%, -50%)',
                       }}
                     >
                       <Button
                         index={index}
                         color={COLORS[index]}
                       />
                     </div>
                   );
                 })}
                 
                 {/* Neumorphic Center Piece with Circular Progress */}
                 <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                   {/* Circular Progress Ring */}
                   {gameState.isPlaying && !gameState.gameOver && (
                     <div className="absolute inset-0 w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2">
                       <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                         {/* Background Circle */}
                         <circle
                           cx="50"
                           cy="50"
                           r="45"
                           fill="none"
                           stroke="rgba(203, 213, 225, 0.3)"
                           strokeWidth="4"
                           style={{
                             filter: 'drop-shadow(0 0 2px rgba(203, 213, 225, 0.5))'
                           }}
                         />
                         {/* Progress Circle */}
                         <circle
                           cx="50"
                           cy="50"
                           r="45"
                           fill="none"
                           stroke="url(#progressGradient)"
                           strokeWidth="4"
                           strokeLinecap="round"
                           strokeDasharray={`${2 * Math.PI * 45}`}
                           strokeDashoffset={`${2 * Math.PI * 45 * (1 - (gameState.userSequence.length / gameState.sequence.length))}`}
                           style={{
                             transition: 'stroke-dashoffset 0.3s ease-in-out',
                             filter: 'drop-shadow(0 0 4px rgba(59, 130, 246, 0.6))',
                           }}
                         />
                         {/* Gradient Definition */}
                         <defs>
                           <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                             <stop offset="0%" stopColor="#3b82f6" />
                             <stop offset="50%" stopColor="#1d4ed8" />
                             <stop offset="100%" stopColor="#1e40af" />
                           </linearGradient>
                         </defs>
                       </svg>
                       
                                                {/* Progress Text */}
                         <div className="absolute inset-0 flex items-center justify-center">
                           <div className="text-center">
                             <div className="text-xs font-bold" style={{ color: theme.textSecondary }}>
                               {gameState.userSequence.length}/{gameState.sequence.length}
                             </div>
                           </div>
                         </div>
                     </div>
                   )}
                   
                   {/* Center Neumorphic Piece */}
                   <div className="relative w-8 h-8 sm:w-12 sm:h-12 md:w-16 md:h-16 rounded-full flex items-center justify-center"
                        style={{
                          background: theme.surfaceGradient,
                          boxShadow: `inset 6px 6px 12px ${theme.shadowDark}, inset -6px -6px 12px ${theme.shadowLight}, 4px 4px 8px ${theme.shadowDark}80`,
                        }}>
                     <div className="w-4 h-4 sm:w-6 sm:h-6 md:w-8 md:h-8 rounded-full animate-pulse"
                          style={{
                            background: isDarkMode 
                              ? 'linear-gradient(145deg, #64748b, #475569)'
                              : 'linear-gradient(145deg, #60a5fa, #3b82f6)',
                            boxShadow: isDarkMode
                              ? `2px 2px 4px ${theme.shadowDark}, -2px -2px 4px ${theme.shadowLight}40`
                              : '2px 2px 4px #1d4ed8, -2px -2px 4px #93c5fd',
                          }} />
                   </div>
                 </div>
               </div>
             </div>
           )}
         </div>

         {/* Game Status Section */}
         <div className="flex-shrink-0 text-center mb-4 px-4">
           <div className="inline-block px-4 py-3 mx-auto max-w-xs sm:max-w-sm md:max-w-md rounded-2xl"
                style={{
                  background: theme.surface,
                  boxShadow: theme.insetShadow,
                }}>
             {gameState.isShowingSequence && (
               <div className="flex items-center justify-center gap-2 sm:gap-3">
                 <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full animate-pulse"
                      style={{
                        background: 'linear-gradient(145deg, #3b82f6, #1d4ed8)',
                        boxShadow: '2px 2px 4px #1e40af, -2px -2px 4px #60a5fa',
                      }} />
                 <p className="text-sm sm:text-base md:text-lg font-bold" style={{ color: '#3b82f6' }}>
                   Watch the sequence...
                 </p>
               </div>
             )}
             {gameState.isWaiting && !gameState.isShowingSequence && (
               <div className="flex items-center justify-center gap-2 sm:gap-3">
                 <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full"
                      style={{
                        background: 'linear-gradient(145deg, #10b981, #047857)',
                        boxShadow: '2px 2px 4px #065f46, -2px -2px 4px #34d399',
                      }} />
                 <p className="text-sm sm:text-base md:text-lg font-bold" style={{ color: '#10b981' }}>
                   Your turn!
                 </p>
               </div>
             )}
           </div>
         </div>

         {/* Control Buttons Section */}
         <div className="flex-shrink-0 flex justify-center gap-4 px-4 pb-4">
           <button
             onClick={goToGameOver}
             className="group relative flex items-center gap-2 sm:gap-3 px-6 py-3 sm:px-8 sm:py-4 rounded-3xl font-bold text-sm sm:text-base transition-all duration-300 focus:outline-none transform hover:scale-105 active:scale-95"
             style={{
               background: theme.surface,
               boxShadow: `12px 12px 24px ${theme.shadowDark}80, -12px -12px 24px ${theme.shadowLight}, inset 0 0 0 rgba(239,68,68,0)`,
               color: '#dc2626',
             }}
             onMouseDown={(e) => {
               e.currentTarget.style.boxShadow = `inset 8px 8px 16px ${theme.shadowDark}, inset -8px -8px 16px ${theme.shadowLight}, 0 0 20px #ef444440`;
               e.currentTarget.style.background = theme.surfaceGradient;
             }}
             onMouseUp={(e) => {
               e.currentTarget.style.boxShadow = `12px 12px 24px ${theme.shadowDark}80, -12px -12px 24px ${theme.shadowLight}, inset 0 0 0 rgba(239,68,68,0)`;
               e.currentTarget.style.background = theme.surface;
             }}
             onMouseEnter={(e) => {
               const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
               if (led) {
                 led.style.background = 'radial-gradient(circle, #f87171, #ef4444)';
                 led.style.boxShadow = '0 0 12px #ef4444, 0 0 6px #f87171, inset 0 0 4px #dc2626';
                 led.style.filter = 'brightness(1.8)';
               }
               e.currentTarget.style.boxShadow = `12px 12px 24px ${theme.shadowDark}80, -12px -12px 24px ${theme.shadowLight}, inset 0 0 0 rgba(239,68,68,0)`;
               e.currentTarget.style.background = theme.surface;
             }}
             onMouseLeave={(e) => {
               const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
               if (led) {
                 led.style.background = 'linear-gradient(145deg, #334155, #1e293b)';
                 led.style.boxShadow = 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569';
                 led.style.filter = 'brightness(0.6)';
               }
               e.currentTarget.style.boxShadow = `12px 12px 24px ${theme.shadowDark}80, -12px -12px 24px ${theme.shadowLight}, inset 0 0 0 rgba(239,68,68,0)`;
               e.currentTarget.style.background = theme.surface;
             }}
           >
             <div className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center rounded-full transition-all duration-300"
                  style={{
                    background: 'linear-gradient(145deg, #1e293b, #0f172a)',
                    boxShadow: `inset 2px 2px 4px #0a0f1a, inset -2px -2px 4px #334155`,
                  }}>
               <div 
                 className="led-light w-3 h-3 sm:w-4 sm:h-4 rounded-full transition-all duration-300 group-hover:scale-125"
                 style={{
                   background: 'linear-gradient(145deg, #334155, #1e293b)',
                   boxShadow: 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569',
                   filter: 'brightness(0.6)',
                 }}
               />
             </div>
             <span className="relative">End Game</span>
           </button>
           
           <button
             onClick={goToStart}
             className="group relative flex items-center gap-2 sm:gap-3 px-6 py-3 sm:px-8 sm:py-4 rounded-3xl font-bold text-sm sm:text-base transition-all duration-300 focus:outline-none transform hover:scale-105 active:scale-95"
             style={{
               background: theme.surface,
               boxShadow: `12px 12px 24px ${theme.shadowDark}80, -12px -12px 24px ${theme.shadowLight}`,
               color: '#6b7280',
             }}
             onMouseEnter={(e) => {
               const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
               if (led) {
                 led.style.background = 'radial-gradient(circle, #9ca3af, #6b7280)';
                 led.style.boxShadow = '0 0 12px #6b7280, 0 0 6px #9ca3af, inset 0 0 4px #4b5563';
                 led.style.filter = 'brightness(1.8)';
               }
             }}
             onMouseLeave={(e) => {
               const led = e.currentTarget.querySelector('.led-light') as HTMLElement;
               if (led) {
                 led.style.background = 'linear-gradient(145deg, #334155, #1e293b)';
                 led.style.boxShadow = 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569';
                 led.style.filter = 'brightness(0.6)';
               }
             }}
           >
             <div className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center rounded-full transition-all duration-300"
                  style={{
                    background: 'linear-gradient(145deg, #1e293b, #0f172a)',
                    boxShadow: `inset 2px 2px 4px #0a0f1a, inset -2px -2px 4px #334155`,
                  }}>
               <div 
                 className="led-light w-3 h-3 sm:w-4 sm:h-4 rounded-full transition-all duration-300 group-hover:scale-125"
                 style={{
                   background: 'linear-gradient(145deg, #334155, #1e293b)',
                   boxShadow: 'inset 1px 1px 2px #0f172a, inset -1px -1px 2px #475569',
                   filter: 'brightness(0.6)',
                 }}
               />
             </div>
             <span className="relative">Menu</span>
           </button>
         </div>
               </div>
      </div>
    );
  };

export default PatternMemoryGame;
