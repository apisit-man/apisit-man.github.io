const isEn = typeof document !== "undefined" && document.documentElement.lang === "en";

const CATEGORIES = isEn ? {
  bedroom:    { name: "Bedroom",     icon: "🛏️", speak: "Bedroom" },
  kitchen:    { name: "Kitchen",     icon: "🍳",  speak: "Kitchen" },
  bathroom:   { name: "Bathroom",    icon: "🛁",  speak: "Bathroom" },
  classroom:  { name: "Classroom",   icon: "📚",  speak: "Classroom" },
  livingroom: { name: "Living Room", icon: "🛋️", speak: "Living Room" }
} : {
  bedroom:    { name: "ห้องนอน",     icon: "🛏️", speak: "ห้องนอน" },
  kitchen:    { name: "ห้องครัว",    icon: "🍳",  speak: "ห้องครัว" },
  bathroom:   { name: "ห้องน้ำ",     icon: "🛁",  speak: "ห้องน้ำ" },
  classroom:  { name: "ห้องเรียน",   icon: "📚",  speak: "ห้องเรียน" },
  livingroom: { name: "ห้องนั่งเล่น", icon: "🛋️", speak: "ห้องนั่งเล่น" }
};

const GAME_ITEMS = isEn ? [
  // Bedroom
  { id: "bed",      word: "Bed",        emoji: "🛏️", category: "bedroom",    hint: "Used for sleeping and resting" },
  { id: "pillow",   word: "Pillow",     emoji: "💤",  category: "bedroom",    hint: "Used to rest your head while sleeping" },
  { id: "blanket",  word: "Blanket",    emoji: "🛌",  category: "bedroom",    hint: "Used to keep your body warm" },
  { id: "teddy",    word: "Teddy Bear", emoji: "🧸",  category: "bedroom",    hint: "A toy often kept near the bed" },
  { id: "wardrobe", word: "Wardrobe",   emoji: "👚",  category: "bedroom",    hint: "Used for storing clothes" },
  { id: "lamp",     word: "Lamp",       emoji: "💡",  category: "bedroom",    hint: "Gives light next to the bed" },

  // Kitchen
  { id: "spoon",    word: "Spoon",        emoji: "🥄",  category: "kitchen",    hint: "Used for scooping food" },
  { id: "plate",    word: "Plate",        emoji: "🍽️", category: "kitchen",    hint: "Used for serving food" },
  { id: "pot",      word: "Pot",          emoji: "🍲",  category: "kitchen",    hint: "Used for cooking food" },
  { id: "pan",      word: "Frying Pan",   emoji: "🍳",  category: "kitchen",    hint: "Used for frying or stir-frying" },
  { id: "fridge",   word: "Refrigerator", emoji: "🧊",  category: "kitchen",    hint: "Used to keep food cold" },
  { id: "cup",      word: "Cup",          emoji: "🥛",  category: "kitchen",    hint: "Used for drinking water" },

  // Bathroom
  { id: "soap",       word: "Soap",       emoji: "🧼",  category: "bathroom",   hint: "Used for washing hands and body" },
  { id: "toothbrush", word: "Toothbrush", emoji: "🪥",  category: "bathroom",   hint: "Used for brushing teeth" },
  { id: "toothpaste", word: "Toothpaste", emoji: "🦷",  category: "bathroom",   hint: "Used together with a toothbrush" },
  { id: "towel",      word: "Towel",      emoji: "🧖",  category: "bathroom",   hint: "Used to dry off after a shower" },
  { id: "shower",     word: "Shower",     emoji: "🚿",  category: "bathroom",   hint: "Used for taking a shower" },
  { id: "sink",       word: "Sink",       emoji: "🚰",  category: "bathroom",   hint: "Used for washing hands and face" },

  // Classroom
  { id: "pencil",    word: "Pencil",     emoji: "✏️",  category: "classroom",  hint: "Used for writing or drawing" },
  { id: "notebook",  word: "Notebook",   emoji: "📒",  category: "classroom",  hint: "Used for writing notes and activities" },
  { id: "book",      word: "Book",       emoji: "📖",  category: "classroom",  hint: "Used for reading and learning" },
  { id: "crayon",    word: "Crayon",     emoji: "🖍️", category: "classroom",  hint: "Used for coloring" },
  { id: "board",     word: "Whiteboard", emoji: "📋",  category: "classroom",  hint: "The teacher writes on it at the front" },
  { id: "schoolbag", word: "School Bag", emoji: "🎒",  category: "classroom",  hint: "Used to carry books and supplies" },

  // Living Room
  { id: "tv",     word: "TV",             emoji: "📺",  category: "livingroom", hint: "Used for watching cartoons or shows" },
  { id: "sofa",   word: "Sofa",           emoji: "🛋️", category: "livingroom", hint: "A soft seat for relaxing" },
  { id: "clock",  word: "Clock",          emoji: "🕰️", category: "livingroom", hint: "Used for telling time" },
  { id: "plant",  word: "Potted Plant",   emoji: "🪴",  category: "livingroom", hint: "Grown indoors to make the room lovely" },
  { id: "radio",  word: "Radio",          emoji: "📻",  category: "livingroom", hint: "Used for listening to music or news" },
  { id: "remote", word: "Remote Control", emoji: "🎛️", category: "livingroom", hint: "Used to change TV channels" }
] : [
  // ห้องนอน
  { id: "bed",      word: "เตียง",         emoji: "🛏️", category: "bedroom",    hint: "ใช้สำหรับนอนพักผ่อน" },
  { id: "pillow",   word: "หมอน",          emoji: "💤",  category: "bedroom",    hint: "ใช้หนุนศีรษะเวลานอน" },
  { id: "blanket",  word: "ผ้าห่ม",        emoji: "🛌",  category: "bedroom",    hint: "ใช้ห่มให้ร่างกายอบอุ่น" },
  { id: "teddy",    word: "ตุ๊กตา",        emoji: "🧸",  category: "bedroom",    hint: "ของเล่นที่มักวางไว้ใกล้ที่นอน" },
  { id: "wardrobe", word: "ตู้เสื้อผ้า",   emoji: "👚",  category: "bedroom",    hint: "ใช้เก็บเสื้อผ้า" },
  { id: "lamp",     word: "โคมไฟ",         emoji: "💡",  category: "bedroom",    hint: "ให้แสงสว่างข้างเตียง" },

  // ห้องครัว
  { id: "spoon",    word: "ช้อน",          emoji: "🥄",  category: "kitchen",    hint: "ใช้ตักอาหาร" },
  { id: "plate",    word: "จาน",           emoji: "🍽️", category: "kitchen",    hint: "ใช้ใส่อาหาร" },
  { id: "pot",      word: "หม้อ",          emoji: "🍲",  category: "kitchen",    hint: "ใช้ปรุงอาหาร" },
  { id: "pan",      word: "กระทะ",         emoji: "🍳",  category: "kitchen",    hint: "ใช้ทอดหรือผัดอาหาร" },
  { id: "fridge",   word: "ตู้เย็น",       emoji: "🧊",  category: "kitchen",    hint: "ใช้เก็บอาหารให้เย็น" },
  { id: "cup",      word: "แก้วน้ำ",       emoji: "🥛",  category: "kitchen",    hint: "ใช้ใส่น้ำดื่ม" },

  // ห้องน้ำ
  { id: "soap",       word: "สบู่",         emoji: "🧼",  category: "bathroom",   hint: "ใช้ล้างมือและทำความสะอาดร่างกาย" },
  { id: "toothbrush", word: "แปรงสีฟัน",   emoji: "🪥",  category: "bathroom",   hint: "ใช้แปรงฟัน" },
  { id: "toothpaste", word: "ยาสีฟัน",     emoji: "🦷",  category: "bathroom",   hint: "ใช้กับแปรงสีฟัน" },
  { id: "towel",      word: "ผ้าเช็ดตัว",  emoji: "🧖",  category: "bathroom",   hint: "ใช้เช็ดตัวหลังอาบน้ำ" },
  { id: "shower",     word: "ฝักบัว",      emoji: "🚿",  category: "bathroom",   hint: "ใช้เปิดน้ำสำหรับอาบน้ำ" },
  { id: "sink",       word: "อ่างล้างหน้า", emoji: "🚰", category: "bathroom",   hint: "ใช้ล้างมือและล้างหน้า" },

  // ห้องเรียน
  { id: "pencil",    word: "ดินสอ",           emoji: "✏️",  category: "classroom",  hint: "ใช้เขียนหรือวาดรูป" },
  { id: "notebook",  word: "สมุด",            emoji: "📒",  category: "classroom",  hint: "ใช้เขียนงานและทำกิจกรรม" },
  { id: "book",      word: "หนังสือ",          emoji: "📖",  category: "classroom",  hint: "ใช้สำหรับอ่านและเรียนรู้" },
  { id: "crayon",    word: "สีเทียน",         emoji: "🖍️", category: "classroom",  hint: "ใช้ระบายสี" },
  { id: "board",     word: "กระดาน",          emoji: "📋",  category: "classroom",  hint: "ครูใช้เขียนหน้าห้อง" },
  { id: "schoolbag", word: "กระเป๋านักเรียน", emoji: "🎒",  category: "classroom",  hint: "ใช้ใส่หนังสือและอุปกรณ์เรียน" },

  // ห้องนั่งเล่น
  { id: "tv",     word: "ทีวี",           emoji: "📺",  category: "livingroom", hint: "ใช้ดูการ์ตูนหรือรายการต่างๆ" },
  { id: "sofa",   word: "โซฟา",           emoji: "🛋️", category: "livingroom", hint: "เก้าอี้นุ่มๆ สำหรับนั่งพักผ่อน" },
  { id: "clock",  word: "นาฬิกา",         emoji: "🕰️", category: "livingroom", hint: "ใช้สำหรับดูเวลา" },
  { id: "plant",  word: "ต้นไม้ประดับ",   emoji: "🪴",  category: "livingroom", hint: "ปลูกไว้ในบ้านให้สวยงาม" },
  { id: "radio",  word: "วิทยุ",          emoji: "📻",  category: "livingroom", hint: "ใช้เปิดฟังเพลงหรือข่าว" },
  { id: "remote", word: "รีโมท",          emoji: "🎛️", category: "livingroom", hint: "ใช้เปลี่ยนช่องทีวี" }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CATEGORIES, GAME_ITEMS };
}
