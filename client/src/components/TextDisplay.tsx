import { Box, Paper, Typography } from '@mui/material';
import { useMemo, useEffect, useRef } from 'react';

interface TextDisplayProps {
  text: string;
  activeCharIndex: number;
}

export default function TextDisplay({ text, activeCharIndex }: TextDisplayProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Create a mapping of words and their character indices
  const words = useMemo(() => {
    const result: { word: string; start: number; end: number }[] = [];
    
    // Improved regex to handle multilingual word boundaries
    // We match any non-whitespace sequence as a word
    const regex = /\S+/gu;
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

  // Find the active word based on the charIndex from onboundary event
  const activeWordIndex = useMemo(() => {
    if (activeCharIndex < 0) return -1;
    
    // The onboundary charIndex is typically the start of the word.
    // However, different browsers/languages might be slightly off.
    // We find the word that contains this index or starts at it.
    return words.findIndex(w => activeCharIndex >= w.start && activeCharIndex < w.end);
  }, [words, activeCharIndex]);

  // Auto-scroll logic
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
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        border: '1px solid',
        borderColor: 'primary.light',
        lineHeight: 1.8,
        position: 'relative'
      }}
      ref={scrollRef}
    >
      <Typography variant="h6" color="primary" sx={{ mb: 2, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.75rem' }}>
        Reader View
      </Typography>
      
      <Box sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {/* We reconstruct the text with word spans to allow highlighting while preserving whitespace */}
        {text.split(/(\s+)/gu).map((part, index) => {
          // Calculate start offset for this segment
          const prevParts = text.split(/(\s+)/gu).slice(0, index).join('');
          const startOffset = prevParts.length;
          
          if (/^\s+$/u.test(part)) {
            return <span key={index}>{part}</span>;
          }

          // Find if this specific word is active
          const wordIdx = words.findIndex(w => w.start === startOffset);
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
                transition: 'all 0.1s ease',
                color: isActive ? 'white' : 'text.primary',
                backgroundColor: isActive ? 'primary.main' : 'transparent',
                fontWeight: isActive ? 700 : 400,
                borderRadius: '4px',
                px: isActive ? 0.6 : 0,
                boxShadow: isActive ? '0 4px 12px rgba(124, 58, 237, 0.4)' : 'none',
                position: 'relative',
                zIndex: isActive ? 1 : 0,
                // Ensure proper spacing for multi-language text
                display: 'inline-block',
                verticalAlign: 'baseline'
              }}
            >
              {part}
            </Typography>
          );
        })}
        {text.length === 0 && (
          <Typography color="text.secondary" sx={{ fontStyle: 'italic' }}>
            Text will appear here...
          </Typography>
        )}
      </Box>
    </Paper>
  );
}
