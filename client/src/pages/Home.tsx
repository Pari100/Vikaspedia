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
  Stack,
  CircularProgress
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
  const [isTranslating, setIsTranslating] = useState(false);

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

  const translateText = async (targetLang: string) => {
    if (!text.trim()) return;
    
    // Map speech lang codes to Google Translate lang codes
    const langMap: Record<string, string> = {
      'hi-IN': 'hi',
      'gu-IN': 'gu',
      'mr-IN': 'mr',
      'ta-IN': 'ta',
      'te-IN': 'te',
      'en-IN': 'en',
      'en-US': 'en',
      'en-GB': 'en'
    };

    const target = langMap[targetLang] || targetLang.split('-')[0];
    
    setIsTranslating(true);
    try {
      // Using the free Google Translate API endpoint (unofficial but works for demo/small projects)
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(text)}`;
      const response = await fetch(url);
      const data = await response.json();
      
      const translatedText = data[0].map((x: any) => x[0]).join('');
      setText(translatedText);
    } catch (err) {
      console.error("Translation error", err);
      setError("Failed to translate text. Keeping original version.");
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
                <Typography variant="subtitle1" color="text.secondary" sx={{ mx: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                  Synchronized Text-to-Speech for Indian Languages.
                  {isTranslating && <CircularProgress size={20} />}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={5}>
              <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', position: 'relative' }}>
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
                  disabled={isTranslating}
                  sx={{ 
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      backgroundColor: 'rgba(0,0,0,0.01)'
                    }
                  }}
                />
                {isTranslating && (
                  <Box sx={{ 
                    position: 'absolute', 
                    top: 0, 
                    left: 0, 
                    right: 0, 
                    bottom: 0, 
                    bgcolor: 'rgba(255,255,255,0.5)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    borderRadius: 3,
                    zIndex: 1
                  }}>
                    <CircularProgress />
                  </Box>
                )}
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
                  onVoiceChange={handleVoiceChange}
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
