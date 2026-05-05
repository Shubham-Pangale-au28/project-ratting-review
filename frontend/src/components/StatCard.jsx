import { Paper, Stack, Typography } from "@mui/material";

function StatCard({ label, value, helper }) {
  return (
    <Paper sx={{ p: 3, height: "100%" }}>
      <Stack spacing={1}>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h4">{value}</Typography>
        <Typography variant="body2" color="text.secondary">
          {helper}
        </Typography>
      </Stack>
    </Paper>
  );
}

export default StatCard;
