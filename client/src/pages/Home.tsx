import { useState, useEffect, useRef } from 'react';
import { 
  Box, 
  Container, 
  Grid, 
  Typography, 
  Fade,
  useTheme,
  Alert,
  Snackbar
} from '@mui/material';
import Header from '@/components/Header';
import Controls from '@/components/Controls';
import TextDisplay from '@/components/TextDisplay';
import { useSettings } from '@/hooks/use-settings';

const DEFAULT_TEXT = `The objective of this task is to design and implement a frontend-only solution that synchronizes Text-to-Speech (TTS) audio playback with real-time text highlighting in the user interface. This application allows users to read along as the text is spoken, enhancing accessibility and comprehension. 

Key features include playback controls (Play, Pause, Resume, Stop), adjustable reading speed, and the ability to select different voices. The synchronization logic relies on the browser's native SpeechSynthesis API, utilizing the 'boundary' event to track the current character position and highlight the corresponding word in real-time.`;

export default function Home() {
  const theme = useTheme();
  
  // State
  const [text, setText] = useState(DEFAULT_TEXT);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [rate, setRate] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [charIndex, setCharIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  // References
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize Voices
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
        
        // Try to find a good default voice (English or Indian accent preferred based on requirements)
        const preferred = availableVoices.find(v => v.lang.includes('IN') && v.lang.includes('en')) 
                       || availableVoices.find(v => v.name.includes('Google') && v.lang.includes('en'))
                       || availableVoices[0];
                       
        setSelectedVoice(preferred);
      }
    };

    loadVoices();
    
    // Some browsers load voices asynchronously
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handlePlay = () => {
    if (!selectedVoice) {
      setError("Please select a voice first.");
      return;
    }

    // Cancel any current speaking
    window.speechSynthesis.cancel();
    setCharIndex(-1);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = selectedVoice;
    utterance.rate = rate;
    
    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCharIndex(-1);
    };
    
    utterance.onerror = (event) => {
      console.error("Speech synthesis error", event);
      setIsPlaying(false);
      setIsPaused(false);
      setError("An error occurred during playback.");
    };

    utterance.onpause = () => {
      setIsPaused(true);
    };

    utterance.onresume = () => {
      setIsPaused(false);
    };

    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        setCharIndex(event.charIndex);
      }
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handlePause = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
    }
  };

  const handleResume = () => {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setCharIndex(-1);
  };

  const handleRateChange = (newRate: number) => {
    setRate(newRate);
    // Note: Changing rate dynamically while speaking requires restarting the utterance in Web Speech API
    // For a smoother UX, we only update the state here. If playing, user has to restart or we could auto-restart.
    if (isPlaying && !isPaused) {
        // Optional: auto-restart logic could go here, but it can be jarring.
        // Let's just let the user know via UI or just update state for next play.
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Header />
      
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Fade in timeout={800}>
          <Grid container spacing={4}>
            <Grid item xs={12} md={12}>
              <Box mb={4} textAlign="center">
                <Typography variant="h3" component="h1" gutterBottom sx={{ background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Text to Speech
                </Typography>
                <Typography variant="subtitle1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
                  Experience seamless reading with synchronized highlighting. Choose your preferred voice and speed.
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Controls 
                isPlaying={isPlaying}
                isPaused={isPaused}
                onPlay={handlePlay}
                onPause={handlePause}
                onResume={handleResume}
                onStop={handleStop}
                voices={voices}
                selectedVoice={selectedVoice}
                onVoiceChange={setSelectedVoice}
                rate={rate}
                onRateChange={handleRateChange}
              />
            </Grid>

            <Grid item xs={12}>
              <TextDisplay 
                text={text} 
                activeCharIndex={charIndex} 
              />
            </Grid>
          </Grid>
        </Fade>
      </Container>

      <Snackbar 
        open={!!error} 
        autoHideDuration={6000} 
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}
