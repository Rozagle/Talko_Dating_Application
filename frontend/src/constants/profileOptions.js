
export const GENDERS = ["Woman", "Man", "Prefer not to say"];

export const PRONOUNS = ["she / her", "he / him", "they / them", "Any pronouns"];

export const EDUCATION_LEVELS = ["High School", "Bachelor's", "Master's", "PhD", "Other"];

export const CHILDREN_OPTIONS = ["Don't want", "Want someday", "Have & want more", "Have & don't want more"];

export const DRINKING_OPTIONS = ["Frequently", "Socially", "Rarely", "Never"];

export const SMOKING_OPTIONS = ["Frequently", "Socially", "Rarely", "Never"];

export const PET_OPTIONS = [
  "Dog", "Cat", "Bird", "Fish", "Reptile", 
  "Other", "Don't have any", "Plan to get one", "Allergic"
];

export const RELIGION_OPTIONS = ["Christian", "Muslim", "Hindu", "Buddhist", "Jewish", "Spiritual", "Agnostic", "Atheist", "Other"];
export const ORIENTATION_OPTIONS = ["Straight", "Gay", "Lesbian", "Bisexual", "Asexual", "Pansexual", "Queer", "Other"];
export const MARITAL_STATUS_OPTIONS = ["Single", "In a relationship", "Married", "Separated", "Divorced", "Widowed"];
export const ETHNICITY_OPTIONS = [ "Asian", "Black / African Descent", "Hispanic / Latino", "Middle Eastern", "Native American", "Pacific Islander", "White / Caucasian", "Other"];

export const CORE_VALUES = [
  { id: "Family First", icon: "🤍", label: "Family First" },
  { id: "Career & Ambition", icon: "🚀", label: "Career & Ambition" },
  { id: "Love & Romance", icon: "❤️", label: "Love & Romance" },
  { id: "Freedom & Travel", icon: "✈️", label: "Freedom & Travel" },
  { id: "Health & Wellness", icon: "🌿", label: "Health & Wellness" },
  { id: "Faith & Religion", icon: "🙏", label: "Faith & Religion" },
  { id: "Personal Peace", icon: "🕊️", label: "Personal Peace" },
  { id: "Art & Creativity", icon: "🎨", label: "Art & Creativity" },
  { id: "Making a Difference", icon: "🌍", label: "Making a Difference" }
];

export const RELATIONSHIP_GOALS = [
  { id: "Marriage", icon: "💍", title: "Marriage", desc: "Build a future together" },
  { id: "Serious Relationship", icon: "💖", title: "Serious Relationship", desc: "Find a soulmate" },
  { id: "Casual & Friends", icon: "💬", title: "Casual & Friends", desc: "Chat without pressure" },
  { id: "Learn Cultures", icon: "🎓", title: "Learn Cultures", desc: "Practice languages" },
  { id: "Travel Buddy", icon: "✈️", title: "Travel Buddy", desc: "Share experiences" }
];

export const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", 
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
];

export const INTEREST_CATEGORIES = [
  {
    title: "Going Out & Entertainment",
    items: [
      { id: "cafe", icon: "☕", label: "Cafe" },
      { id: "bar", icon: "🍻", label: "Bar" },
      { id: "restaurants", icon: "🍽️", label: "Restaurants" },
      { id: "movies", icon: "🎬", label: "Movies" },
      { id: "theater", icon: "🎭", label: "Theater" },
      { id: "clubbing", icon: "🎉", label: "Clubbing" },
      { id: "concerts", icon: "🎶", label: "Concerts" },
      { id: "museums", icon: "🖼️", label: "Museums" },
      { id: "karaoke", icon: "🎤", label: "Karaoke" },
      { id: "comedy", icon: "😂", label: "Comedy Shows" },
      { id: "bowling", icon: "🎳", label: "Bowling" },
      { id: "escape_rooms", icon: "🧩", label: "Escape Rooms" },
      { id: "trivia", icon: "❓", label: "Trivia Nights" }
    ]
  },
  {
    title: "Travel & Adventure",
    items: [
      { id: "abroad", icon: "✈️", label: "Abroad" },
      { id: "camping", icon: "🏕️", label: "Camping" },
      { id: "mountains", icon: "⛰️", label: "Mountains" },
      { id: "beach", icon: "🏖️", label: "Beach" },
      { id: "road_trips", icon: "🚗", label: "Road Trips" },
      { id: "backpacking", icon: "🗺️", label: "Backpacking" },
      { id: "cycling", icon: "🚲", label: "Cycling" },
      { id: "hiking", icon: "🥾", label: "Hiking" },
      { id: "skiing", icon: "⛷️", label: "Skiing/Snowboard" },
      { id: "sailing", icon: "⛵", label: "Sailing / Boat Trips" },
      { id: "festivals", icon: "🎡", label: "Festivals & Events" },
      { id: "solo_travel", icon: "🧳", label: "Solo Travel" }
    ]
  },
  {
    title: "Creative Hobbies",
    items: [
      { id: "photography", icon: "📸", label: "Photography" },
      { id: "art", icon: "🎨", label: "Art / Painting" },
      { id: "cooking", icon: "🍳", label: "Cooking" },
      { id: "gardening", icon: "🪴", label: "Gardening" },
      { id: "tech_coding", icon: "💻", label: "Tech & Coding" },
      { id: "board_games", icon: "🧩", label: "Board Games" },
      { id: "writing", icon: "✍️", label: "Writing / Journaling" },
      { id: "dancing", icon: "💃", label: "Dancing (Salsa, Bachata...)" },
      { id: "crafts", icon: "🧶", label: "DIY & Crafts" },
      { id: "pottery", icon: "🏺", label: "Pottery" },
      { id: "thrifting", icon: "🛍️", label: "Thrifting / Vintage" }
    ]
  },
  {
    title: "Sports & Fitness",
    items: [
      { id: "football", icon: "⚽", label: "Football" },
      { id: "tennis", icon: "🎾", label: "Tennis" },
      { id: "running", icon: "🏃‍♀️", label: "Running" },
      { id: "yoga", icon: "🧘‍♀️", label: "Yoga" },
      { id: "gym", icon: "💪", label: "Gym" },
      { id: "swimming", icon: "🏊‍♀️", label: "Swimming" },
      { id: "basketball", icon: "🏀", label: "Basketball" },
      { id: "martial_arts", icon: "🥊", label: "Martial Arts" },
      { id: "pilates", icon: "🧘", label: "Pilates" },
      { id: "golf", icon: "⛳", label: "Golf" },
      { id: "rock_climbing", icon: "🧗", label: "Rock Climbing" },
      { id: "volleyball", icon: "🏐", label: "Volleyball" }
    ]
  },
  {
    title: "Music Vibe",
    items: [
      { id: "rock", icon: "🎸", label: "Rock" },
      { id: "pop", icon: "🎤", label: "Pop" },
      { id: "hip_hop", icon: "🎧", label: "Hip-Hop" },
      { id: "classical", icon: "🎹", label: "Classical" },
      { id: "jazz", icon: "🎷", label: "Jazz" },
      { id: "r_n_b", icon: "🎵", label: "R&B" },
      { id: "indie", icon: "🎸", label: "Indie" },
      { id: "edm", icon: "🥁", label: "EDM" },
      { id: "metal", icon: "🤘", label: "Metal" },
      { id: "latin", icon: "🌴", label: "Latin" },
      { id: "kpop", icon: "💖", label: "K-Pop" },
      { id: "folk", icon: "🪕", label: "Folk / Traditional" }
    ]
  },
  {
    title: "Food & Drink",
    items: [
      { id: "fast_food", icon: "🍔", label: "Fast Food" },
      { id: "vegan", icon: "🥗", label: "Vegan" },
      { id: "pizza", icon: "🍕", label: "Pizza" },
      { id: "sushi", icon: "🍣", label: "Sushi" },
      { id: "wine", icon: "🍷", label: "Wine" },
      { id: "beer", icon: "🍺", label: "Beer" },
      { id: "coffee", icon: "☕", label: "Coffee Vibe" },
      { id: "sweet_tooth", icon: "🍰", label: "Sweet Tooth" },
      { id: "turkish_cuisine", icon: "🇹🇷", label: "Turkish Cuisine" },
      { id: "bbq", icon: "🍖", label: "BBQ / Mangal" },
      { id: "mediterranean", icon: "🫒", label: "Mediterranean" },
      { id: "baking", icon: "🥐", label: "Baking" },
      { id: "street_food", icon: "🌮", label: "Street Food" }
    ]
  },
  {
    title: "Pets & Animals",
    items: [
      { id: "dogs", icon: "🐶", label: "Dogs" },
      { id: "cats", icon: "🐱", label: "Cats" },
      { id: "pet_lover", icon: "❤️", label: "Animal Lover" },
      { id: "pet_parent", icon: "🐾", label: "Pet Parent" },
      { id: "birds", icon: "🐦", label: "Birds" },
      { id: "horses", icon: "🐴", label: "Horses / Riding" },
      { id: "animal_rescue", icon: "🦮", label: "Animal Rescue" },
      { id: "wildlife", icon: "🦒", label: "Wildlife & Nature" }
    ]
  },
  {
    title: "Movies & Series",
    items: [
      { id: "action", icon: "💥", label: "Action" },
      { id: "comedy", icon: "😂", label: "Comedy" },
      { id: "drama", icon: "🎭", label: "Drama" },
      { id: "scifi", icon: "🚀", label: "Sci-Fi & Fantasy" },
      { id: "horror", icon: "👻", label: "Horror" },
      { id: "romance", icon: "💕", label: "Romance / Rom-Com" },
      { id: "documentary", icon: "📽️", label: "Documentary" },
      { id: "anime", icon: "🌸", label: "Anime" },
      { id: "netflix_binge", icon: "🍿", label: "Netflix Binge" }
    ]
  },
  {
    title: "Books & Reading",
    items: [
      { id: "fiction", icon: "📖", label: "Fiction" },
      { id: "fantasy", icon: "🧙", label: "Fantasy" },
      { id: "mystery", icon: "🕵️", label: "Mystery / Thriller" },
      { id: "self_help", icon: "📚", label: "Self-Help / Development" },
      { id: "biography", icon: "🧔", label: "Biography" },
      { id: "poetry", icon: "🌹", label: "Poetry" },
      { id: "turkish_lit", icon: "🇹🇷", label: "Turkish Literature" },
      { id: "philosophy", icon: "🧠", label: "Philosophy" }
    ]
  }
];
