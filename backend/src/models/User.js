import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    fullname: { type: String, required: true, index: true },
    email: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true, minlength: 8 },
    profilePicture: { type: String, default: "" }, 
    bio: { type: String, default: "", maxLength: 150 },
    age: { type: Number, default: null }, 
    gender: { type: String, default: "" }, 
    pronouns: { type: String, default: "" }, 
    location: { type: String, default: "" }, 
    nationality: { type: [String], default: [] }, 
    geoCoords: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        default: [0, 0] 
      }
    },
    language: { type: [String], default: [] }, 
    learningLanguages: { type: [String], default: [] }, 
    ethnicity: { type: [String], default: [] }, 
    religion: { type: String, default: "" }, 
    height: { type: Number, default: null }, 
    weight: { type: Number, default: null }, 
    orientation: { type: String, default: "" }, 
    relationshipGoal: { type: [String], default: [] }, 
    maritalStatus: { type: String, default: "" }, 
    children: { type: String, default: "" }, 
    drinking: { type: String, default: "" }, 
    smoking: { type: String, default: "" }, 
    pets: { type: [String], default: [] }, 
    education: { type: String, default: "" }, 
    zodiac: { type: String, default: "" }, 
    coreValue: { type: [String], default: [] }, 
    interests: { type: [String], default: [] }, 
    isOnboarding: { type: Boolean, default: false }, 
    isVerified: { type: Boolean, default: false },
    friends: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: [],
      index: true
    },
    passedUsers: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "User",
    default: [],
    index: true
  },
  },
  { timestamps: true }
);

// Password hashleme (async/await)
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next(); // sadece yeni veya değişen şifreleri hashle
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Şifre karşılaştırma metodu
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.index({ isOnboarding: 1, gender: 1, age: 1 });
userSchema.index({ geoCoords: "2dsphere" });

// Model oluşturma
const User = mongoose.model("User", userSchema);
export default User;
