"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  Radio,
  RadioGroup,
  Typography,
  Alert,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ReactMarkdown from "react-markdown";

const ANALYSIS_TYPES = [
  "Complete Nutrition Profile",
  "Calories Only",
  "Macros (Protein, Fat, Carbs)",
  "Vitamins & Minerals",
  "Health Score",
];

const PROMPTS = {
  "Complete Nutrition Profile": `
    You are an expert nutritionist. Analyze the food image and provide comprehensive nutritional information in the following format:
    
    **TOTAL NUTRITIONAL SUMMARY:**
    - Total Calories: [number] kcal
    - Total Protein: [number] g
    - Total Fat: [number] g
    - Total Carbohydrates: [number] g
    - Total Fiber: [number] g
    - Total Sugar: [number] g
    
    **DETAILED BREAKDOWN:**
    For each food item visible:
    1. [Item name]
       - Calories: [number] kcal
       - Protein: [number] g
       - Fat: [number] g
       - Carbohydrates: [number] g
       - Fiber: [number] g
       - Key Vitamins/Minerals: [list]
    
    **HEALTH INSIGHTS:**
    - Is this meal balanced?
    - Health benefits
    - Any concerns or suggestions
    `,
  "Calories Only": `
    You are an expert in nutrition. Calculate the total calories and provide details:
    
    **TOTAL CALORIES:** [number] kcal
    
    **BREAKDOWN:**
    1. [item1] - [number] kcal
    2. [item2] - [number] kcal
    `,
  "Macros (Protein, Fat, Carbs)": `
    You are a nutrition expert. Focus on macronutrients:
    
    **MACRONUTRIENT SUMMARY:**
    - Total Protein: [number] g
    - Total Fat: [number] g
    - Total Carbohydrates: [number] g
    
    **DETAILED BREAKDOWN:**
    1. [item1]
       - Protein: [number] g
       - Fat: [number] g
       - Carbs: [number] g
    `,
  "Vitamins & Minerals": `
    You are a nutrition expert. Analyze vitamins and minerals:
    
    **KEY VITAMINS & MINERALS:**
    For each food item:
    1. [item1]
       - Vitamins: [list with amounts]
       - Minerals: [list with amounts]
       - Health benefits
    
    **NUTRITIONAL HIGHLIGHTS:**
    - Rich sources identified
    - Daily value percentage
    `,
  "Health Score": `
    You are a nutrition expert. Provide a health score and analysis:
    
    **HEALTH SCORE:** [X/10]
    
    **ANALYSIS:**
    - Nutritional balance score
    - Protein quality: [score/10]
    - Healthy fats: [score/10]
    - Fiber content: [score/10]
    - Vitamin density: [score/10]
    
    **RECOMMENDATIONS:**
    - What's good about this meal
    - What could be improved
    - Suggestions for better balance
    `,
};

export default function FoodAnalyzer() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analysisType, setAnalysisType] = useState(ANALYSIS_TYPES[0]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);

    // Convert image to base64 to avoid multipart issues on some environments
    const toBase64 = (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          // Strip the data URL prefix if present
          const base64 = result.split(",")[1] || result;
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

    try {
      const imageBase64 = await toBase64(image);
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64,
          mimeType: image.type,
          prompt: PROMPTS[analysisType as keyof typeof PROMPTS],
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      let data: any = {};
      if (contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        if (!response.ok) throw new Error(text || "Server returned an invalid response");
        setResult(text);
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze image");
      }

      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card sx={{ height: "100%" }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Analysis Options
            </Typography>
            <FormControl component="fieldset">
              <FormLabel component="legend">What to analyze?</FormLabel>
              <RadioGroup
                value={analysisType}
                onChange={(e) => setAnalysisType(e.target.value)}
              >
                {ANALYSIS_TYPES.map((type) => (
                  <FormControlLabel
                    key={type}
                    value={type}
                    control={<Radio />}
                    label={type}
                  />
                ))}
              </RadioGroup>
            </FormControl>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={8}>
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box
              sx={{
                border: "2px dashed #ccc",
                borderRadius: 2,
                p: 3,
                textAlign: "center",
                cursor: "pointer",
                "&:hover": { bgcolor: "action.hover" },
              }}
              component="label"
            >
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleImageChange}
              />
              <CloudUploadIcon sx={{ fontSize: 48, color: "text.secondary" }} />
              <Typography variant="body1" color="text.secondary">
                Click to upload food image
              </Typography>
            </Box>

            {preview && (
              <Box sx={{ mt: 2 }}>
                <CardMedia
                  component="img"
                  image={preview}
                  alt="Food preview"
                  sx={{ maxHeight: 300, objectFit: "contain", borderRadius: 1 }}
                />
              </Box>
            )}

            <Button
              variant="contained"
              fullWidth
              size="large"
              onClick={handleAnalyze}
              disabled={!image || loading}
              sx={{ mt: 3 }}
            >
              {loading ? <CircularProgress size={24} /> : "Analyze Nutrition"}
            </Button>
          </CardContent>
        </Card>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {result && (
          <Card>
            <CardContent>
              <Typography variant="h5" gutterBottom color="primary">
                Analysis Result
              </Typography>
              <Box sx={{ "& p": { mb: 1 } }}>
                <ReactMarkdown>{result}</ReactMarkdown>
              </Box>
            </CardContent>
          </Card>
        )}
      </Grid>
    </Grid>
  );
}
