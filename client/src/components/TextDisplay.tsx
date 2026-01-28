import { Box, Paper, Typography } from '@mui/material';
import { useMemo } from 'react';

interface TextDisplayProps {
  text: string;
  activeCharIndex: number;
}

export default function TextDisplay({ text, activeCharIndex }: TextDisplayProps) {
  // We need to split text into words and render them as spans to allow highlighting.
  // This is a simple implementation. A robust one would need to handle punctuation better.
  const words = useMemo(() => {
    // Regex to split by whitespace but keep the whitespace attached or separate
    // Actually, simple split by space is easiest, but we lose accurate char index mapping if multiple spaces.
    // Better approach: regex to find all words and their indices.
    
    // For simplicity in this demo, we will render the whole text and overlay highlights or 
    // iterate through words and reconstruct.
    
    // Let's use a simpler approach: Split by spaces and reconstruct the index.
    const result: { word: string; start: number; end: number }[] = [];
    let currentIndex = 0;
    
    // Split by spaces, tabs, newlines using regex capturing delimiters
    const parts = text.split(/(\s+)/);
    
    parts.forEach((part) => {
      if (part.length > 0) {
        result.push({
          word: part,
          start: currentIndex,
          end: currentIndex + part.length
        });
        currentIndex += part.length;
      }
    });
    
    return result;
  }, [text]);

  return (
    <Paper 
      elevation={0}
      sx={{ 
        p: 4, 
        borderRadius: 3, 
        minHeight: 300,
        maxHeight: '60vh',
        overflowY: 'auto',
        backgroundColor: '#fff',
        border: '1px solid',
        borderColor: 'divider',
        lineHeight: 1.8,
        fontSize: '1.1rem',
        fontFamily: '"DM Sans", sans-serif',
        color: 'text.secondary'
      }}
    >
      {words.map((item, index) => {
        // Determine if this word is currently being spoken
        // The activeCharIndex is the index of the character being spoken provided by speech synth
        const isActive = activeCharIndex >= item.start && activeCharIndex < item.end;
        
        return (
          <Typography
            component="span"
            key={index}
            variant="body1"
            sx={{
              display: 'inline',
              fontSize: '1.25rem',
              lineHeight: 2,
              fontFamily: 'inherit',
              transition: 'all 0.2s',
              color: isActive ? 'primary.main' : 'inherit',
              backgroundColor: isActive ? 'rgba(124, 58, 237, 0.1)' : 'transparent',
              fontWeight: isActive ? 600 : 400,
              borderRadius: '4px',
              px: isActive ? 0.5 : 0,
              boxShadow: isActive ? '0 0 0 2px rgba(124, 58, 237, 0.1)' : 'none',
              transform: isActive ? 'scale(1.02)' : 'none',
            }}
          >
            {item.word}
          </Typography>
        );
      })}
    </Paper>
  );
}
