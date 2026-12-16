
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EcoCollect API ??",
    description: "Smart Waste Collection & Recycling Platform",
    status: "Running",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      api: "/api"
    }
  });
});

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    status: "Healthy",
    message: "EcoCollect API is running successfully."
  });
});


app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EcoCollect API ??",
    description: "Smart Waste Collection & Recycling Platform",
    status: "Running",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      api: "/api"
    }
  });
});

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    status: "Healthy",
    message: "EcoCollect API is running successfully."
  });
});

