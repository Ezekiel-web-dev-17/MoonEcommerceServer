import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import USER from "../models/userModel.js";
import { JWT_SECRET } from "../config/config.js";

// create user

export const handleRegister = async (req, res) => {
  const { Name, email, password } = req.body;

  try {
    if (!email || !password || !Name) {
      return res.status(400).json({ success: false, message: "Name, email, and password are required" });
    }

    // Check if user exist
    const userExist = await USER.findOne({ email });

    if (userExist) {
      return res.status(400).json({ success: false, message: "User Already Exist" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Force role to "user" during standard registration to prevent privilege escalation
    const user = await USER.create({
      Name,
      email,
      password: hashedPassword,
      role: "user",
    });

    const userResponse = {
      _id: user._id,
      Name: user.Name,
      email: user.email,
      role: user.role,
    };

    return res
      .status(201)
      .json({ success: true, message: "Account Created Successfully", user: userResponse });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Sign in

export const signIn = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Please provide email and password" });
  }
  try {
    const user = await USER.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "No User Found, Please Register" });
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ success: false, message: "Invalid Email or Password" });
    }

    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET environment variable is missing.");
    }

    const token = jwt.sign(
      { email: user.email, userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: "3 days" },
    );

    return res.status(200).json({
      success: true,
      message: "login successful",
      token,
      user: {
        _id: user._id,
        email: user.email,
        Name: user.Name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Sign-in Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
