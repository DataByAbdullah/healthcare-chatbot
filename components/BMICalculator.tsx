"use client";

import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
  Alert,
  CircularProgress,
} from "@mui/material";
import ReactMarkdown from "react-markdown";

// SVG Gauge Component
const BMIGauge = ({ bmi }: { bmi: number }) => {
  const radius = 90;
  const stroke = 15;
  const normalizedBMI = Math.min(Math.max(bmi, 10), 45); // Clamp between 10 and 45
  const percentage = (normalizedBMI - 10) / (45 - 10); // 0 to 1
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage * circumference) / 2; // Semi-circle

  // Color logic
  let color = "#32CD32"; // Normal
  if (bmi < 18.5) color = "#FFD700"; // Underweight
  if (bmi >= 25) color = "#FFA500"; // Overweight
  if (bmi >= 30) color = "#FF6347"; // Obese

  return (
    <Box sx={{ position: "relative", display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
      <svg height="200" width="200" viewBox="0 0 200 120">
        <path
          d="M10,100 A90,90 0 0,1 190,100"
          fill="none"
          stroke="#e0e0e0"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d="M10,100 A90,90 0 0,1 190,100"
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference} // Full circle
          strokeDashoffset={circumference / 2 + (circumference / 2) * (1 - percentage)} // Animate this
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
        <text x="100" y="90" textAnchor="middle" fontSize="24" fill="currentColor" fontWeight="bold">
          {bmi}
        </text>
        <text x="100" y="110" textAnchor="middle" fontSize="14" fill="#666">
          BMI
        </text>
      </svg>
    </Box>
  );
};

export default function BMICalculator() {
  const [unitSystem, setUnitSystem] = useState(0); // 0 = Imperial, 1 = Metric
  const [age, setAge] = useState<number>(25);
  const [gender, setGender] = useState("Male");
  
  // Imperial
  const [heightFt, setHeightFt] = useState<number>(5);
  const [heightIn, setHeightIn] = useState<number>(7);
  const [weightLbs, setWeightLbs] = useState<number>(154);

  // Metric
  const [heightCm, setHeightCm] = useState<number>(170);
  const [weightKg, setWeightKg] = useState<number>(70);

  const [result, setResult] = useState<{
    bmi: number;
    category: string;
    idealMin: number;
    idealMax: number;
  } | null>(null);

  const [advice, setAdvice] = useState<string | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [adviceError, setAdviceError] = useState<string | null>(null);

  const calculateBMI = () => {
    let bmiVal = 0;
    let heightM = 0;

    if (unitSystem === 0) {
      // Imperial
      const totalInches = heightFt * 12 + heightIn;
      bmiVal = (weightLbs / (totalInches ** 2)) * 703;
      heightM = totalInches * 0.0254;
    } else {
      // Metric
      heightM = heightCm / 100;
      bmiVal = weightKg / (heightM ** 2);
    }

    const bmi = parseFloat(bmiVal.toFixed(2));
    
    // Category
    let category = "Normal";
    if (bmi < 18.5) category = "Underweight";
    else if (bmi < 25) category = "Normal";
    else if (bmi < 30) category = "Overweight";
    else category = "Obese";

    // Ideal Weight
    const idealMin = parseFloat((18.5 * (heightM ** 2)).toFixed(1));
    const idealMax = parseFloat((24.9 * (heightM ** 2)).toFixed(1));

    setResult({ bmi, category, idealMin, idealMax });
    setAdvice(null); // Reset advice on new calculation
  };

  const getHealthAdvice = async () => {
    if (!result) return;
    setLoadingAdvice(true);
    setAdviceError(null);

    const bmiData = {
      bmi: result.bmi,
      category: result.category,
      weight: unitSystem === 0 ? `${weightLbs} lbs` : `${weightKg} kg`,
      ideal_min: result.idealMin,
      ideal_max: result.idealMax,
      unit: unitSystem === 0 ? "kg" : "kg", // Note: Ideal weight formula returns kg usually, but let's assume converted if needed. 
      // Actually, my ideal weight formula returns kg. Let's convert for display if Imperial.
      age,
      gender,
    };
    
    // Convert ideal weight to lbs if imperial for the prompt
    if (unitSystem === 0) {
        bmiData.ideal_min = parseFloat((bmiData.ideal_min * 2.20462).toFixed(1));
        bmiData.ideal_max = parseFloat((bmiData.ideal_max * 2.20462).toFixed(1));
        bmiData.unit = "lbs";
    }

    try {
      const response = await fetch("/api/health-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bmiData }),
      });
      const contentType = response.headers.get("content-type") || "";
      let data: any = {};
      if (contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        if (!response.ok) throw new Error(text || "Server returned an invalid response");
        setAdvice(text);
        return;
      }
      if (!response.ok) throw new Error(data.error || "Failed to get advice");
      setAdvice(data.result);
    } catch (error: any) {
      setAdviceError(error?.message || "An error occurred");
    } finally {
      setLoadingAdvice(false);
    }
  };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Enter Your Details
            </Typography>
            
            <Tabs
              value={unitSystem}
              onChange={(_, v) => setUnitSystem(v)}
              variant="fullWidth"
              sx={{ mb: 3 }}
            >
              <Tab label="Imperial (US)" />
              <Tab label="Metric" />
            </Tabs>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  label="Age"
                  type="number"
                  fullWidth
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Gender</InputLabel>
                  <Select
                    value={gender}
                    label="Gender"
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {unitSystem === 0 ? (
                <>
                  <Grid item xs={6}>
                    <TextField
                      label="Height (ft)"
                      type="number"
                      fullWidth
                      value={heightFt}
                      onChange={(e) => setHeightFt(Number(e.target.value))}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      label="Height (in)"
                      type="number"
                      fullWidth
                      value={heightIn}
                      onChange={(e) => setHeightIn(Number(e.target.value))}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Weight (lbs)"
                      type="number"
                      fullWidth
                      value={weightLbs}
                      onChange={(e) => setWeightLbs(Number(e.target.value))}
                    />
                  </Grid>
                </>
              ) : (
                <>
                  <Grid item xs={6}>
                    <TextField
                      label="Height (cm)"
                      type="number"
                      fullWidth
                      value={heightCm}
                      onChange={(e) => setHeightCm(Number(e.target.value))}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      label="Weight (kg)"
                      type="number"
                      fullWidth
                      value={weightKg}
                      onChange={(e) => setWeightKg(Number(e.target.value))}
                    />
                  </Grid>
                </>
              )}

              <Grid item xs={12}>
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  onClick={calculateBMI}
                >
                  Calculate BMI
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        {result ? (
          <Card sx={{ height: "100%" }}>
            <CardContent sx={{ textAlign: "center" }}>
              <Typography variant="h6" gutterBottom>
                Your Result
              </Typography>
              
              <BMIGauge bmi={result.bmi} />
              
              <Typography variant="h4" color="primary" gutterBottom>
                {result.category}
              </Typography>
              
              <Box sx={{ my: 2, p: 2, bgcolor: "action.hover", borderRadius: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Ideal Weight Range
                </Typography>
                <Typography variant="h6">
                  {unitSystem === 0 
                    ? `${(result.idealMin * 2.20462).toFixed(1)} - ${(result.idealMax * 2.20462).toFixed(1)} lbs`
                    : `${result.idealMin} - ${result.idealMax} kg`
                  }
                </Typography>
              </Box>

              <Button
                variant="outlined"
                color="secondary"
                fullWidth
                onClick={getHealthAdvice}
                disabled={loadingAdvice}
              >
                {loadingAdvice ? <CircularProgress size={24} /> : "Get AI Health Advice"}
              </Button>

              {adviceError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {adviceError}
                </Alert>
              )}

              {advice && (
                <Box sx={{ mt: 3, textAlign: "left" }}>
                  <Typography variant="h6" gutterBottom>
                    AI Recommendation
                  </Typography>
                  <ReactMarkdown>{advice}</ReactMarkdown>
                </Box>
              )}
            </CardContent>
          </Card>
        ) : (
          <Box
            sx={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "background.paper",
              borderRadius: 2,
              minHeight: 300,
              opacity: 0.5,
            }}
          >
            <Typography variant="h6" color="text.secondary">
              Enter your details to see your BMI
            </Typography>
          </Box>
        )}
      </Grid>
    </Grid>
  );
}
