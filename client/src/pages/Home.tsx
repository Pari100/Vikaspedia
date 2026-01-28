import { useState, useEffect, useRef } from 'react';
import { 
  Box, 
  Container, 
  Grid, 
  Typography, 
  Fade,
  Alert,
  Snackbar,
  TextField,
  Paper,
  Stack,
  CircularProgress
} from '@mui/material';
import Header from '@/components/Header';
import Controls from '@/components/Controls';
import TextDisplay from '@/components/TextDisplay';

const DEFAULT_TEXT = `The objective of this task is to design and implement a frontend-only solution that synchronizes Text-to-Speech (TTS) audio playback with real-time text highlighting in the user interface. 

Select a language from the dropdown below. The text will automatically translate into that language and highlight each word as it is spoken. Support is available for Hindi, Gujarati, Marathi, Tamil, Telugu, and English.`;

export default function Home() {
  // State
  const [text, setText] = useState(DEFAULT_TEXT);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [rate, setRate] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [charIndex, setCharIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  // References
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize Voices
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
        
        // Match browser language or default to English/Indian
        const browserLang = navigator.language.split('-')[0];
        const matchedVoice = availableVoices.find(v => v.lang.startsWith(browserLang))
                         || availableVoices.find(v => v.lang.includes('hi-IN'))
                         || availableVoices.find(v => v.lang.includes('en-IN'))
                         || availableVoices.find(v => v.lang.includes('en'))
                         || availableVoices[0];
                       
        setSelectedVoice(matchedVoice);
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

  const translateText = async (targetLang: string) => {
    if (!text.trim()) return;
    
    const targetCode = targetLang.split('-')[0];
    
    setIsTranslating(true);
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetCode}&dt=t&q=${encodeURIComponent(text)}`;
      const response = await fetch(url);
      const data = await response.json();
      
      const translatedText = data[0].map((x: any) => x[0]).join('');
      setText(translatedText);
    } catch (err) {
      console.error("Translation error", err);
      setError("Translation service failed. Using current text.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleVoiceChange = (voice: SpeechSynthesisVoice | null) => {
    setSelectedVoice(voice);
    if (voice && text.trim()) {
      translateText(voice.lang);
    }
  };

  const handlePlay = () => {
    if (!selectedVoice) {
      setError("Voice synthesis not ready.");
      return;
    }

    if (!text.trim()) {
      setError("Please enter some text.");
      return;
    }

    window.speechSynthesis.cancel();
    // Use a small timeout to reset state cleanly
    setTimeout(() => {
      setCharIndex(-1);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = selectedVoice;
      utterance.rate = rate;
      utterance.lang = selectedVoice.lang;
      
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
        setError("Playback failed. Try another voice or refresh.");
      };

      utterance.onpause = () => setIsPaused(true);
      utterance.onresume = () => setIsPaused(false);

      utterance.onboundary = (event) => {
        if (event.name === 'word') {
          // Force state update to trigger re-render for highlighting
          setCharIndex(event.charIndex);
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }, 100);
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
      handlePlay();
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <Header />
      
      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 8 } }}>
        <Fade in timeout={800}>
          <Box>
            <Box mb={8} textAlign="center">
              <Typography variant="h1" gutterBottom sx={{ 
                fontWeight: 900,
                color: '#0f172a',
                letterSpacing: '-0.05em',
                fontSize: { xs: '3rem', md: '5rem' }
              }}>
                SyncSpeak
              </Typography>
              <Typography variant="h5" color="text.secondary" sx={{ mx: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, fontWeight: 500 }}>
                High-performance synchronized text-to-speech
                {isTranslating && <CircularProgress size={24} thickness={6} />}
              </Typography>
            </Box>

            <Grid container spacing={6}>
              <Grid item xs={12}>
                <Paper elevation={0} sx={{ 
                  p: 0, 
                  borderRadius: 6, 
                  border: '2px solid', 
                  borderColor: 'divider',
                  overflow: 'hidden',
                  bgcolor: 'white'
                }}>
                  <Box sx={{ p: 4, borderBottom: '1px solid', borderColor: 'divider', bgcolor: '#f1f5f9' }}>
                    <Typography variant="h5" fontWeight={900} color="#1e293b">
                      Editor
                    </Typography>
                  </Box>
                  <Box sx={{ p: 4, position: 'relative' }}>
                    <TextField
                      fullWidth
                      multiline
                      rows={6}
                      placeholder="Input text here..."
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      variant="standard"
                      disabled={isTranslating}
                      InputProps={{
                        disableUnderline: true,
                        sx: { 
                          fontSize: { xs: '1.2rem', md: '1.8rem' },
                          lineHeight: 1.5,
                          fontWeight: 500,
                          color: '#334155'
                        }
                      }}
                    />
                    {isTranslating && (
                      <Box sx={{ 
                        position: 'absolute', 
                        inset: 0, 
                        bgcolor: 'rgba(255,255,255,0.8)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        zIndex: 10,
                        backdropFilter: 'blur(4px)'
                      }}>
                        <CircularProgress size={80} thickness={5} />
                      </Box>
                    )}
                  </Box>
                </Paper>
              </Grid>

              <Grid item xs={12} lg={6}>
                <Controls 
                  isPlaying={isPlaying}
                  isPaused={isPaused}
                  onPlay={handlePlay}
                  onPause={handlePause}
                  onResume={handleResume}
                  onStop={handleStop}
                  voices={voices}
                  selectedVoice={selectedVoice}
                  onVoiceChange={handleVoiceChange}
                  rate={rate}
                  onTextChange={setText}
                  onRateChange={handleRateChange}
                  text={text}
                />
              </Grid>

              <Grid item xs={12} lg={6}>
                <TextDisplay 
                  text={text} 
                  activeCharIndex={charIndex} 
                />
              </Grid>
            </Grid>
          </Box>
        </Fade>
      </Container>

      <Snackbar 
        open={!!error} 
        autoHideDuration={6000} 
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setError(null)} 
          severity="error" 
          variant="filled"
          sx={{ width: '100%', borderRadius: 4, fontWeight: 700 }}
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}
