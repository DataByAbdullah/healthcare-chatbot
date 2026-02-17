"use client";

import React, { useState } from "react";
import { Box, Tabs, Tab, Typography, Paper } from "@mui/material";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import CalculateIcon from "@mui/icons-material/Calculate";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";

import FoodAnalyzer from "@/components/FoodAnalyzer";
import MealPlanner from "@/components/MealPlanner";
import BMICalculator from "@/components/BMICalculator";
import Chatbot from "@/components/Chatbot";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

export default function Home() {
  const [value, setValue] = useState(0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Typography variant="h2" component="h1" gutterBottom color="primary">
          Smart Nutrition Analyzer
        </Typography>
        <Typography variant="h5" color="text.secondary">
          Analyze food images, create custom meals, and calculate your BMI!
        </Typography>
      </Box>

      <Paper sx={{ width: "100%", mb: 2 }}>
        <Tabs
          value={value}
          onChange={handleChange}
          indicatorColor="primary"
          textColor="primary"
          centered
          variant="fullWidth"
        >
          <Tab icon={<CameraAltIcon />} label="Analyze Food" />
          <Tab icon={<RestaurantMenuIcon />} label="Meal Planner" />
          <Tab icon={<CalculateIcon />} label="BMI Calculator" />
          <Tab icon={<ChatBubbleOutlineIcon />} label="Chatbot" />
        </Tabs>
      </Paper>

      <CustomTabPanel value={value} index={0}>
        <FoodAnalyzer />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <MealPlanner />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={2}>
        <BMICalculator />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={3}>
        <Chatbot />
      </CustomTabPanel>
    </Box>
  );
}
