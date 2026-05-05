import CloudUploadRoundedIcon from "@mui/icons-material/CloudUploadRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  Alert,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUploadMode } from "../features/dashboardSlice";
import { useUploadDatasetMutation } from "../services/api";

function UploadCard() {
  const dispatch = useDispatch();
  const inputRef = useRef(null);
  const uploadMode = useSelector((state) => state.dashboard.uploadMode);
  const [selectedFile, setSelectedFile] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [uploadDataset, { isLoading }] = useUploadDatasetMutation();

  const handleFileSelection = (event) => {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);
    setFeedback(null);
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      setFeedback({
        severity: "warning",
        message: "Choose a CSV or XLSX file before importing.",
      });
      return;
    }

    try {
      const response = await uploadDataset({
        file: selectedFile,
        mode: uploadMode,
      }).unwrap();

      setFeedback({
        severity: "success",
        message: `${response.meta.importedProducts} products imported from ${response.meta.sourceFileName}.`,
      });
      setSelectedFile(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (error) {
      setFeedback({
        severity: "error",
        message: error?.data?.message || "Import failed. Please check the file format and try again.",
      });
    }
  };

  return (
    <Paper sx={{ p: 3, height: "100%" }}>
      <Stack spacing={2.5}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <Stack spacing={0.75}>
            <Typography variant="h6">Import Sales & Review Data</Typography>
            <Typography variant="body2" color="text.secondary">
              Upload CSV or Excel data and refresh the dashboard instantly.
            </Typography>
          </Stack>
          <CloudUploadRoundedIcon color="primary" />
        </Stack>

        <TextField
          select
          label="Import Mode"
          value={uploadMode}
          onChange={(event) => dispatch(setUploadMode(event.target.value))}
        >
          <MenuItem value="replace">Replace current dataset</MenuItem>
          <MenuItem value="append">Append to current dataset</MenuItem>
        </TextField>

        <Button component="label" variant="outlined">
          {selectedFile ? selectedFile.name : "Choose CSV / Excel File"}
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx"
            hidden
            onChange={handleFileSelection}
          />
        </Button>

        <Button onClick={handleSubmit} variant="contained" disabled={isLoading}>
          {isLoading ? "Importing..." : "Upload & Process"}
        </Button>

        <Stack direction="row" spacing={1} alignItems="flex-start">
          <InfoOutlinedIcon fontSize="small" color="secondary" sx={{ mt: 0.15 }} />
          <Typography variant="body2" color="text.secondary">
            Flexible header mapping is supported for fields like product name, category, price,
            rating, review count, and review text.
          </Typography>
        </Stack>

        {feedback ? <Alert severity={feedback.severity}>{feedback.message}</Alert> : null}
      </Stack>
    </Paper>
  );
}

export default UploadCard;
