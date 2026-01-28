import { useState, useEffect, useRef } from 'react';
import { 
  Box, 
  Container, 
  Grid, 
  Typography, 
  Fade,
  useTheme,
  Alert,
  Snackbar,
  TextField,
  Paper,
  Stack
} from '@mui/material';
import Header from '@/components/Header';
import Controls from '@/components/Controls';
import TextDisplay from '@/components/TextDisplay';

const DEFAULT_TEXT = `The objective of this task is to design and implement a frontend-only solution that synchronizes Text-to-Speech (TTS) audio playback with real-time text highlighting in the user interface. This application allows users to read along as the text is spoken, enhancing accessibility and comprehension. 

You can now paste your own text, upload a .txt file, and choose from various Indian language voices like Hindi, Gujarati, Marathi, Tamil, and Telugu.`;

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
        
        // Priority for Indian languages
        const indianLangs = ['hi-IN', 'gu-IN', 'mr-IN', 'ta-IN', 'te-IN'];
        const preferred = availableVoices.find(v => indianLangs.some(lang => v.lang.includes(lang)))
                       || availableVoices.find(v => v.lang.includes('IN')) 
                       || availableVoices.find(v => v.lang.includes('en'))
                       || availableVoices[0];
                       
        setSelectedVoice(preferred);
      }
    };

    loadVoices();
    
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

    if (!text.trim()) {
      setError("Please enter some text to read.");
      return;
    }

    window.speechSynthesis.cancel();
    setCharIndex(-1);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = selectedVoice;
    utterance.rate = rate;
    utterance.lang = selectedVoice.lang; // Explicitly set language
    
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
      setError("An error occurred during playback. Please try a different voice.");
    };

    utterance.onpause = () => setIsPaused(true);
    utterance.onresume = () => setIsPaused(false);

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
    if (isPlaying) {
      // Re-trigger play with new rate if currently playing
      handlePlay();
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Header />
      
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Fade in timeout={800}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Box mb={4} textAlign="center">
                <Typography variant="h3" component="h1" gutterBottom sx={{ 
                  fontWeight: 800,
                  background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', 
                  backgroundClip: 'text', 
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '-0.02em'
                }}>
                  SyncSpeak
                </Typography>
                <Typography variant="subtitle1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
                  Synchronized Text-to-Speech for Indian Languages. Paste text, upload files, and experience real-time highlighting.
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={5}>
              <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h6" gutterBottom fontWeight={700}>
                  Input Text
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={12}
                  placeholder="Paste your text here or upload a file..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  variant="outlined"
                  sx={{ 
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      backgroundColor: 'rgba(0,0,0,0.01)'
                    }
                  }}
                />
              </Paper>
            </Grid>

            <Grid item xs={12} md={7}>
              <Stack spacing={3}>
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
                  text={text}
                  onTextChange={setText}
                />

                <TextDisplay 
                  text={text} 
                  activeCharIndex={charIndex} 
                />
              </Stack>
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
        <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%', borderRadius: '12px' }}>
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}
