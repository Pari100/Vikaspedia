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
  Tooltip,
  Paper,
  SelectChangeEvent
} from '@mui/material';
import { 
  PlayArrowRounded, 
  PauseRounded, 
  StopRounded, 
  SpeedRounded,
  RecordVoiceOverRounded
} from '@mui/icons-material';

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
  onRateChange
}: ControlsProps) {
  
  const handleVoiceChange = (event: SelectChangeEvent) => {
    const voiceName = event.target.value;
    const voice = voices.find(v => v.name === voiceName) || null;
    onVoiceChange(voice);
  };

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
        {/* Playback Controls */}
        <Box display="flex" gap={2} flexWrap="wrap">
          {showPlay && (
            <Button
              variant="contained"
              color="primary"
              size="large"
              startIcon={<PlayArrowRounded />}
              onClick={onPlay}
              disabled={voices.length === 0}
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

        {/* Settings Row */}
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} alignItems="flex-start">
          
          {/* Voice Selector */}
          <FormControl fullWidth variant="outlined" sx={{ flex: 2 }}>
            <InputLabel id="voice-select-label">Voice</InputLabel>
            <Select
              labelId="voice-select-label"
              value={selectedVoice?.name || ''}
              onChange={handleVoiceChange}
              label="Voice"
              startAdornment={<RecordVoiceOverRounded sx={{ mr: 1, color: 'text.secondary' }} />}
              sx={{ borderRadius: '12px' }}
            >
              {voices.map((voice) => (
                <MenuItem key={voice.name} value={voice.name}>
                  {voice.name} ({voice.lang})
                </MenuItem>
              ))}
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
