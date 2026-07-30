import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import USER from "../models/userModel.js";
import { JWT_SECRET } from "../config/config.js";

// create user

export const handleRegister = async (req, res) => {
  const { Name, email, password } = req.body;

  try {
    //   check if user exist
    const userExist = await USER.findOne({
      $or: [{ email: email || null }],
    });

    if (userExist) {
      return res.status(400).json({ message: "User Already Exist" });
    }
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await USER.create({
      Name,
      email,
      password: hashedPassword,
    });
    return res
      .status(201)
      .json({ success: true, message: "Account Created Succefully", user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Sign in

export const signIn = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Please Provide an email" });
  }
  try {
    const user = await USER.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ message: "No User Found, Please Register" });
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "Invalid Email or Password" });
    }
    const token = jwt.sign(
      { email: user.email, userId: user._id },
      JWT_SECRET,
      { expiresIn: "3 days" },
    );

    return res.status(200).json({
      success: true,
      message: "login successful",
      token,
      user: {
        email: user.email,
        Name: user.Name,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
