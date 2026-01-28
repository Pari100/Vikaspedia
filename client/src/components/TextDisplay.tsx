import { Box, Paper, Typography } from '@mui/material';
import { useMemo, useEffect, useRef } from 'react';

interface TextDisplayProps {
  text: string;
  activeCharIndex: number;
}

export default function TextDisplay({ text, activeCharIndex }: TextDisplayProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const words = useMemo(() => {
    const result: { word: string; start: number; end: number }[] = [];
    let currentIndex = 0;
    
    // Split by any character that is not a word character or whitespace to preserve everything
    // but we need to match charIndex accurately.
    // The most reliable way is to iterate through the text or use a regex that matches non-spaces.
    const regex = /\S+/g;
    let match;

    while ((match = regex.exec(text)) !== null) {
      result.push({
        word: match[0],
        start: match.index,
        end: match.index + match[0].length
      });
    }
    
    return result;
  }, [text]);

  // Find the active word index for scrolling and display
  const activeWordIndex = useMemo(() => {
    if (activeCharIndex < 0) return -1;
    // We look for the word that contains this character index
    // SpeechSynthesis onboundary charIndex points to the start of the word
    return words.findIndex(w => activeCharIndex >= w.start && activeCharIndex < w.end);
  }, [words, activeCharIndex]);

  // Auto-scroll to active word
  useEffect(() => {
    if (activeWordIndex >= 0 && scrollRef.current) {
      const activeElement = scrollRef.current.querySelector(`[data-word-index="${activeWordIndex}"]`);
      if (activeElement) {
        activeElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }
    }
  }, [activeWordIndex]);

  return (
    <Paper 
      elevation={0}
      sx={{ 
        p: 4, 
        borderRadius: 4, 
        minHeight: 300,
        height: '100%',
        maxHeight: { lg: '500px' },
        overflowY: 'auto',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(10px)',
        border: '1px solid',
        borderColor: 'primary.light',
        lineHeight: 1.8,
        position: 'relative'
      }}
      ref={scrollRef}
    >
      <Typography variant="h6" color="primary" sx={{ mb: 2, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.75rem' }}>
        Live Text Sync
      </Typography>
      
      <Box sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {text.split(/(\s+)/).map((part, index) => {
          // Re-calculate global index for this part to match with words
          let startOffset = 0;
          const fullTextBefore = text.split(/(\s+)/).slice(0, index).join('');
          startOffset = fullTextBefore.length;
          
          const isWhitespace = /^\s+$/.test(part);
          if (isWhitespace) return <span key={index}>{part}</span>;

          const wordInfo = words.find(w => w.start === startOffset);
          const wordIdx = words.indexOf(wordInfo!);
          const isActive = activeWordIndex === wordIdx;
          
          return (
            <Typography
              component="span"
              key={index}
              data-word-index={wordIdx}
              sx={{
                display: 'inline',
                fontSize: { xs: '1.25rem', md: '1.6rem' },
                lineHeight: 1.6,
                fontFamily: 'inherit',
                transition: 'all 0.2s ease',
                color: isActive ? 'white' : 'text.primary',
                backgroundColor: isActive ? 'primary.main' : 'transparent',
                fontWeight: isActive ? 700 : 400,
                borderRadius: '4px',
                px: isActive ? 0.5 : 0,
                mx: isActive ? '2px' : 0,
                boxShadow: isActive ? '0 4px 12px rgba(124, 58, 237, 0.3)' : 'none',
                position: 'relative',
                zIndex: isActive ? 1 : 0,
                display: 'inline-block'
              }}
            >
              {part}
            </Typography>
          );
        })}
        {text.length === 0 && (
          <Typography color="text.secondary" sx={{ fontStyle: 'italic' }}>
            Enter some text to see the highlighting in action...
          </Typography>
        )}
      </Box>
    </Paper>
  );
}
