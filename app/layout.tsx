import ThemeRegistry from "@/components/ThemeRegistry";
import { AppBar, Toolbar, Typography, Container, Box } from "@mui/material";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";

export const metadata = {
  title: "Smart Nutrition Analyzer",
  description: "AI-powered health and nutrition assistant",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ThemeRegistry options={{ key: "mui" }}>
          <Box sx={{ flexGrow: 1, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
            <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <Container maxWidth="lg">
                <Toolbar disableGutters>
                  <LocalHospitalIcon sx={{ display: { xs: "none", md: "flex" }, mr: 1, color: "primary.main" }} />
                  <Typography
                    variant="h6"
                    noWrap
                    component="a"
                    href="/"
                    sx={{
                      mr: 2,
                      display: { xs: "none", md: "flex" },
                      fontFamily: "monospace",
                      fontWeight: 700,
                      letterSpacing: ".1rem",
                      color: "inherit",
                      textDecoration: "none",
                    }}
                  >
                    HEALTH.AI
                  </Typography>
                </Toolbar>
              </Container>
            </AppBar>
            
            <Container component="main" maxWidth="lg" sx={{ mt: 4, mb: 4, flexGrow: 1 }}>
              {children}
            </Container>

            <Box component="footer" sx={{ py: 3, px: 2, mt: "auto", backgroundColor: "rgba(0,0,0,0.2)" }}>
              <Container maxWidth="sm">
                <Typography variant="body2" color="text.secondary" align="center">
                  {"Made with ❤️ for healthy living | Powered by Google Gemini AI"}
                </Typography>
              </Container>
            </Box>
          </Box>
        </ThemeRegistry>
      </body>
    </html>
  );
}
