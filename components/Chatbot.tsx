"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemText,
  TextField,
  Typography,
  CircularProgress,
  Alert,
} from "@mui/material";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";

type Message = { role: "user" | "assistant"; content: string };

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm your Smart Nutrition Analyzer chatbot. Ask me anything about nutrition, meals, BMI, and healthy habits.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async () => {
    const question = input.trim();
    if (!question) return;

    setLoading(true);
    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history: messages }),
      });
      const contentType = response.headers.get("content-type") || "";
      let data: any = {};
      if (contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        if (!response.ok) throw new Error(text || "Server returned an invalid response");
        setMessages((prev) => [...prev, { role: "assistant", content: text }]);
        return;
      }
      if (!response.ok) {
        throw new Error(data.error || "Failed to get chat response");
      }
      setMessages((prev) => [...prev, { role: "assistant", content: data.result }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
          <ChatBubbleOutlineIcon sx={{ mr: 1, color: "primary.main" }} />
          <Typography variant="h6">Chatbot</Typography>
        </Box>

        <List dense sx={{ bgcolor: "background.paper", borderRadius: 2, mb: 2 }}>
          {messages.map((m, idx) => (
            <ListItem key={idx} alignItems="flex-start">
              <ListItemText
                primary={
                  <Typography variant="subtitle2" color={m.role === "user" ? "primary" : "secondary"}>
                    {m.role === "user" ? "You" : "Assistant"}
                  </Typography>
                }
                secondary={
                  <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                    {m.content}
                  </Typography>
                }
              />
            </ListItem>
          ))}
        </List>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Divider sx={{ mb: 2 }} />

        <Box sx={{ display: "flex", gap: 1 }}>
          <TextField
            fullWidth
            placeholder="Ask a nutrition or health question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                sendMessage();
              }
            }}
          />
          <Button
            variant="contained"
            onClick={sendMessage}
            disabled={loading}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : "Send"}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
