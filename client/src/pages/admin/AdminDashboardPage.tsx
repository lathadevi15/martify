import { Container, Paper, Typography } from "@mui/material";

import { useAuth } from "../../context/AuthContext";
import { useState } from "react";
import { Button } from "@mui/material";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";

function AdminDashboardPage() {
  const [apiResult, setApiResult] = useState("");
  const { user, logout } = useAuth();
const navigate = useNavigate();

  const testAuthRequest = async () => {
  try {
    setApiResult("Requesting...");

    const response = await api.get("/auth/me");

    setApiResult(
      `Success! Authenticated user: ${response.data.data.user.email}`
    );
  } catch (error) {
    setApiResult("API request failed. Check the Network tab.");
    console.error("Auth test failed:", error);
  }
};
const handleLogout = async () => {
  try {
    await logout();
    navigate("/login", { replace: true });
  } catch (error) {
    console.error("Logout failed:", error);
  }
};

  return (
    <Container sx={{ py: 5 }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" sx={{ mb: 2 }}>
          Admin Dashboard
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
        <Button
  variant="contained"
  onClick={testAuthRequest}
  sx={{ mt: 3 }}
>
  Test Auth API
</Button>
<Button
  variant="outlined"
  color="error"
  onClick={handleLogout}
  sx={{ mt: 2 }}
>
  Logout
</Button>
<Typography sx={{ mt: 2 }}>
  {apiResult}
</Typography>
      </Paper>
    </Container>
  );
}

export default AdminDashboardPage;