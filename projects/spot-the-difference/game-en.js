/**
 * Spot The Difference Game - Main Game Engine
 * Built for GitHub Pages (100% Client-Side, Zero Dependencies)
 */

// ==========================================================================
// Level Database (Master Pool: 94 Puzzles)
// ==========================================================================
const LEVELS = [
  {
    "id": 1,
    "title": "Office Desk Drawers",
    "image": "assets/images/pool/card_1.jpg",
    "pct_x": 51.8,
    "pct_y_top": 30.9,
    "pct_y_bot": 72.4,
    "hint": "Look closely at the handle of the top row drawer."
  },
  {
    "id": 2,
    "title": "Yellow Study Chair",
    "image": "assets/images/pool/card_2.jpg",
    "pct_x": 70.8,
    "pct_y_top": 45.6,
    "pct_y_bot": 88.9,
    "hint": "Notice the height of the tip cap on the right chair leg."
  },
  {
    "id": 3,
    "title": "Red Mailbox",
    "image": "assets/images/pool/card_3.jpg",
    "pct_x": 64.9,
    "pct_y_top": 27.0,
    "pct_y_bot": 70.6,
    "hint": "Look closely around the mail slot flap."
  },
  {
    "id": 4,
    "title": "Rolling Suitcase",
    "image": "assets/images/pool/card_4.jpg",
    "pct_x": 57.6,
    "pct_y_top": 18.2,
    "pct_y_bot": 62.7,
    "hint": "Notice the thickness of the right-side handle rod."
  },
  {
    "id": 5,
    "title": "Toaster",
    "image": "assets/images/pool/card_5.jpg",
    "pct_x": 26.9,
    "pct_y_top": 16.3,
    "pct_y_bot": 59.6,
    "hint": "Look at the left end of the upper toast slot."
  },
  {
    "id": 6,
    "title": "Camera & Viewfinder",
    "image": "assets/images/pool/card_6.jpg",
    "pct_x": 26.9,
    "pct_y_top": 25.1,
    "pct_y_bot": 69.1,
    "hint": "Look closely around the camera viewfinder."
  },
  {
    "id": 7,
    "title": "Vintage Golden Key",
    "image": "assets/images/pool/card_7.jpg",
    "pct_x": 49.8,
    "pct_y_top": 21.2,
    "pct_y_bot": 64.5,
    "hint": "Notice the size of the circular hole in the key head.",
    "radius": 14.0
  },
  {
    "id": 8,
    "title": "Lavender Robot",
    "image": "assets/images/pool/card_8.jpg",
    "pct_x": 19.5,
    "pct_y_top": 35.8,
    "pct_y_bot": 79.8,
    "hint": "Look at the robot's left claw hand."
  },
  {
    "id": 9,
    "title": "Vintage Clock",
    "image": "assets/images/pool/card_9.jpg",
    "pct_x": 41.5,
    "pct_y_top": 45.6,
    "pct_y_bot": 90.0,
    "hint": "Look closely at the hour tick mark around 7 o'clock."
  },
  {
    "id": 10,
    "title": "Electric Rice Cooker",
    "image": "assets/images/pool/card_10.jpg",
    "pct_x": 50.0,
    "pct_y_top": 16.5,
    "pct_y_bot": 60.5,
    "hint": "Notice the thickness of the rice cooker's carrying handle.",
    "radius": 22.0
  },
  {
    "id": 11,
    "title": "Robotic Arm",
    "image": "assets/images/pool/card_11.jpg",
    "pct_x": 19.5,
    "pct_y_top": 39.7,
    "pct_y_bot": 83.7,
    "hint": "Look at the gripper claw on the left robotic arm."
  },
  {
    "id": 12,
    "title": "Alarm Clock — Tick Marks",
    "image": "assets/images/pool/card_12.jpg",
    "pct_x": 41.5,
    "pct_y_top": 45.6,
    "pct_y_bot": 90.0,
    "hint": "Look closely at the hour tick mark at the 7 o'clock position."
  },
  {
    "id": 13,
    "title": "Coral Orange Scissors",
    "image": "assets/images/pool/card_13.jpg",
    "pct_x": 60.5,
    "pct_y_top": 41.6,
    "pct_y_bot": 84.9,
    "hint": "Notice the size and length of the right finger loop.",
    "radius": 16.5
  },
  {
    "id": 14,
    "title": "Pump Bottle",
    "image": "assets/images/pool/card_14.jpg",
    "pct_x": 72.3,
    "pct_y_top": 16.3,
    "pct_y_bot": 60.4,
    "hint": "Look at the curve of the pump nozzle tip on the right."
  },
  {
    "id": 15,
    "title": "Lace-Up Sneakers",
    "image": "assets/images/pool/card_15.jpg",
    "pct_x": 45.9,
    "pct_y_top": 26.0,
    "pct_y_bot": 66.0,
    "hint": "Notice the length of the topmost shoelace bar."
  },
  {
    "id": 16,
    "title": "Canvas Shoe Laces",
    "image": "assets/images/pool/card_16.jpg",
    "pct_x": 43.0,
    "pct_y_top": 26.0,
    "pct_y_bot": 65.9,
    "hint": "Notice the length of the second shoelace bar from the top."
  },
  {
    "id": 17,
    "title": "Coffee Mug Handle",
    "image": "assets/images/pool/card_17.jpg",
    "pct_x": 81.1,
    "pct_y_top": 31.9,
    "pct_y_bot": 74.9,
    "hint": "Look at the coffee mug's handle on the right side."
  },
  {
    "id": 18,
    "title": "Magic Pencil Case",
    "image": "assets/images/pool/card_18.jpg",
    "pct_x": 91.3,
    "pct_y_top": 31.9,
    "pct_y_bot": 70.5,
    "hint": "Look at the hole on the zipper pull on the right."
  },
  {
    "id": 19,
    "title": "Sailboat Mast",
    "image": "assets/images/pool/card_19.jpg",
    "pct_x": 44.4,
    "pct_y_top": 15.3,
    "pct_y_bot": 57.0,
    "hint": "Look closely at the top tip of the sailboat mast."
  },
  {
    "id": 20,
    "title": "Leaves & Natural Veins",
    "image": "assets/images/pool/card_20.jpg",
    "pct_x": 23.9,
    "pct_y_top": 21.2,
    "pct_y_bot": 66.6,
    "hint": "Look at the tip of the midrib vein on the left leaf."
  },
  {
    "id": 21,
    "title": "Bright Yellow Umbrella",
    "image": "assets/images/pool/card_21.jpg",
    "pct_x": 66.4,
    "pct_y_top": 32.9,
    "pct_y_bot": 76.6,
    "hint": "Look closely at the umbrella rib line on the right side."
  },
  {
    "id": 22,
    "title": "Bento Lunch Box",
    "image": "assets/images/pool/card_22.jpg",
    "pct_x": 60.5,
    "pct_y_top": 32.9,
    "pct_y_bot": 73.9,
    "hint": "Notice the curve at the top-right corner of the orange latch."
  },
  {
    "id": 23,
    "title": "Emerald Green Glasses",
    "image": "assets/images/pool/card_23.jpg",
    "pct_x": 6.1,
    "pct_y_top": 33.5,
    "pct_y_bot": 72.8,
    "hint": "Look closely at the glasses temple arm on the left side.",
    "radius": 7.5
  },
  {
    "id": 24,
    "title": "Computer Monitor",
    "image": "assets/images/pool/card_24.jpg",
    "pct_x": 19.0,
    "pct_y_top": 45.9,
    "pct_y_bot": 88.9,
    "hint": "Look at the power button on the bottom-left corner of the monitor frame.",
    "radius": 8.5
  },
  {
    "id": 25,
    "title": "Calculator Keypad",
    "image": "assets/images/pool/card_25.jpg",
    "pct_x": 50.0,
    "pct_y_top": 34.1,
    "pct_y_bot": 78.1,
    "hint": "Notice the corner shape of the center button in the second row.",
    "radius": 8.0
  },
  {
    "id": 26,
    "title": "Tea Kettle",
    "image": "assets/images/pool/card_26.jpg",
    "pct_x": 41.5,
    "pct_y_top": 13.3,
    "pct_y_bot": 57.3,
    "hint": "Notice the width of the knob on the lid."
  },
  {
    "id": 27,
    "title": "Space Rocket",
    "image": "assets/images/pool/card_27.jpg",
    "pct_x": 49.8,
    "pct_y_top": 31.6,
    "pct_y_bot": 75.1,
    "hint": "Look at the size and rim of the circular window on the rocket body.",
    "radius": 10.0
  },
  {
    "id": 28,
    "title": "Favorite Notebook",
    "image": "assets/images/pool/card_28.jpg",
    "pct_x": 24.0,
    "pct_y_top": 50.0,
    "pct_y_bot": 92.9,
    "hint": "Notice the roundedness at the bottom-left corner of the notebook."
  },
  {
    "id": 29,
    "title": "Radio Tuning Dial",
    "image": "assets/images/pool/card_29.jpg",
    "pct_x": 72.3,
    "pct_y_top": 33.9,
    "pct_y_bot": 78.6,
    "hint": "Look at the tick marks on the radio tuning scale on the right."
  },
  {
    "id": 30,
    "title": "Pendant Ceiling Lamp",
    "image": "assets/images/pool/card_30.jpg",
    "pct_x": 50.3,
    "pct_y_top": 45.6,
    "pct_y_bot": 90.4,
    "hint": "Look closely at the bottom rim of the lampshade."
  },
  {
    "id": 31,
    "title": "Classic Teapot",
    "image": "assets/images/pool/card_31.jpg",
    "pct_x": 13.7,
    "pct_y_top": 26.0,
    "pct_y_bot": 70.4,
    "hint": "Notice the shape and size of the opening at the tip of the spout."
  },
  {
    "id": 32,
    "title": "Toy Car Hubcap",
    "image": "assets/images/pool/card_32.jpg",
    "pct_x": 72.2,
    "pct_y_top": 46.5,
    "pct_y_bot": 89.5,
    "hint": "Look at the size of the gray circle in the center of the rear wheel.",
    "radius": 16.5
  },
  {
    "id": 33,
    "title": "Twin-Bell Alarm Clock",
    "image": "assets/images/pool/card_33.jpg",
    "pct_x": 41.5,
    "pct_y_top": 45.6,
    "pct_y_bot": 90.0,
    "hint": "Notice the length of the tick mark at the 7 o'clock position."
  },
  {
    "id": 34,
    "title": "Favorite Wallet",
    "image": "assets/images/pool/card_34.jpg",
    "pct_x": 76.7,
    "pct_y_top": 29.9,
    "pct_y_bot": 71.8,
    "hint": "Look at the shape of the snap button on the right strap."
  },
  {
    "id": 35,
    "title": "Cat",
    "image": "assets/images/pool/card_35.jpg",
    "pct_x": 54.7,
    "pct_y_top": 18.1,
    "pct_y_bot": 60.8,
    "hint": "Look at the stripe markings on the right side of the cat's forehead."
  },
  {
    "id": 36,
    "title": "Dog",
    "image": "assets/images/pool/card_36.jpg",
    "pct_x": 49.6,
    "pct_y_top": 27.2,
    "pct_y_bot": 69.0,
    "hint": "Look closely at the shape of the dog's nose."
  },
  {
    "id": 37,
    "title": "Rabbit",
    "image": "assets/images/pool/card_37.jpg",
    "pct_x": 41.0,
    "pct_y_top": 19.2,
    "pct_y_bot": 61.2,
    "hint": "Look at the pink inner area of the rabbit's ear.",
    "radius": 8.5
  },
  {
    "id": 38,
    "title": "Fox",
    "image": "assets/images/pool/card_38.jpg",
    "pct_x": 66.0,
    "pct_y_top": 31.0,
    "pct_y_bot": 72.0,
    "hint": "Look at the white tip area on the fox's tail.",
    "radius": 14.0
  },
  {
    "id": 39,
    "title": "Panda",
    "image": "assets/images/pool/card_39.jpg",
    "pct_x": 56.0,
    "pct_y_top": 38.7,
    "pct_y_bot": 81.7,
    "hint": "Look at the notch on the small bamboo leaf.",
    "radius": 8.0
  },
  {
    "id": 40,
    "title": "Koala",
    "image": "assets/images/pool/card_40.jpg",
    "pct_x": 71.3,
    "pct_y_top": 24.0,
    "pct_y_bot": 66.0,
    "hint": "Look at the pink area inside the koala's right ear.",
    "radius": 10.5
  },
  {
    "id": 41,
    "title": "Elephant",
    "image": "assets/images/pool/card_41.jpg",
    "pct_x": 59.4,
    "pct_y_top": 33.5,
    "pct_y_bot": 73.3,
    "hint": "Look at the curved line inside the elephant's ear."
  },
  {
    "id": 42,
    "title": "Giraffe",
    "image": "assets/images/pool/card_42.jpg",
    "pct_x": 47.7,
    "pct_y_top": 33.9,
    "pct_y_bot": 75.9,
    "hint": "Look at the large brown patch near the giraffe's shoulder."
  },
  {
    "id": 43,
    "title": "Zebra",
    "image": "assets/images/pool/card_43.jpg",
    "pct_x": 41.7,
    "pct_y_top": 46.2,
    "pct_y_bot": 86.2,
    "hint": "Look at the black stripe on the zebra's front leg."
  },
  {
    "id": 44,
    "title": "Lion",
    "image": "assets/images/pool/card_44.jpg",
    "pct_x": 77.2,
    "pct_y_top": 34.5,
    "pct_y_bot": 76.5,
    "hint": "Look closely at the tuft at the tip of the lion's tail."
  },
  {
    "id": 45,
    "title": "Tiger",
    "image": "assets/images/pool/card_45.jpg",
    "pct_x": 78.4,
    "pct_y_top": 20.4,
    "pct_y_bot": 62.4,
    "hint": "Look at the black stripe near the tip of the tiger's tail."
  },
  {
    "id": 46,
    "title": "Deer",
    "image": "assets/images/pool/card_46.jpg",
    "pct_x": 55.0,
    "pct_y_top": 15.0,
    "pct_y_bot": 57.9,
    "hint": "Look at the top-right branch tip of the deer's antler."
  },
  {
    "id": 47,
    "title": "Squirrel",
    "image": "assets/images/pool/card_47.jpg",
    "pct_x": 75.7,
    "pct_y_top": 26.6,
    "pct_y_bot": 68.6,
    "hint": "Look at the inner curved line on the squirrel's tail."
  },
  {
    "id": 48,
    "title": "Hedgehog",
    "image": "assets/images/pool/card_48.jpg",
    "pct_x": 62.4,
    "pct_y_top": 19.0,
    "pct_y_bot": 58.6,
    "hint": "Look at the shape of the spines on the right side of the hedgehog's back."
  },
  {
    "id": 49,
    "title": "Bear",
    "image": "assets/images/pool/card_49.jpg",
    "pct_x": 67.7,
    "pct_y_top": 47.7,
    "pct_y_bot": 90.2,
    "hint": "Look at the center paw pad on the bear's right foot.",
    "radius": 8.5
  },
  {
    "id": 50,
    "title": "Penguin",
    "image": "assets/images/pool/card_50.jpg",
    "pct_x": 50.0,
    "pct_y_top": 26.7,
    "pct_y_bot": 69.3,
    "hint": "Look at the dividing line on the penguin's beak.",
    "radius": 8.5
  },
  {
    "id": 51,
    "title": "Owl",
    "image": "assets/images/pool/card_51.jpg",
    "pct_x": 59.0,
    "pct_y_top": 26.6,
    "pct_y_bot": 68.4,
    "hint": "Notice the thickness of the black outline around the owl's right eye.",
    "radius": 10.5
  },
  {
    "id": 52,
    "title": "Parrot",
    "image": "assets/images/pool/card_52.jpg",
    "pct_x": 51.1,
    "pct_y_top": 33.3,
    "pct_y_bot": 74.2,
    "hint": "Look at the curved line across the parrot's wing."
  },
  {
    "id": 53,
    "title": "Peacock",
    "image": "assets/images/pool/card_53.jpg",
    "pct_x": 65.3,
    "pct_y_top": 20.2,
    "pct_y_bot": 62.1,
    "hint": "Look at the blue eye-spot on the top-right peacock tail feather."
  },
  {
    "id": 54,
    "title": "Duck",
    "image": "assets/images/pool/card_54.jpg",
    "pct_x": 61.6,
    "pct_y_top": 38.7,
    "pct_y_bot": 79.7,
    "hint": "Look closely at the edge of the duck's wingtip.",
    "radius": 9.0
  },
  {
    "id": 55,
    "title": "Turtle",
    "image": "assets/images/pool/card_55.jpg",
    "pct_x": 64.9,
    "pct_y_top": 25.6,
    "pct_y_bot": 66.0,
    "hint": "Look at the diagonal dividing line on the top-right of the turtle's shell."
  },
  {
    "id": 56,
    "title": "Frog",
    "image": "assets/images/pool/card_56.jpg",
    "pct_x": 73.0,
    "pct_y_top": 49.7,
    "pct_y_bot": 91.0,
    "hint": "Notice the length of the toe on the frog's right hind foot."
  },
  {
    "id": 57,
    "title": "Chameleon",
    "image": "assets/images/pool/card_57.jpg",
    "pct_x": 75.8,
    "pct_y_top": 40.9,
    "pct_y_bot": 78.7,
    "hint": "Look at the inner spiral tip of the chameleon's tail.",
    "radius": 8.0
  },
  {
    "id": 58,
    "title": "Goldfish",
    "image": "assets/images/pool/card_58.jpg",
    "pct_x": 79.2,
    "pct_y_top": 25.3,
    "pct_y_bot": 63.6,
    "hint": "Look at the line tip in the upper part of the goldfish's tail fin."
  },
  {
    "id": 59,
    "title": "Seahorse",
    "image": "assets/images/pool/card_59.jpg",
    "pct_x": 60.0,
    "pct_y_top": 31.1,
    "pct_y_bot": 71.4,
    "hint": "Look at the black line inside the seahorse's dorsal fin.",
    "radius": 9.0
  },
  {
    "id": 60,
    "title": "Octopus",
    "image": "assets/images/pool/card_60.jpg",
    "pct_x": 77.5,
    "pct_y_top": 24.1,
    "pct_y_bot": 66.3,
    "hint": "Look at the shape of the suction cup near the top-right tentacle tip."
  },
  {
    "id": 61,
    "title": "Butterfly",
    "image": "assets/images/pool/card_61.jpg",
    "pct_x": 76.2,
    "pct_y_top": 20.9,
    "pct_y_bot": 61.6,
    "hint": "Look at the blue spot near the top-right wingtip of the butterfly."
  },
  {
    "id": 62,
    "title": "Ladybug",
    "image": "assets/images/pool/card_62.jpg",
    "pct_x": 62.3,
    "pct_y_top": 16.1,
    "pct_y_bot": 56.8,
    "hint": "Notice the size of the yellow tip on the right antenna."
  },
  {
    "id": 63,
    "title": "Snail",
    "image": "assets/images/pool/card_63.jpg",
    "pct_x": 57.7,
    "pct_y_top": 36.0,
    "pct_y_bot": 73.6,
    "hint": "Look at the inner spiral line on the snail's shell."
  },
  {
    "id": 64,
    "title": "Sunflower",
    "image": "assets/images/pool/card_64.jpg",
    "pct_x": 65.0,
    "pct_y_top": 33.8,
    "pct_y_bot": 76.5,
    "hint": "Look at the midrib vein on the right leaf of the sunflower.",
    "radius": 8.0
  },
  {
    "id": 65,
    "title": "Bike Helmet",
    "image": "assets/images/pool/card_65.jpg",
    "pct_x": 69.0,
    "pct_y_top": 29.4,
    "pct_y_bot": 66.9,
    "hint": "Notice the length of the air vent at the back of the helmet.",
    "radius": 14.0
  },
  {
    "id": 66,
    "title": "Watering Can",
    "image": "assets/images/pool/card_66.jpg",
    "pct_x": 79.0,
    "pct_y_top": 35.0,
    "pct_y_bot": 73.0,
    "hint": "Look at the inner gap of the watering can's handle.",
    "radius": 12.5
  },
  {
    "id": 67,
    "title": "Traffic Light",
    "image": "assets/images/pool/card_67.jpg",
    "pct_x": 50.0,
    "pct_y_top": 34.0,
    "pct_y_bot": 74.0,
    "hint": "Look at the rim around the center yellow light.",
    "radius": 10.0
  },
  {
    "id": 68,
    "title": "Desk Fan",
    "image": "assets/images/pool/card_68.jpg",
    "pct_x": 67.0,
    "pct_y_top": 24.0,
    "pct_y_bot": 65.0,
    "hint": "Look at the fan grille bars on the upper-right side.",
    "radius": 9.0
  },
  {
    "id": 69,
    "title": "Flashlight",
    "image": "assets/images/pool/card_69.jpg",
    "pct_x": 51.0,
    "pct_y_top": 38.0,
    "pct_y_bot": 73.0,
    "hint": "Look at the shape of the flashlight power button.",
    "radius": 10.0
  },
  {
    "id": 70,
    "title": "Padlock",
    "image": "assets/images/pool/card_70.jpg",
    "pct_x": 50.0,
    "pct_y_top": 44.0,
    "pct_y_bot": 84.0,
    "hint": "Notice the vertical tail length of the keyhole."
  },
  {
    "id": 71,
    "title": "Stapler",
    "image": "assets/images/pool/card_71.jpg",
    "pct_x": 23.0,
    "pct_y_top": 35.5,
    "pct_y_bot": 73.3,
    "hint": "Look at the rectangular slot near the front tip of the stapler.",
    "radius": 9.0
  },
  {
    "id": 72,
    "title": "Tape Dispenser",
    "image": "assets/images/pool/card_72.jpg",
    "pct_x": 41.6,
    "pct_y_top": 31.3,
    "pct_y_bot": 69.0,
    "hint": "Notice the size of the center hole in the tape roll.",
    "radius": 11.5
  },
  {
    "id": 73,
    "title": "Whistle",
    "image": "assets/images/pool/card_73.jpg",
    "pct_x": 46.0,
    "pct_y_top": 30.0,
    "pct_y_bot": 67.0,
    "hint": "Look at the corner of the sound slot on top of the whistle.",
    "radius": 14.5
  },
  {
    "id": 74,
    "title": "USB Flash Drive",
    "image": "assets/images/pool/card_74.jpg",
    "pct_x": 19.4,
    "pct_y_top": 35.0,
    "pct_y_bot": 69.5,
    "hint": "Look at the top hole on the metal USB connector.",
    "radius": 8.5
  },
  {
    "id": 75,
    "title": "Headphones",
    "image": "assets/images/pool/card_75.jpg",
    "pct_x": 64.0,
    "pct_y_top": 41.0,
    "pct_y_bot": 81.0,
    "hint": "Look at the inner gap of the right ear cup.",
    "radius": 9.5
  },
  {
    "id": 76,
    "title": "Computer Mouse",
    "image": "assets/images/pool/card_76.jpg",
    "pct_x": 50.0,
    "pct_y_top": 25.0,
    "pct_y_bot": 65.0,
    "hint": "Count the notches on the mouse scroll wheel.",
    "radius": 8.0
  },
  {
    "id": 77,
    "title": "Game Controller",
    "image": "assets/images/pool/card_77.jpg",
    "pct_x": 24.5,
    "pct_y_top": 31.5,
    "pct_y_bot": 70.0,
    "hint": "Look at the left arm of the cross-shaped D-pad."
  },
  {
    "id": 78,
    "title": "Binoculars",
    "image": "assets/images/pool/card_78.jpg",
    "pct_x": 61.0,
    "pct_y_top": 44.0,
    "pct_y_bot": 84.0,
    "hint": "Notice the thickness of the right lens rim.",
    "radius": 17.0
  },
  {
    "id": 79,
    "title": "Microscope",
    "image": "assets/images/pool/card_79.jpg",
    "pct_x": 62.0,
    "pct_y_top": 38.0,
    "pct_y_bot": 79.0,
    "hint": "Notice the size of the center hole on the focus knob."
  },
  {
    "id": 80,
    "title": "Telescope",
    "image": "assets/images/pool/card_80.jpg",
    "pct_x": 63.0,
    "pct_y_top": 48.0,
    "pct_y_bot": 86.6,
    "hint": "Look at the foot cap on the rightmost tripod leg."
  },
  {
    "id": 81,
    "title": "Weighing Scale",
    "image": "assets/images/pool/card_81.jpg",
    "pct_x": 57.4,
    "pct_y_top": 28.5,
    "pct_y_bot": 70.2,
    "hint": "Look at the dial tick mark near the 1 o'clock position."
  },
  {
    "id": 82,
    "title": "Bell",
    "image": "assets/images/pool/card_82.jpg",
    "pct_x": 50.0,
    "pct_y_top": 47.5,
    "pct_y_bot": 87.3,
    "hint": "Look at the shape of the clapper beneath the bell."
  },
  {
    "id": 83,
    "title": "Guitar",
    "image": "assets/images/pool/card_83.jpg",
    "pct_x": 50.0,
    "pct_y_top": 37.5,
    "pct_y_bot": 80.4,
    "hint": "Notice the size of the sound hole in the center of the guitar body.",
    "radius": 10.5
  },
  {
    "id": 84,
    "title": "Snare Drum",
    "image": "assets/images/pool/card_84.jpg",
    "pct_x": 40.4,
    "pct_y_top": 42.3,
    "pct_y_bot": 80.4,
    "hint": "Look at the black groove in the second drum lug from the left."
  },
  {
    "id": 85,
    "title": "Violin",
    "image": "assets/images/pool/card_85.jpg",
    "pct_x": 56.6,
    "pct_y_top": 17.5,
    "pct_y_bot": 60.5,
    "hint": "Look at the shape of the tuning peg on the upper-right side."
  },
  {
    "id": 86,
    "title": "Rolling Pin",
    "image": "assets/images/pool/card_86.jpg",
    "pct_x": 80.0,
    "pct_y_top": 38.5,
    "pct_y_bot": 71.7,
    "hint": "Count the rings on the right handle of the rolling pin."
  },
  {
    "id": 87,
    "title": "Chef Hat",
    "image": "assets/images/pool/card_87.jpg",
    "pct_x": 69.0,
    "pct_y_top": 40.0,
    "pct_y_bot": 80.3,
    "hint": "Look at the rightmost seam line on the chef hat.",
    "radius": 8.0
  },
  {
    "id": 88,
    "title": "Treasure Chest",
    "image": "assets/images/pool/card_88.jpg",
    "pct_x": 43.6,
    "pct_y_top": 37.3,
    "pct_y_bot": 77.4,
    "hint": "Look at the black keyhole slot in the center of the chest lock plate."
  },
  {
    "id": 89,
    "title": "Toy Train",
    "image": "assets/images/pool/card_89.jpg",
    "pct_x": 78.0,
    "pct_y_top": 31.8,
    "pct_y_bot": 72.4,
    "hint": "Look at the bottom-right corner of the train cab window."
  },
  {
    "id": 90,
    "title": "Hot Air Balloon",
    "image": "assets/images/pool/card_90.jpg",
    "pct_x": 56.1,
    "pct_y_top": 45.6,
    "pct_y_bot": 87.0,
    "hint": "Look at the vertical weave lines in the balloon basket."
  },
  {
    "id": 91,
    "title": "Hourglass",
    "image": "assets/images/pool/card_91.jpg",
    "pct_x": 50.0,
    "pct_y_top": 33.3,
    "pct_y_bot": 74.0,
    "hint": "Notice the width of the narrow glass neck in the middle of the hourglass.",
    "radius": 9.0
  },
  {
    "id": 92,
    "title": "Lantern",
    "image": "assets/images/pool/card_92.jpg",
    "pct_x": 50.0,
    "pct_y_top": 18.0,
    "pct_y_bot": 61.0,
    "hint": "Look at the inner gap of the lantern's carrying handle.",
    "radius": 19.0
  },
  {
    "id": 93,
    "title": "Spray Bottle",
    "image": "assets/images/pool/card_93.jpg",
    "pct_x": 42.3,
    "pct_y_top": 25.5,
    "pct_y_bot": 67.0,
    "hint": "Look at the gap between the trigger and the bottle neck."
  },
  {
    "id": 94,
    "title": "Pencil Sharpener",
    "image": "assets/images/pool/card_94.jpg",
    "pct_x": 33.3,
    "pct_y_top": 42.3,
    "pct_y_bot": 81.0,
    "hint": "Look at the yellow rim around the pencil insertion hole.",
    "radius": 12.0
  }
];

// ==========================================================================
// Web Audio Sound Synthesizer (Zero External Dependencies)
// ==========================================================================
class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, type, duration, startTime = 0, gainLevel = 0.15) {
    if (!this.enabled || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTime);
      gain.gain.setValueAtTime(gainLevel, this.ctx.currentTime + startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + startTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(this.ctx.currentTime + startTime);
      osc.stop(this.ctx.currentTime + startTime + duration);
    } catch (e) {
      // Audio fallback fail silently
    }
  }

  correct() {
    this.init();
    // Cheerful 3-tone arpeggio (C5 -> E5 -> G5)
    this.playTone(523.25, 'sine', 0.18, 0.0, 0.2);
    this.playTone(659.25, 'sine', 0.22, 0.1, 0.2);
    this.playTone(783.99, 'sine', 0.35, 0.2, 0.25);
  }

  wrong() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;

      // Layer 1: Punchy Impact Kick (Fast percussive transient)
      const kickOsc = this.ctx.createOscillator();
      const kickGain = this.ctx.createGain();
      kickOsc.type = 'sine';
      kickOsc.frequency.setValueAtTime(260, now);
      kickOsc.frequency.exponentialRampToValueAtTime(45, now + 0.08);
      kickGain.gain.setValueAtTime(0.35, now);
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      kickOsc.connect(kickGain);
      kickGain.connect(this.ctx.destination);
      kickOsc.start(now);
      kickOsc.stop(now + 0.09);

      // Layer 2: Dramatic Descending Arcade Bwoomp (Warm filtered sawtooth)
      const buzz1 = this.ctx.createOscillator();
      const buzzGain1 = this.ctx.createGain();
      buzz1.type = 'sawtooth';
      buzz1.frequency.setValueAtTime(196, now + 0.02);
      buzz1.frequency.exponentialRampToValueAtTime(98, now + 0.22);
      buzzGain1.gain.setValueAtTime(0.22, now + 0.02);
      buzzGain1.gain.exponentialRampToValueAtTime(0.001, now + 0.23);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.24);

      buzz1.connect(filter);
      filter.connect(buzzGain1);
      buzzGain1.connect(this.ctx.destination);
      buzz1.start(now + 0.02);
      buzz1.stop(now + 0.24);

      // Layer 3: Sub-bass Tension Wobble (Bouncy game error tone)
      const buzz2 = this.ctx.createOscillator();
      const buzzGain2 = this.ctx.createGain();
      buzz2.type = 'triangle';
      buzz2.frequency.setValueAtTime(155, now + 0.08);
      buzz2.frequency.exponentialRampToValueAtTime(70, now + 0.27);
      buzzGain2.gain.setValueAtTime(0.25, now + 0.08);
      buzzGain2.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
      buzz2.connect(buzzGain2);
      buzzGain2.connect(this.ctx.destination);
      buzz2.start(now + 0.08);
      buzz2.stop(now + 0.28);
    } catch(e) {}
  }

  hint() {
    this.init();
    this.playTone(440, 'sine', 0.1, 0.0, 0.15);
    this.playTone(880, 'sine', 0.25, 0.08, 0.15);
  }

  fanfare() {
    this.init();
    const melody = [523, 659, 784, 1046];
    melody.forEach((f, i) => {
      this.playTone(f, 'triangle', 0.3, i * 0.12, 0.2);
    });
  }
}

const sfx = new SoundFX();

// ==========================================================================
// Confetti Animation Engine
// ==========================================================================
class ConfettiEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.running = false;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  fire(count = 80) {
    const colors = ['#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6', '#EF4444'];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: this.canvas.width / 2 + (Math.random() - 0.5) * 200,
        y: this.canvas.height / 2 + (Math.random() - 0.5) * 100,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 12 - 4,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 10,
        life: 1.0,
        decay: Math.random() * 0.015 + 0.01
      });
    }
    if (!this.running) {
      this.running = true;
      this.loop();
    }
  }

  loop() {
    if (!this.running) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28; // gravity
      p.rotation += p.vRot;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > this.canvas.height) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rotation * Math.PI) / 180);
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = Math.max(0, p.life);
      this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      this.ctx.restore();
    }

    if (this.particles.length > 0) {
      requestAnimationFrame(() => this.loop());
    } else {
      this.running = false;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
}

// ==========================================================================
// Game Controller State
// ==========================================================================
class GameApp {
  constructor() {
    this.currentLevelIdx = 0;
    this.mode = 'casual'; // 'casual' | 'challenge'
    this.hintsLeft = 3;
    this.timerSeconds = 60;
    this.timerInterval = null;
    this.lives = 3;
    this.levelStartTime = Date.now();
    this.isLevelFinished = false;

    // Load saved progress from LocalStorage
    this.savedData = this.loadStorage();

    this.confetti = new ConfettiEngine('confetti-canvas');
    this.initDOM();
    this.bindEvents();
    this.loadLevel(this.currentLevelIdx);
    this.updateStatsUI();
  }

  loadStorage() {
    try {
      const raw = localStorage.getItem('spot_diff_save');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      unlockedLevel: 0, // 0-indexed (Level 1)
      stars: Array(LEVELS.length).fill(0),
      totalScore: 0
    };
  }

  saveStorage() {
    try {
      localStorage.setItem('spot_diff_save', JSON.stringify(this.savedData));
    } catch (e) {}
  }

  initDOM() {
    this.dom = {
      cardImage: document.getElementById('card-image'),
      imageWrapper: document.getElementById('image-wrapper'),
      cardStage: document.getElementById('card-stage'),
      levelNumTag: document.getElementById('level-number-tag'),
      levelTitle: document.getElementById('level-title-display'),
      markerTop: document.getElementById('marker-top'),
      markerBot: document.getElementById('marker-bot'),
      hintTop: document.getElementById('hint-indicator-top'),
      hintBot: document.getElementById('hint-indicator-bot'),
      hintBox: document.getElementById('hint-box'),
      hintText: document.getElementById('hint-text'),
      hintCount: document.getElementById('hint-count'),
      btnCloseHint: document.getElementById('btn-close-hint'),
      btnHint: document.getElementById('btn-hint'),
      modeBadge: document.getElementById('mode-badge'),
      btnSwitchMode: document.getElementById('btn-switch-mode'),
      totalStars: document.getElementById('total-stars'),
      timerContainer: document.getElementById('timer-container'),
      timerDisplay: document.getElementById('timer-display'),
      livesContainer: document.getElementById('lives-container'),
      livesDisplay: document.getElementById('lives-display'),
      btnSound: document.getElementById('btn-sound'),
      btnLevels: document.getElementById('btn-levels'),
      btnHelp: document.getElementById('btn-help'),
      btnHome: document.getElementById('btn-home'),
      btnPrevLevel: document.getElementById('btn-prev-level'),
      btnNextLevel: document.getElementById('btn-next-level'),
      clickLayer: document.getElementById('click-feedback-layer'),
      // Modals
      modalSuccess: document.getElementById('modal-success'),
      modalGameOver: document.getElementById('modal-gameover'),
      modalLevels: document.getElementById('modal-levels'),
      modalHelp: document.getElementById('modal-help'),
      modalCert: document.getElementById('modal-certificate'),
      levelsGrid: document.getElementById('levels-grid'),
      summaryTime: document.getElementById('summary-time'),
      summaryScore: document.getElementById('summary-score'),
      modalStars: document.getElementById('modal-stars'),
      btnReplay: document.getElementById('btn-replay'),
      btnNext: document.getElementById('btn-next'),
      btnRetry: document.getElementById('btn-retry'),
      btnCloseLevels: document.getElementById('btn-close-levels'),
      btnCloseHelp: document.getElementById('btn-close-help'),
      btnGotIt: document.getElementById('btn-got-it'),
      certCanvas: document.getElementById('cert-canvas'),
      playerNameInput: document.getElementById('player-name-input'),
      btnRenderCert: document.getElementById('btn-render-cert'),
      btnDownloadCert: document.getElementById('btn-download-cert'),
      btnCloseCert: document.getElementById('btn-close-cert')
    };
  }

  bindEvents() {
    // Click on Card Image
    this.dom.imageWrapper.addEventListener('click', (e) => this.handleCardClick(e));

    // Nav buttons
    this.dom.btnPrevLevel.addEventListener('click', () => {
      if (this.currentLevelIdx > 0) this.loadLevel(this.currentLevelIdx - 1);
    });
    this.dom.btnNextLevel.addEventListener('click', () => {
      if (this.currentLevelIdx < LEVELS.length - 1) this.loadLevel(this.currentLevelIdx + 1);
    });

    // Hint
    this.dom.btnHint.addEventListener('click', () => this.useHint());
    this.dom.btnCloseHint.addEventListener('click', () => {
      this.dom.hintBox.style.display = 'none';
    });

    // Mode Toggle
    this.dom.btnSwitchMode.addEventListener('click', () => this.toggleMode());

    // Sound Toggle
    this.dom.btnSound.addEventListener('click', () => {
      sfx.enabled = !sfx.enabled;
      this.dom.btnSound.textContent = sfx.enabled ? '🔊' : '🔇';
    });

    // Modal Triggers
    this.dom.btnLevels.addEventListener('click', () => this.openLevelsModal());
    this.dom.btnCloseLevels.addEventListener('click', () => this.dom.modalLevels.style.display = 'none');
    this.dom.btnHelp.addEventListener('click', () => this.dom.modalHelp.style.display = 'flex');
    this.dom.btnCloseHelp.addEventListener('click', () => this.dom.modalHelp.style.display = 'none');
    this.dom.btnGotIt.addEventListener('click', () => this.dom.modalHelp.style.display = 'none');
    if (this.dom.btnHome) {
      this.dom.btnHome.addEventListener('click', () => this.openLevelsModal());
    }

    // Modal Actions
    this.dom.btnReplay.addEventListener('click', () => {
      this.dom.modalSuccess.style.display = 'none';
      this.loadLevel(this.currentLevelIdx);
    });
    this.dom.btnNext.addEventListener('click', () => {
      this.dom.modalSuccess.style.display = 'none';
      if (this.currentLevelIdx < LEVELS.length - 1) {
        this.loadLevel(this.currentLevelIdx + 1);
      } else {
        this.openCertificateModal();
      }
    });
    this.dom.btnRetry.addEventListener('click', () => {
      this.dom.modalGameOver.style.display = 'none';
      this.loadLevel(this.currentLevelIdx);
    });

    // Certificate
    this.dom.btnRenderCert.addEventListener('click', () => this.renderCertificate());
    this.dom.btnDownloadCert.addEventListener('click', () => this.downloadCertificate());
    this.dom.btnCloseCert.addEventListener('click', () => this.dom.modalCert.style.display = 'none');
  }

  loadLevel(idx) {
    clearInterval(this.timerInterval);
    this.currentLevelIdx = idx;
    this.isLevelFinished = false;
    const lvl = LEVELS[idx];

    // Reset Markers & Hint Box
    this.dom.markerTop.style.display = 'none';
    this.dom.markerBot.style.display = 'none';
    this.dom.hintTop.style.display = 'none';
    this.dom.hintBot.style.display = 'none';
    this.dom.hintBox.style.display = 'none';

    // Position Markers
    this.dom.markerTop.style.left = `${lvl.pct_x}%`;
    this.dom.markerTop.style.top = `${lvl.pct_y_top}%`;
    this.dom.markerBot.style.left = `${lvl.pct_x}%`;
    this.dom.markerBot.style.top = `${lvl.pct_y_bot}%`;

    this.dom.hintTop.style.left = `${lvl.pct_x}%`;
    this.dom.hintTop.style.top = `${lvl.pct_y_top}%`;
    this.dom.hintBot.style.left = `${lvl.pct_x}%`;
    this.dom.hintBot.style.top = `${lvl.pct_y_bot}%`;

    // Set Text & Image
    this.dom.levelNumTag.textContent = `Level ${idx + 1} of ${LEVELS.length}`;
    this.dom.levelTitle.textContent = lvl.title;
    this.dom.cardImage.src = lvl.image;
    this.preloadUpcomingLevels(idx);

    // Nav Arrows state
    this.dom.btnPrevLevel.disabled = (idx === 0);
    this.dom.btnNextLevel.disabled = (idx >= LEVELS.length - 1);

    // Reset Hints
    this.hintsLeft = (this.mode === 'casual') ? 5 : 2;
    this.dom.hintCount.textContent = this.hintsLeft;
    this.dom.btnHint.disabled = false;

    // Reset Timers & Lives
    this.levelStartTime = Date.now();
    if (this.mode === 'challenge') {
      this.timerSeconds = 60;
      this.lives = 3;
      this.updateLivesUI();
      this.startTimer();
    }
  }

  preloadUpcomingLevels(idx) {
    if (!this._imageCache) this._imageCache = new Map();
    for (let offset = 1; offset <= 3; offset++) {
      const nextLvl = LEVELS[(idx + offset) % LEVELS.length];
      if (nextLvl && nextLvl.image && !this._imageCache.has(nextLvl.image)) {
        const img = new Image();
        img.decoding = 'async';
        img.src = nextLvl.image;
        this._imageCache.set(nextLvl.image, img);
      }
    }
  }

  startTimer() {
    this.updateTimerDisplay();
    this.timerInterval = setInterval(() => {
      this.timerSeconds--;
      this.updateTimerDisplay();

      if (this.timerSeconds <= 0) {
        clearInterval(this.timerInterval);
        this.triggerGameOver();
      }
    }, 1000);
  }

  updateTimerDisplay() {
    this.dom.timerDisplay.textContent = `${this.timerSeconds}s`;
    if (this.timerSeconds <= 10) {
      this.dom.timerContainer.classList.add('urgent');
    } else {
      this.dom.timerContainer.classList.remove('urgent');
    }
  }

  updateLivesUI() {
    let hearts = '';
    for (let i = 0; i < 3; i++) {
      hearts += (i < this.lives) ? '❤️' : '🖤';
    }
    this.dom.livesDisplay.textContent = hearts;
  }

  toggleMode() {
    if (this.mode === 'casual') {
      this.mode = 'challenge';
      this.dom.modeBadge.textContent = 'Challenge Mode';
      this.dom.modeBadge.style.background = '#FEE2E2';
      this.dom.modeBadge.style.color = '#DC2626';
      this.dom.btnSwitchMode.innerHTML = '<span class="btn-emoji">🌱</span><span class="btn-text">Casual Mode</span>';
      this.dom.timerContainer.style.display = 'flex';
      this.dom.livesContainer.style.display = 'flex';
    } else {
      this.mode = 'casual';
      this.dom.modeBadge.textContent = 'Casual Mode';
      this.dom.modeBadge.style.background = '#E0E7FF';
      this.dom.modeBadge.style.color = '#4F46E5';
      this.dom.btnSwitchMode.innerHTML = '<span class="btn-emoji">⚡</span><span class="btn-text">Challenge Mode</span>';
      this.dom.timerContainer.style.display = 'none';
      this.dom.livesContainer.style.display = 'none';
    }
    this.loadLevel(this.currentLevelIdx);
  }

  handleCardClick(e) {
    if (this.isLevelFinished) return;

    const rect = this.dom.cardImage.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    const lvl = LEVELS[this.currentLevelIdx];
    const aspect = rect.height / rect.width; // account for vertical elongation

    // Calculate distance to Top Target and Bottom Target
    const distTop = Math.hypot(clickX - lvl.pct_x, (clickY - lvl.pct_y_top) / aspect);
    const distBot = Math.hypot(clickX - lvl.pct_x, (clickY - lvl.pct_y_bot) / aspect);

    // Generous touch tolerance (adaptive per level)
    const tolerance = lvl.radius || 6.5;

    if (distTop <= tolerance || distBot <= tolerance) {
      // SUCCESS!
      this.onDifferenceFound();
    } else {
      // MISS!
      this.onWrongClick(clickX, clickY);
    }
  }

  onDifferenceFound() {
    this.isLevelFinished = true;
    clearInterval(this.timerInterval);

    // Sound
    sfx.correct();

    // Show Markers on Both Halves
    this.dom.markerTop.style.display = 'block';
    this.dom.markerBot.style.display = 'block';

    // Confetti
    this.confetti.fire(70);

    // Calculate Stars & Score
    const elapsedSec = Math.round((Date.now() - this.levelStartTime) / 1000);
    let starsEarned = 3;
    if (this.mode === 'challenge') {
      if (elapsedSec > 35) starsEarned = 1;
      else if (elapsedSec > 20) starsEarned = 2;
    }
    const scoreEarned = starsEarned * 100 + Math.max(0, 60 - elapsedSec) * 5;

    // Update Storage
    if (starsEarned > this.savedData.stars[this.currentLevelIdx]) {
      this.savedData.stars[this.currentLevelIdx] = starsEarned;
    }
    if (this.currentLevelIdx + 1 > this.savedData.unlockedLevel) {
      this.savedData.unlockedLevel = Math.min(LEVELS.length - 1, this.currentLevelIdx + 1);
    }
    this.savedData.totalScore += scoreEarned;
    this.saveStorage();
    this.updateStatsUI();

    // Show Success Modal after short animation delay
    setTimeout(() => {
      this.dom.summaryTime.textContent = `${elapsedSec} sec`;
      this.dom.summaryScore.textContent = `+${scoreEarned} pts`;

      let starsHtml = '';
      for (let s = 0; s < 3; s++) {
        starsHtml += `<span class="star-icon ${s < starsEarned ? 'glow' : ''}">${s < starsEarned ? '⭐' : '☆'}</span>`;
      }
      this.dom.modalStars.innerHTML = starsHtml;

      if (this.currentLevelIdx === LEVELS.length - 1) {
        this.dom.btnNext.textContent = '🏆 Claim Certificate!';
      } else {
        this.dom.btnNext.textContent = 'Next Level ➡️';
      }

      this.dom.modalSuccess.style.display = 'flex';
    }, 700);
  }

  onWrongClick(pctX, pctY) {
    sfx.wrong();

    // Visual Feedback (floating cross)
    const feedback = document.createElement('div');
    feedback.className = 'wrong-feedback';
    feedback.textContent = '❌';
    feedback.style.left = `${pctX}%`;
    feedback.style.top = `${pctY}%`;
    this.dom.clickLayer.appendChild(feedback);
    setTimeout(() => feedback.remove(), 600);

    // Shake Stage
    this.dom.cardStage.classList.add('shake-stage');
    setTimeout(() => this.dom.cardStage.classList.remove('shake-stage'), 400);

    // Penalty in Challenge Mode
    if (this.mode === 'challenge') {
      this.lives--;
      this.updateLivesUI();
      if (this.lives <= 0) {
        clearInterval(this.timerInterval);
        this.triggerGameOver();
      }
    }
  }

  useHint() {
    if (this.hintsLeft <= 0 || this.isLevelFinished) return;
    this.hintsLeft--;
    this.dom.hintCount.textContent = this.hintsLeft;
    if (this.hintsLeft === 0) this.dom.btnHint.disabled = true;

    sfx.hint();

    const lvl = LEVELS[this.currentLevelIdx];
    this.dom.hintText.textContent = lvl.hint;
    this.dom.hintBox.style.display = 'flex';

    // Show pulsing hint indicator for 3 seconds
    this.dom.hintTop.style.display = 'block';
    this.dom.hintBot.style.display = 'block';
    setTimeout(() => {
      this.dom.hintTop.style.display = 'none';
      this.dom.hintBot.style.display = 'none';
    }, 3500);
  }

  triggerGameOver() {
    sfx.wrong();
    this.dom.modalGameOver.style.display = 'flex';
  }

  updateStatsUI() {
    const totalStars = this.savedData.stars.reduce((a, b) => a + b, 0);
    this.dom.totalStars.textContent = `${totalStars} / ${LEVELS.length * 3}`;
  }

  openLevelsModal() {
    this.dom.levelsGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const item = document.createElement('div');
      const isLocked = idx > this.savedData.unlockedLevel;
      const isActive = idx === this.currentLevelIdx;
      const starsCount = this.savedData.stars[idx];

      item.className = `level-select-item ${isActive ? 'active' : ''} ${isLocked ? 'locked' : ''}`;
      item.innerHTML = `
        <span class="item-num">${isLocked ? '🔒' : idx + 1}</span>
        <span class="item-stars">${'⭐'.repeat(starsCount)}${'☆'.repeat(3 - starsCount)}</span>
      `;

      if (!isLocked) {
        item.addEventListener('click', () => {
          this.dom.modalLevels.style.display = 'none';
          this.loadLevel(idx);
        });
      }
      this.dom.levelsGrid.appendChild(item);
    });
    this.dom.modalLevels.style.display = 'flex';
  }

  openCertificateModal() {
    sfx.fanfare();
    this.confetti.fire(120);
    this.dom.modalCert.style.display = 'flex';
    this.renderCertificate();
  }

  renderCertificate() {
    const canvas = this.dom.certCanvas;
    const ctx = canvas.getContext('2d');
    const name = this.dom.playerNameInput.value.trim() || 'Eagle-Eye Master Detective';

    // Background Parchment
    ctx.fillStyle = '#FCFBF7';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Decorative Borders
    ctx.strokeStyle = '#D4AF37'; // Gold
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    ctx.strokeStyle = '#312E81'; // Navy Accent
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

    // Header Badge
    ctx.textAlign = 'center';
    ctx.fillStyle = '#312E81';
    ctx.font = 'bold 36px "Mali", cursive, sans-serif';
    ctx.fillText('CERTIFICATE OF ACHIEVEMENT', canvas.width / 2, 110);

    ctx.fillStyle = '#D97706';
    ctx.font = 'bold 20px "Sarabun", sans-serif';
    ctx.fillText('★ Spot The Difference Challenge Champion ★', canvas.width / 2, 148);

    // Recipient Line
    ctx.fillStyle = '#64748B';
    ctx.font = '16px "Sarabun", sans-serif';
    ctx.fillText('This certificate is proudly presented to', canvas.width / 2, 210);

    // Player Name
    ctx.fillStyle = '#1E1B4B';
    ctx.font = 'bold 38px "Sarabun", sans-serif';
    ctx.fillText(name, canvas.width / 2, 270);

    // Underline
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 200, 285);
    ctx.lineTo(canvas.width / 2 + 200, 285);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Achievement Description
    ctx.fillStyle = '#334155';
    ctx.font = '18px "Sarabun", sans-serif';
    ctx.fillText('for demonstrating sharp observation, focus, and attention to detail', canvas.width / 2, 340);
    ctx.fillText('by completing all 10 challenging levels with excellence.', canvas.width / 2, 372);

    // Author Photo Logo Badge (Crisp & Balanced)
    const badgeX = canvas.width / 2;
    const badgeY = 448;
    const badgeR = 36;

    ctx.save();
    // Outer Gold Halo
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, badgeR + 3, 0, Math.PI * 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();

    // Badge Border
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner Circle Mask
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.clip();

    if (!this.certLogoImg) {
      this.certLogoImg = new Image();
      this.certLogoImg.src = 'assets/images/author-logo.png';
      this.certLogoImg.onload = () => this.renderCertificate();
    }

    if (this.certLogoImg && this.certLogoImg.complete && this.certLogoImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.certLogoImg, badgeX - badgeR, badgeY - badgeR, badgeR * 2, badgeR * 2);
    } else {
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '24px sans-serif';
      ctx.fillText('🦅', badgeX, badgeY + 8);
    }
    ctx.restore();

    // Date
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    ctx.fillStyle = '#64748B';
    ctx.font = '14px "Sarabun", sans-serif';
    ctx.fillText(`Issued on ${today}`, canvas.width / 2, 525);
  }

  downloadCertificate() {
    const link = document.createElement('a');
    link.download = 'EagleEye_Detective_Certificate.png';
    link.href = this.dom.certCanvas.toDataURL('image/png');
    link.click();
  }
}

// Start the game when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('image-wrapper')) {
    new GameApp();
  }
});
