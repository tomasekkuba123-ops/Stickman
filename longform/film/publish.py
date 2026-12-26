# titles, descriptions, chapters: python3 publish.py <n> <vo.js> -> text for YouTube
import json, re, sys
E = {
 2: ("Don't Wake Room 9", ["One guest. One million dollars. One rule: Room 9 must stay asleep until sunrise.", "Strawberry, Banana and Pineapple run the night shift. The hotel is not helping."],
     {"hook": "Shh", "rules": "The one rule", "fly": "The fly", "ice": "The ice machine", "cart": "The runaway cart", "dark": "Lights out", "fort": "Pillow fort", "sneeze": "The sneeze", "room9": "Room 9 opens", "million": "The million", "end": "Next time"}),
 3: ("Room 10 Ordered Fruit Salad", ["Room service, one order: fruit salad. The chefs are fruit.", "Now they have to fake it before the bell rings again."],
     {"hook": "The order", "panic": "Panic", "plan": "The plan", "fake": "Fake fruit", "taste": "Taste test", "send": "Sent back", "heat": "Too much heat", "cold": "The freezer", "straws": "Short straw", "hall": "The long hallway", "bowl": "In the bowl", "party": "Room 10", "end": "Next time"}),
 4: ("Don't Press The Red Button", ["Officer Pop leaves them alone on a space station with one rule: do not press the button.", "Then somebody starts knocking from the outside."],
     {"hook": "Banana. No.", "rules": "One rule", "stare": "The staring contest", "knock": "Knock knock", "cover": "Hide the button", "lever": "The other lever", "nepo": "Who is Nepo?", "robot": "The cleaning robot", "night": "Night shift", "wall": "Block the door", "press": "Pressed", "open": "The door opens", "truth": "What Nepo saw", "end": "Next time"}),
 5: ("We Rented A Haunted House For $1", ["A whole house for one dollar. No questions.", "The house is haunted. The ghost just didn't expect these three."],
     {"hook": "Behind you", "rent": "For rent: $1", "lights": "Flickering lights", "float": "The best chair ever", "jam": "GET OUT", "mirror": "The mirror", "dinner": "Dinner is served", "vacuum": "So dusty", "wash": "Laundry day", "giant": "Big form", "bed": "My bed", "pay": "The deal", "leave": "Same time tomorrow?", "end": "Next time"}),
 6: ("Stranded On A Desert Island", ["Day 47. No ship. No food. No hope.", "Rule one: always watch the sea. Nobody turn around."],
     {"hook": "Day 47", "crash": "Land!", "tally": "Counting the days", "drink": "Nature has ice", "fire": "I made fire", "egg": "The egg", "marco": "The jungle talks", "plane": "A plane!", "fries": "The potato tree", "rain": "Rain", "cream": "Who is touching my back?", "sad": "I miss doors", "raft": "The raft", "pop": "Dessert?", "turn": "Turn around", "bill": "The bill", "end": "Next time"}),
 7: ("Wash 317 Plates Or Never Leave", ["They owe the hotel $317. One dollar, one plate. Easy.", "But the counter only goes up. Somebody in this kitchen knows why."],
     {"hook": "Nobody breathe", "rules": "317 plates", "line": "I wash, you dry", "count": "Three hundred twenty?", "watch": "What do plates eat?", "soap": "One drop", "foam": "The manager", "throw": "We throw them", "last": "The last plate", "one": "Why does it say one?", "replay": "Rewind", "hold": "Just one crumb", "pop": "You are free", "crash": "The save", "bill": "The king's plate", "end": "Next time"}),
}
n = int(sys.argv[1]); T, D, C = E[n]; scn = json.loads(re.search(r"const SCN = (\[\[.*?\]\])", open(sys.argv[2]).read()).group(1))
print(f"TITLE\n{T}\n\nDESCRIPTION\n" + "\n".join(D) + "\n\nA 3D animated comedy with Strawberry, Banana and Pineapple. All characters, animation, music and sounds are made for this channel. Subtitles included.\n\nCHAPTERS")
last = -99
for s, a, d in scn:
    if s in C and a - last >= 10: print(f"{int(a) // 60}:{int(a) % 60:02d} {C[s]}"); last = a
print("\n#betterfruits #animation #3danimation #comedy")
