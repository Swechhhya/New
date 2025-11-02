require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
const sendEmail = require("./utils/sendEmail");

const authRoutes = require("./routes/authRoutes");
const newRoutes = require("./routes/newRoutes");
const taskRoutes = require("./routes/taskRoutes");
const reportRoutes = require("./routes/reportRoutes");

const app = express();

// CORS setup
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Route registration
app.use("/api/auth", authRoutes);
app.use("/api/users", newRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/reports", reportRoutes);

//  Root route
app.get("/", (req, res) => {
  res.send("TaskForge backend is live");
});

// Admin Access Request Route — sends confirmation to applicant
app.post("/api/admin/apply", async (req, res) => {
  const { email, name } = req.body;
  console.log("Received admin apply request:", { email, name });

  if (!email || !name) {
    return res.status(400).json({ message: "Missing email or name." });
  }

  try {
    await sendEmail({
  email: email, // Recipient: applicant requesting admin access
  subject: "TaskForge Admin Access Request",
  html: `
  <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
    <div style="max-width: 600px; margin: auto; background: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
      
      <p style="color: #555555; font-size: 16px;">Hi ${name},</p>

      <p style="color: #555555; font-size: 16px;">
        We’ve received your request to gain <strong>admin privileges</strong> on <strong>TaskForge</strong>.
      </p>

      <p style="color: #555555; font-size: 16px;">
        To complete the signup process and activate your admin access, please use the token below:
      </p>

      <p style="text-align: center; margin: 20px 0;">
        <span style="background-color: #f0f0f0; color: #333333; padding: 12px 25px; border-radius: 5px; font-size: 16px; font-weight: bold;">
          ${process.env.ADMIN_INVITE_TOKEN}
        </span>
      </p>

      <p style="color: #555555; font-size: 16px;">
        Once your access is activated, you’ll be able to manage tasks, users, and other admin features in TaskForge.
      </p>

      <p style="color: #555555; font-size: 16px;">
        We’re excited to have you join our team and contribute to making TaskForge better! 🙌
      </p>

      <p style="color: #555555; font-size: 16px;">Best regards,<br><strong>TaskForge Team</strong></p>
    </div>
  </div>
`,
});

res.status(200).json({ message: "Confirmation email has been sent to the applicant." });
} catch (error) {
  console.error("Error sending confirmation email:", error);
  res.status(500).json({ 
    message: "Failed to send the confirmation email.", 
    error: error.message 
  });
}

});

// Start server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
