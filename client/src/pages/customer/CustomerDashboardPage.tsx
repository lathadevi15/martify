import { Container, Typography, Paper } from "@mui/material";

import { useAuth } from "../../context/AuthContext";

function CustomerDashboardPage() {
  const { user } = useAuth();

  return (
    <Container sx={{ py: 5 }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" sx={{ mb: 2 }}>
          Customer Dashboard
        </Typography>

        <Typography>
          Welcome, {user?.name}
        </Typography>

        <Typography>
          Email: {user?.email}
        </Typography>

        <Typography>
          Role: {user?.role}
        </Typography>
      </Paper>
    </Container>
  );
}

export default CustomerDashboardPage;