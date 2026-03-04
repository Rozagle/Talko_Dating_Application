import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { faker } from '@faker-js/faker';
import dns from 'node:dns';

// DNS sorunu çözümü
dns.setServers(['8.8.8.8', '8.8.4.4']);

let MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!MONGO_URI) {
  console.error("❌ HATA: .env dosyasından MONGO_URI okunamadı!");
  process.exit(1);
}

MONGO_URI = MONGO_URI.trim().replace(/['"]/g, '');

const userSchema = new mongoose.Schema({}, { strict: false });
const User = mongoose.model('User', userSchema);

// --- GERÇEKÇİ LOKASYON VERİLERİ (KİMSE OKYANUSA DÜŞMEYECEK) ---
// Bu ülkelerin coğrafi sınırları (enlem ve boylam) tanımlanmıştır.
const globalLocations = [
  { country: "United States", code: "US", lat: [30, 48], lng: [-120, -75] },
  { country: "United Kingdom", code: "GB", lat: [51, 55], lng: [-5, 1] },
  { country: "Germany", code: "DE", lat: [48, 53], lng: [6, 13] },
  { country: "France", code: "FR", lat: [43, 49], lng: [-1, 6] },
  { country: "Spain", code: "ES", lat: [37, 43], lng: [-8, 2] },
  { country: "Italy", code: "IT", lat: [38, 45], lng: [8, 15] },
  { country: "Turkey", code: "TR", lat: [37, 41], lng: [27, 43] },
  { country: "Japan", code: "JP", lat: [33, 39], lng: [130, 140] },
  { country: "Australia", code: "AU", lat: [-33, -20], lng: [115, 150] },
  { country: "Brazil", code: "BR", lat: [-25, -5], lng: [-60, -40] },
  { country: "India", code: "IN", lat: [10, 28], lng: [70, 85] },
  { country: "South Africa", code: "ZA", lat: [-33, -25], lng: [20, 30] }
];

// 200 kişilik ortak grubumuzun lokasyonu (Kanada Sınırları)
const canadaLocation = { country: "Canada", code: "CA", lat: [45, 60], lng: [-120, -70] };

// --- DİĞER VERİ HAVUZLARI ---
const genders = ["Man", "Woman", "Non-binary", "Other"];
const pronounsList = ["he / him", "she / her", "they / them", "other"];
const orientations = ["Straight", "Gay", "Lesbian", "Bisexual", "Asexual", "Pansexual", "Other"];
const religions = ["Christianity", "Islam", "Buddhism", "Hinduism", "Atheist", "Agnostic", "Other", "Spiritual"];
const relationshipGoals = ["Marriage", "Long-term partner", "Short-term fun", "New friends", "Still figuring it out"];
const maritalStatuses = ["Single", "In a relationship", "Married", "Divorced", "Widowed"];
const childrenOptions = ["Want someday", "Don't want", "Have and want more", "Have and don't want more", "Not sure yet"];
const habits = ["Regularly", "Sometimes", "Rarely", "Never"];
const petsOptions = ["Dog(s)", "Cat(s)", "Bird(s)", "Reptile(s)", "Fish", "Don't have but love", "No pets"];
const educations = ["High School", "Bachelor's", "Master's", "PhD", "In College"];
const zodiacs = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const coreValues = ["Family", "Career", "Honesty", "Creativity", "Freedom", "Loyalty", "Respect", "Humor"];
const allInterests = ["Photography", "Traveling", "Gaming", "Coffee", "Anime", "Coding", "Music", "Art", "Sports", "Reading", "Cooking", "Fitness", "Dancing", "Movies", "Nature"];
const allLanguages = ["en", "tr", "es", "fr", "de", "it", "ru", "ja", "zh", "ar"];
const ethnicities = ["Asian", "Black", "Caucasian", "Hispanic", "Middle Eastern", "Mixed", "Other"];

const getRandomItems = (arr, maxItems) => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return Array.from({ length: Math.floor(Math.random() * maxItems) + 1 }, () => shuffled.pop());
};

async function seedDatabase() {
  try {
    console.log("🌐 Veritabanına bağlanılıyor...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ Bağlantı başarılı. Eski veriler temizleniyor...");
    await User.deleteMany({});
    console.log("🧹 Eski veriler silindi.");

    const usersToInsert = [];
    const plainPassword = "12345678Ro";
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(plainPassword, salt);

    console.log("⏳ 1000 Kullanıcı, gerçekçi koordinatlarla oluşturuluyor...");

    for (let i = 0; i < 1000; i++) {
      const isOverlappingGroup = i < 200; 
      
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      
      // Lokasyon ataması (Rastgele gerçekçi ülke seç)
      const locData = isOverlappingGroup ? canadaLocation : faker.helpers.arrayElement(globalLocations);
      
      // Seçilen ülkenin gerçek sınırları içinde koordinat üret (okyanusa düşmeyi engeller)
      const randomLat = faker.number.float({ min: locData.lat[0], max: locData.lat[1], fractionDigits: 5 });
      const randomLng = faker.number.float({ min: locData.lng[0], max: locData.lng[1], fractionDigits: 5 });

      const interests = isOverlappingGroup ? ["Photography", "Traveling", "Gaming", getRandomItems(allInterests, 1)[0]] : getRandomItems(allInterests, 5);
      const languages = isOverlappingGroup ? ["en", "fr"] : getRandomItems(allLanguages, 3);
      const relationshipGoal = isOverlappingGroup ? ["Long-term partner"] : getRandomItems(relationshipGoals, 2);
      const orientation = isOverlappingGroup ? "Straight" : faker.helpers.arrayElement(orientations);
      const age = isOverlappingGroup ? faker.number.int({ min: 24, max: 28 }) : faker.number.int({ min: 18, max: 60 });
      const religion = isOverlappingGroup ? "Agnostic" : faker.helpers.arrayElement(religions);

      const user = {
        fullname: `${firstName} ${lastName}`,
        email: faker.internet.email({ firstName, lastName }).toLowerCase(),
        password: hashedPassword, 
        profilePicture: `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName}${i}`,
        bio: faker.person.bio(),
        age: age,
        gender: faker.helpers.arrayElement(genders),
        pronouns: faker.helpers.arrayElement(pronounsList),
        location: locData.country, // Seçilen gerçek ülke adı
        nationality: [locData.code], // Ülke kodunu uyumlu hale getirdik (TR, US, CA vb.)
        geoCoords: {
          type: "Point",
          coordinates: [randomLng, randomLat] // Uyumlu ve gerçekçi koordinatlar
        },
        language: languages,
        learningLanguages: getRandomItems(allLanguages, 2),
        ethnicity: [faker.helpers.arrayElement(ethnicities)],
        religion: religion,
        height: faker.number.int({ min: 150, max: 200 }),
        weight: faker.number.int({ min: 50, max: 120 }),
        orientation: orientation,
        relationshipGoal: relationshipGoal,
        maritalStatus: faker.helpers.arrayElement(maritalStatuses),
        children: faker.helpers.arrayElement(childrenOptions),
        drinking: faker.helpers.arrayElement(habits),
        smoking: faker.helpers.arrayElement(habits),
        pets: [faker.helpers.arrayElement(petsOptions)],
        education: faker.helpers.arrayElement(educations),
        zodiac: faker.helpers.arrayElement(zodiacs),
        coreValue: getRandomItems(coreValues, 2),
        interests: interests,
        isOnboarding: true, // Uygulamada görünmeleri için TRUE
        isVerified: true,   // Herkes onaylı
        friends: [],
        passedUsers: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      usersToInsert.push(user);
    }

    await User.insertMany(usersToInsert);
    console.log("🎉 1000 adet kullanıcı mükemmel koordinatlarla başarıyla oluşturuldu!");

    mongoose.connection.close();
  } catch (error) {
    console.error("❌ Hata oluştu:", error);
    mongoose.connection.close();
  }
}

seedDatabase();