import { Button, Container, Typography } from "@mui/material";

function App() {
  return (
    <Container sx={{ py: 5 }}>
      <Typography variant="h4" gutterBottom>
        Welcome to Martify
      </Typography>

      <Typography variant="body1" gutterBottom>
        Your e-commerce platform.
      </Typography>

      <Button variant="contained" color="primary">
        Get Started
      </Button>

      <Button
        variant="contained"
        color="secondary"
        sx={{ ml: 2 }}
      >
        Explore
      </Button>
    </Container>
  );
}

export default App;