import User from '../models/User.js';
import JWT from 'jsonwebtoken';
import { upsertUser } from '../lib/stream.js';
import { signupSchema, loginSchema, onboardingSchema } from '../validators/auth.validator.js';
import { validate } from '../middleware/validate.js';

export const signupController = [
  validate(signupSchema), 
  async (req, res) => {
    const { fullname, email, password } = req.body;

    try {
      if (await User.findOne({ email })) {
        return res.status(400).json({ message: "Email already in use" });
      }
      if (await User.findOne({ fullname })) {
        return res.status(400).json({ message: "This name is already taken" });
      }

      const newUser = await User.create({ fullname, email, password });

      await upsertUser({
        id: newUser._id,
        name: newUser.fullname,
        image: newUser.profilePicture,
      });

      const token = JWT.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

      res.cookie("token", token, {
        httpOnly: true,
        secure: true, 
        sameSite: "None", // Farklı domainlerden istek gelmesine izin verir
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
      console.error("Signup Error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
];

export const loginController = [
  validate(loginSchema),
  async (req, res) => {
    const { email, password } = req.body;

    try {
      const user = await User.findOne({ email });
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const token = JWT.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

      res.cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "None", // Farklı domainlerden istek gelmesine izin verir
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.status(200).json({ message: "Login successful" });
    } catch (error) {
      console.error("Login Error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
];

export const logoutController = (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ message: "Logout successful" });
};

export const OnboardingController = [
  validate(onboardingSchema),
  async (req, res) => {
    const userId = req.user._id;
    const data = req.body;

    try {
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { 
          ...data,
          isOnboarding: true,
          geoCoords: data.latitude && data.longitude ? {
            type: 'Point',
            coordinates: [parseFloat(data.longitude), parseFloat(data.latitude)]
          } : undefined
        },
        { new: true, runValidators: true }
      );

      if (!updatedUser) return res.status(404).json({ message: "User not found" });

      await upsertUser({
        id: updatedUser._id,
        name: updatedUser.fullname,
        image: updatedUser.profilePicture,
      });

      res.status(200).json({ message: "Onboarding completed successfully", user: updatedUser });
    } catch (error) {
      console.error("Onboarding Error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
];