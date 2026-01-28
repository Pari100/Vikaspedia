import { AppBar, Toolbar, Typography, Box, Button, Container, useTheme, useMediaQuery } from '@mui/material';
import { VolumeUp, GitHub } from '@mui/icons-material';

export default function Header() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <AppBar 
      position="sticky" 
      elevation={0}
      sx={{ 
        backgroundColor: 'rgba(255, 255, 255, 0.8)', 
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ height: 72 }}>
          <Box display="flex" alignItems="center" gap={1.5} flexGrow={1}>
            <Box 
              sx={{ 
                width: 40, 
                height: 40, 
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: '0 4px 12px rgba(124, 58, 237, 0.2)'
              }}
            >
              <VolumeUp />
            </Box>
            <Typography 
              variant="h6" 
              component="h1" 
              sx={{ 
                color: 'text.primary',
                fontWeight: 700,
                letterSpacing: '-0.02em'
              }}
            >
              SyncSpeak
              <Typography 
                component="span" 
                variant="caption" 
                sx={{ 
                  ml: 1, 
                  px: 1, 
                  py: 0.5, 
                  bgcolor: 'primary.light', 
                  color: 'white',
                  borderRadius: '100px',
                  fontWeight: 600,
                  fontSize: '0.65rem'
                }}
              >
                BETA
              </Typography>
            </Typography>
          </Box>

          {!isMobile && (
            <Box display="flex" gap={2}>
              <Button 
                variant="outlined" 
                startIcon={<GitHub />}
                color="inherit"
                href="https://github.com"
                target="_blank"
                sx={{ 
                  borderRadius: '100px', 
                  borderColor: 'divider',
                  '&:hover': { borderColor: 'text.primary' }
                }}
              >
                GitHub
              </Button>
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
