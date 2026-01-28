import { Box, Paper, Typography, Zoom } from '@mui/material';
import { useMemo } from 'react';

interface TextDisplayProps {
  text: string;
  activeCharIndex: number;
}

export default function TextDisplay({ text, activeCharIndex }: TextDisplayProps) {
  const words = useMemo(() => {
    const result: { word: string; start: number; end: number }[] = [];
    let currentIndex = 0;
    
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
        borderRadius: 4, 
        minHeight: 200,
        height: '100%',
        maxHeight: { lg: '400px' },
        overflowY: 'auto',
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
        backdropFilter: 'blur(10px)',
        border: '1px solid',
        borderColor: 'divider',
        lineHeight: 1.8,
        position: 'relative'
      }}
    >
      <Typography variant="h6" color="text.tertiary" sx={{ mb: 2, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.75rem' }}>
        Live Highlighting
      </Typography>
      
      <Box>
        {words.map((item, index) => {
          const isActive = activeCharIndex >= item.start && activeCharIndex < item.end;
          
          return (
            <Typography
              component="span"
              key={index}
              sx={{
                display: 'inline',
                fontSize: { xs: '1.25rem', md: '1.5rem' },
                lineHeight: 1.6,
                fontFamily: 'inherit',
                transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                color: isActive ? 'primary.main' : 'text.primary',
                backgroundColor: isActive ? 'rgba(124, 58, 237, 0.15)' : 'transparent',
                fontWeight: isActive ? 800 : 400,
                borderRadius: '6px',
                px: isActive ? 0.8 : 0,
                py: isActive ? 0.2 : 0,
                textDecoration: isActive ? 'underline' : 'none',
                textDecorationThickness: '3px',
                textUnderlineOffset: '4px',
                boxShadow: isActive ? '0 4px 12px rgba(124, 58, 237, 0.1)' : 'none',
                position: 'relative',
                zIndex: isActive ? 1 : 0
              }}
            >
              {item.word}
            </Typography>
          );
        })}
        {words.length === 0 && (
          <Typography color="text.tertiary" sx={{ fontStyle: 'italic' }}>
            Reading progress will appear here...
          </Typography>
        )}
      </Box>
    </Paper>
  );
}
