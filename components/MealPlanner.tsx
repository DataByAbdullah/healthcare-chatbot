"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  TextField,
  Typography,
  Chip,
  OutlinedInput,
  SelectChangeEvent,
  Alert,
} from "@mui/material";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import ReactMarkdown from "react-markdown";

const DIETARY_PREFERENCES = [
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "Dairy-Free",
  "Keto",
  "Paleo",
  "Low-Carb",
  "High-Protein",
];

const MEAL_TYPES = ["Any", "Breakfast", "Lunch", "Dinner", "Snack"];

export default function MealPlanner() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [calories, setCalories] = useState<number[]>([300, 700]);
  const [protein, setProtein] = useState("Medium");
  const [carbs, setCarbs] = useState("Medium");
  const [fats, setFats] = useState("Medium");
  const [preferences, setPreferences] = useState<string[]>([]);
  const [mealType, setMealType] = useState("Any");

  const handlePreferencesChange = (event: SelectChangeEvent<typeof preferences>) => {
    const {
      target: { value },
    } = event;
    setPreferences(typeof value === "string" ? value.split(",") : value);
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    const dietaryText = preferences.length > 0 ? preferences.join(", ") : "No specific dietary restrictions";
    const calorieConstraint = `between ${calories[0]} and ${calories[1]}`;

    const prompt = `
    You are an expert nutritionist and meal planner. Create a detailed food/meal suggestion based on these requirements:

    **CALORIE REQUIREMENT:** ${calorieConstraint} kcal
    **PROTEIN LEVEL:** ${protein}
    **CARBOHYDRATES LEVEL:** ${carbs}
    **FATS LEVEL:** ${fats}
    **DIETARY PREFERENCES:** ${dietaryText}
    **MEAL TYPE:** ${mealType}

    Please provide:

    **SUGGESTED MEAL/FOOD:**
    - Name of the dish/meal
    - Brief description

    **COMPLETE NUTRITIONAL BREAKDOWN:**
    - Total Calories: [exact number] kcal
    - Protein: [exact number] g (${protein} level)
    - Carbohydrates: [exact number] g (${carbs} level)
    - Fats: [exact number] g (${fats} level)
    - Fiber: [exact number] g
    - Sugar: [exact number] g

    **INGREDIENT LIST:**
    List all ingredients with quantities

    **HEALTH SCORE:** [X/10]
    Provide a health score with breakdown:
    - Nutritional balance: [score/10]
    - Protein quality: [score/10]
    - Healthy fats: [score/10]
    - Fiber content: [score/10]
    - Micronutrient density: [score/10]

    **HEALTH BENEFITS:**
    List the key health benefits of this meal

    **PREPARATION TIPS:**
    Brief cooking/preparation suggestions

    **WHY THIS MEAL?**
    Explain why this meal fits the specified requirements perfectly.

    Make sure the meal strictly adheres to the calorie constraint of ${calorieConstraint} kcal and matches the specified macro levels.
    `;

    try {
      const response = await fetch("/api/meal-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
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
        throw new Error(data.error || "Failed to generate meal plan");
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
      <Grid item xs={12} md={5}>
        <Card sx={{ height: "100%" }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Customize Your Meal
            </Typography>
            
            <Box sx={{ mb: 3 }}>
              <Typography gutterBottom>Calorie Range (kcal)</Typography>
              <Slider
                value={calories}
                onChange={(_, newValue) => setCalories(newValue as number[])}
                valueLabelDisplay="auto"
                min={100}
                max={2000}
                step={50}
              />
              <Typography variant="body2" color="text.secondary">
                {calories[0]} - {calories[1]} kcal
              </Typography>
            </Box>

            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Protein</InputLabel>
                  <Select
                    value={protein}
                    label="Protein"
                    onChange={(e) => setProtein(e.target.value)}
                  >
                    <MenuItem value="Low">Low</MenuItem>
                    <MenuItem value="Medium">Medium</MenuItem>
                    <MenuItem value="High">High</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Carbs</InputLabel>
                  <Select
                    value={carbs}
                    label="Carbs"
                    onChange={(e) => setCarbs(e.target.value)}
                  >
                    <MenuItem value="Low">Low</MenuItem>
                    <MenuItem value="Medium">Medium</MenuItem>
                    <MenuItem value="High">High</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Fats</InputLabel>
                  <Select
                    value={fats}
                    label="Fats"
                    onChange={(e) => setFats(e.target.value)}
                  >
                    <MenuItem value="Low">Low</MenuItem>
                    <MenuItem value="Medium">Medium</MenuItem>
                    <MenuItem value="High">High</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Dietary Preferences</InputLabel>
              <Select
                multiple
                value={preferences}
                onChange={handlePreferencesChange}
                input={<OutlinedInput label="Dietary Preferences" />}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value} size="small" />
                    ))}
                  </Box>
                )}
              >
                {DIETARY_PREFERENCES.map((pref) => (
                  <MenuItem key={pref} value={pref}>
                    {pref}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Meal Type</InputLabel>
              <Select
                value={mealType}
                label="Meal Type"
                onChange={(e) => setMealType(e.target.value)}
              >
                {MEAL_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="contained"
              fullWidth
              size="large"
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <RestaurantMenuIcon />}
              onClick={handleGenerate}
              disabled={loading}
            >
              {loading ? "Generating..." : "Generate Meal Plan"}
            </Button>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={7}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {result ? (
          <Card sx={{ height: "100%", overflow: "auto" }}>
            <CardContent>
              <Typography variant="h5" gutterBottom color="primary">
                Your Custom Meal Plan
              </Typography>
              <Box sx={{ "& p": { mb: 1 } }}>
                <ReactMarkdown>{result}</ReactMarkdown>
              </Box>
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
              Configure your preferences to generate a meal plan
            </Typography>
          </Box>
        )}
      </Grid>
    </Grid>
  );
}
