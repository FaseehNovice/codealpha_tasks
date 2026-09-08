import bcrypt from "bcryptjs";
import crypto from "crypto";
import db from "../config/db.js";
import { generateTokenAndSetCookie } from "../lib/generateToken.js";

const insertStmt = db.prepare(
      "INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)"
    );

const getEmailstmt = db.prepare("SELECT * FROM users WHERE email = ?")

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;;

    if(!emailRegex.test(email)){
      return res.status(400).json({
        success: false,
        message: "Invalid Email Format"});
    }

    const existingUser = getEmailstmt.get(email);

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email is already registered",
      });
    }

    if(password.length < 6){
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long"});
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userId = crypto.randomUUID();

    insertStmt.run(userId, name, email, hashedPassword);

    generateTokenAndSetCookie(userId, res);

    return res.status(201).json({
      success: true,
      data: {
        id: userId,
        name,
        email,
      },
    });
  } catch (error) {
    console.error("Error in registerUser controller:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter both email and password",
      });
    }

    const user = getEmailstmt.get(email);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    generateTokenAndSetCookie(user.id, res);

    return res.status(200).json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Error in loginUser controller:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const logoutUser = async (req, res) => {
  try {
    res.cookie("jwt", "", {
      maxAge: 0,
      httpOnly: true,
      sameSite: "strict",
    });

    return res.status(200).json({
      success: true,
      message: "Logged Out Successfully",
    });
  } catch (error) {
    console.error("Error in logoutUser controller:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};