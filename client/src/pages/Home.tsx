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

const DEFAULT_TEXT = `The objective of this task is to design and implement a frontend-only solution that synchronizes Text-to-Speech (TTS) audio playback with real-time text highlighting in the user interface. This application allows users to read along as the text is spoken, enhancing accessibility and comprehension. 

Choose from our supported Indian languages: Hindi, Gujarati, Marathi, Tamil, and Telugu. The text will automatically translate and read aloud in your chosen language.`;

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
        
        // Mandatory Indian languages Priority
        const mandatoryLangs = ['hi-IN', 'gu-IN', 'mr-IN', 'ta-IN', 'te-IN'];
        const preferred = availableVoices.find(v => mandatoryLangs.some(lang => v.lang.includes(lang)))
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

  const translateText = async (targetLang: string) => {
    if (!text.trim()) return;
    
    const langMap: Record<string, string> = {
      'hi-IN': 'hi',
      'gu-IN': 'gu',
      'mr-IN': 'mr',
      'ta-IN': 'ta',
      'te-IN': 'te'
    };

    const target = langMap[targetLang];
    if (!target) return; // Don't translate if not one of the mandatory ones
    
    setIsTranslating(true);
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(text)}`;
      const response = await fetch(url);
      const data = await response.json();
      
      const translatedText = data[0].map((x: any) => x[0]).join('');
      setText(translatedText);
    } catch (err) {
      console.error("Translation error", err);
      setError("Fallback: Voice selected but translation failed. Playing current text.");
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
      setError("Voice unavailable. Please try another browser or device.");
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
      // Graceful fallback message
      setError("Voice playback error. This can happen on some mobile browsers. Try another voice.");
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
      handlePlay();
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Header />
      
      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 6 } }}>
        <Fade in timeout={800}>
          <Box>
            <Box mb={6} textAlign="center">
              <Typography variant="h2" component="h1" gutterBottom sx={{ 
                fontWeight: 900,
                background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', 
                backgroundClip: 'text', 
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.04em',
                fontSize: { xs: '2.5rem', md: '4rem' }
              }}>
                SyncSpeak
              </Typography>
              <Typography variant="h6" color="text.secondary" sx={{ mx: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, fontWeight: 400 }}>
                Multilingual Text-to-Speech for Rural Knowledge Dissemination
                {isTranslating && <CircularProgress size={24} thickness={5} />}
              </Typography>
            </Box>

            <Grid container spacing={4} alignItems="stretch">
              {/* Input Section - Wider and more prominent */}
              <Grid item xs={12}>
                <Paper elevation={0} sx={{ 
                  p: 4, 
                  borderRadius: 4, 
                  border: '1px solid', 
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  position: 'relative',
                  transition: 'box-shadow 0.3s ease',
                  '&:focus-within': {
                    boxShadow: '0 0 0 2px rgba(124, 58, 237, 0.2)',
                    borderColor: 'primary.main'
                  }
                }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h5" fontWeight={800} color="primary">
                      Source Content
                    </Typography>
                    {isTranslating && (
                      <Typography variant="caption" color="primary" sx={{ fontStyle: 'italic' }}>
                        Translating...
                      </Typography>
                    )}
                  </Stack>
                  <TextField
                    fullWidth
                    multiline
                    rows={8}
                    placeholder="Type or paste your text here to begin..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    variant="standard"
                    disabled={isTranslating}
                    InputProps={{
                      disableUnderline: true,
                      sx: { 
                        fontSize: { xs: '1.1rem', md: '1.4rem' },
                        lineHeight: 1.6,
                        fontFamily: 'inherit',
                        fontWeight: 400
                      }
                    }}
                  />
                  {isTranslating && (
                    <Box sx={{ 
                      position: 'absolute', 
                      inset: 0, 
                      bgcolor: 'rgba(255,255,255,0.6)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      borderRadius: 4,
                      zIndex: 10,
                      backdropFilter: 'blur(2px)'
                    }}>
                      <CircularProgress size={60} thickness={4} />
                    </Box>
                  )}
                </Paper>
              </Grid>

              {/* Controls and Highlighting Side by Side on Desktop */}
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
                  onRateChange={handleRateChange}
                  text={text}
                  onTextChange={setText}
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
          severity="warning" 
          variant="filled"
          sx={{ width: '100%', borderRadius: '12px', fontWeight: 600 }}
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}
