import {
  Button,
  Container,
  Typography,
  Stack,
} from "@mui/material";

import { useAuth } from "../../context/AuthContext";

function HomePage() {
  const {
    user,
    isAuthenticated,
    isLoading,
    logout,
  } = useAuth();

  if (isLoading) {
    return (
      <Container sx={{ py: 5 }}>
        <Typography>
          Checking authentication...
        </Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 5 }}>
      <Stack spacing={2}>
        <Typography variant="h4">
          Martify Authentication Test
        </Typography>

        {isAuthenticated ? (
          <>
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
              color="error"
              onClick={logout}
            >
              Logout
            </Button>
          </>
        ) : (
          <Typography>
            You are not logged in.
          </Typography>
        )}
      </Stack>
    </Container>
  );
}

export default HomePage;