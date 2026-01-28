import { 
  Box, 
  Button, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  Slider, 
  Typography, 
  Stack,
  Paper,
  SelectChangeEvent,
  IconButton,
  Tooltip
} from '@mui/material';
import { 
  PlayArrowRounded, 
  PauseRounded, 
  StopRounded, 
  SpeedRounded,
  RecordVoiceOverRounded,
  ContentPasteRounded,
  ContentCopyRounded,
  FileUploadRounded,
  DeleteOutlineRounded
} from '@mui/icons-material';
import { useRef } from 'react';

interface ControlsProps {
  isPlaying: boolean;
  isPaused: boolean;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  voices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  onVoiceChange: (voice: SpeechSynthesisVoice | null) => void;
  rate: number;
  onRateChange: (rate: number) => void;
  text: string;
  onTextChange: (text: string) => void;
}

export default function Controls({
  isPlaying,
  isPaused,
  onPlay,
  onPause,
  onResume,
  onStop,
  voices,
  selectedVoice,
  onVoiceChange,
  rate,
  onRateChange,
  text,
  onTextChange
}: ControlsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleVoiceChange = (event: SelectChangeEvent) => {
    const voiceName = event.target.value;
    const voice = voices.find(v => v.name === voiceName) || null;
    onVoiceChange(voice);
  };

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      onTextChange(clipboardText);
    } catch (err) {
      console.error('Failed to read clipboard', err);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        onTextChange(content);
      };
      reader.readAsText(file);
    }
  };

  const handleClear = () => {
    onTextChange('');
  };

  // Supported languages: Hindi, Gujarati, Marathi, Tamil, Telugu, English
  const supportedLangs = ['hi-IN', 'gu-IN', 'mr-IN', 'ta-IN', 'te-IN', 'en-IN', 'en-US', 'en-GB'];
  
  // Filter and sort voices
  const finalVoices = voices
    .filter(v => supportedLangs.some(lang => v.lang.includes(lang.split('-')[0])))
    .sort((a, b) => {
      const aIsIndian = supportedLangs.slice(0, 5).some(lang => a.lang.includes(lang.split('-')[0]));
      const bIsIndian = supportedLangs.slice(0, 5).some(lang => b.lang.includes(lang.split('-')[0]));
      if (aIsIndian && !bIsIndian) return -1;
      if (!aIsIndian && bIsIndian) return 1;
      return a.name.localeCompare(b.name);
    });

  const showResume = isPlaying && isPaused;
  const showPause = isPlaying && !isPaused;
  const showPlay = !isPlaying;

  return (
    <Paper 
      elevation={0}
      sx={{ 
        p: 3, 
        mb: 3, 
        borderRadius: 3, 
        background: 'rgba(255, 255, 255, 0.7)',
        backdropFilter: 'blur(20px)',
        border: '1px solid',
        borderColor: 'divider'
      }}
    >
      <Stack spacing={4}>
        {/* Playback & Utility Controls */}
        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box display="flex" gap={2} flexWrap="wrap">
            {showPlay && (
              <Button
                variant="contained"
                color="primary"
                size="large"
                startIcon={<PlayArrowRounded />}
                onClick={onPlay}
                disabled={voices.length === 0 || !text.trim()}
                sx={{ px: 4, py: 1.5, borderRadius: '12px' }}
              >
                Start Reading
              </Button>
            )}

            {showResume && (
              <Button
                variant="contained"
                color="primary"
                size="large"
                startIcon={<PlayArrowRounded />}
                onClick={onResume}
                sx={{ px: 4, py: 1.5, borderRadius: '12px' }}
              >
                Resume
              </Button>
            )}

            {showPause && (
              <Button
                variant="outlined"
                color="primary"
                size="large"
                startIcon={<PauseRounded />}
                onClick={onPause}
                sx={{ px: 4, py: 1.5, borderRadius: '12px', borderWidth: 2 }}
              >
                Pause
              </Button>
            )}

            <Button
              variant="text"
              color="error"
              size="large"
              startIcon={<StopRounded />}
              onClick={onStop}
              disabled={!isPlaying}
              sx={{ px: 3, py: 1.5, borderRadius: '12px' }}
            >
              Stop
            </Button>
          </Box>

          <Box display="flex" gap={1}>
            <Tooltip title="Paste from Clipboard">
              <IconButton onClick={handlePaste} color="primary" sx={{ bgcolor: 'rgba(124, 58, 237, 0.05)' }}>
                <ContentPasteRounded />
              </IconButton>
            </Tooltip>
            <Tooltip title="Copy to Clipboard">
              <IconButton onClick={handleCopy} color="primary" sx={{ bgcolor: 'rgba(124, 58, 237, 0.05)' }} disabled={!text}>
                <ContentCopyRounded />
              </IconButton>
            </Tooltip>
            <Tooltip title="Upload Text File">
              <IconButton onClick={() => fileInputRef.current?.click()} color="primary" sx={{ bgcolor: 'rgba(124, 58, 237, 0.05)' }}>
                <FileUploadRounded />
              </IconButton>
            </Tooltip>
            <Tooltip title="Clear Text">
              <IconButton onClick={handleClear} color="error" sx={{ bgcolor: 'rgba(239, 68, 68, 0.05)' }} disabled={!text}>
                <DeleteOutlineRounded />
              </IconButton>
            </Tooltip>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              accept=".txt"
              onChange={handleFileUpload}
            />
          </Box>
        </Box>

        {/* Settings Row */}
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} alignItems="flex-start">
          
          {/* Voice Selector */}
          <FormControl fullWidth variant="outlined" sx={{ flex: 2 }}>
            <InputLabel id="voice-select-label">Select Voice (English / Indian Languages)</InputLabel>
            <Select
              labelId="voice-select-label"
              value={selectedVoice?.name || ''}
              onChange={handleVoiceChange}
              label="Select Voice (English / Indian Languages)"
              startAdornment={<RecordVoiceOverRounded sx={{ mr: 1, color: 'text.secondary' }} />}
              sx={{ borderRadius: '12px' }}
            >
              {finalVoices.map((voice) => {
                const isIndian = supportedLangs.slice(0, 5).some(lang => voice.lang.includes(lang.split('-')[0]));
                return (
                  <MenuItem key={voice.name} value={voice.name}>
                    <Box display="flex" justifyContent="space-between" width="100%">
                      <Typography>{voice.name}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ ml: 2, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {voice.lang} {isIndian ? '🇮🇳' : ''}
                      </Typography>
                    </Box>
                  </MenuItem>
                );
              })}
              {finalVoices.length === 0 && (
                <MenuItem disabled value="">
                  Loading voices...
                </MenuItem>
              )}
            </Select>
          </FormControl>

          {/* Speed Slider */}
          <Box sx={{ flex: 1, minWidth: { md: 200 }, width: '100%' }}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <SpeedRounded color="action" fontSize="small" />
              <Typography variant="body2" fontWeight={500} color="text.secondary">
                Speed: {rate}x
              </Typography>
            </Box>
            <Slider
              value={rate}
              min={0.5}
              max={2}
              step={0.1}
              onChange={(_, value) => onRateChange(value as number)}
              valueLabelDisplay="auto"
              marks={[
                { value: 0.5, label: '0.5x' },
                { value: 1, label: '1x' },
                { value: 1.5, label: '1.5x' },
                { value: 2, label: '2x' },
              ]}
              sx={{
                '& .MuiSlider-markLabel': { fontSize: '0.75rem' }
              }}
            />
          </Box>
        </Stack>
      </Stack>
    </Paper>
  );
}
