// This module is imported by the Worker. Only projected public fields go to phones.
const glossary = {
  "immediately": "立即",
  "available": "可提供的",
  "claimed": "声称",
  "refused": "拒绝",
  "instead": "代替，反而",
  "although": "虽然",
  "except": "除了",
  "unless": "除非",
  "remaining": "剩余的",
  "receipt": "收据",
  "entrance": "入口",
  "replacement": "替代品",
  "reservation": "预订",
  "cancelled": "取消",
  "delayed": "延误",
  "delivery": "递送",
  "schedule": "时间表",
  "arrangement": "安排",
  "assigned": "被分配的",
  "permission": "许可",
  "performance": "表演",
  "complaint": "投诉",
  "admitted": "获准进入",
  "witness": "目击者",
  "rehearsal": "彩排",
  "collected": "领取",
  "swapped": "交换了",
  "ordinary": "普通的",
  "relative": "亲属",
  "exhibition": "展览",
  "impostor": "冒牌者",
  "evidence": "证据",
  "mosquitoes": "蚊子",
  "indoors": "在室内",
  "dining": "用餐",
  "exchange": "交换",
  "served": "供应",
  "complete": "完整的",
  "expecting": "期待",
  "lemonade": "柠檬汽水",
  "directly": "直接地",
  "pier": "码头",
  "windscreen": "挡风玻璃",
  "coach": "长途客车",
  "coaches": "长途客车",
  "display": "展演",
  "recording": "录像",
  "tortoise": "陆龟",
  "weighing": "重量为",
  "kilograms": "千克",
  "whatever": "无论什么",
  "cottage": "小屋",
  "peacefully": "安静地",
  "originally": "原先",
  "planned": "计划好的",
  "theatre": "剧院",
  "usher": "引座员",
  "volunteer": "志愿者",
  "labels": "标签",
  "striped": "有条纹的",
  "original": "原来的",
  "accidentally": "意外地",
  "switched": "互换了",
  "delivered": "送到",
  "feather": "羽毛",
  "invitation": "请柬",
  "ballroom": "宴会厅",
  "cousin": "堂或表兄弟姐妹",
  "neighbour": "邻居",
  "twins": "双胞胎",
  "puppet": "木偶",
  "entertained": "招待表演",
  "inventor": "发明家",
  "invention": "发明",
  "judges": "评委",
  "ties": "平局",
  "supply": "供应量",
  "neither": "两者都不",
  "lift": "电梯",
  "neighbouring": "相邻的",
  "rooftop": "屋顶",
  "corridor": "走廊",
  "maintenance": "维修",
  "programme": "节目单",
  "preparations": "准备工作",
  "afterwards": "之后",
  "organiser": "组织者",
  "parcel": "包裹",
  "identification": "身份证明",
  "required": "所需的",
  "register": "登记册",
  "receptionist": "前台接待员",
  "valuable": "贵重的",
  "sculpture": "雕塑",
  "charity": "慈善",
  "borrowed": "借来的",
  "curtains": "窗帘",
  "opposite": "另一边的",
  "remained": "仍然",
  "convention": "大会",
  "attended": "参加了",
  "venue": "场地",
  "floating": "漂浮的",
  "skeletons": "骷髅",
  "sealed": "密封的",
  "exchanged": "交换了",
  "beneath": "在……下方",
  "unchanged": "不变的",
  "fortunately": "幸运地",
  "unfortunately": "不幸地"
};

const investigations = [
  {
    "caseId": "night-1-1",
    "nightNumber": 1,
    "batchNumber": 1,
    "publicTitle": "The Monkey Breakfast Disaster",
    "difficulty": "A2",
    "readingFocus": "Comparing a normal rule with an unexpected change.",
    "publicDocuments": [
      {
        "title": "Hotel Breakfast Notice",
        "text": "Breakfast is served from 7.00 a.m. to 10.00 a.m.\n\nGuests who arrive before 8.00 a.m. may have breakfast in the garden. After 8.00 a.m., breakfast is only available in the dining hall."
      },
      {
        "title": "A Message from the Manager",
        "text": "Good morning, everyone!\n\nA family of monkeys entered our garden at 7.30 a.m. and stole most of the food.\n\nWe immediately closed the garden for the rest of the morning. Everyone had to leave the garden and continue breakfast indoors."
      }
    ],
    "guestProfiles": [
      {
        "id": "wilson",
        "name": "Mrs Wilson",
        "portrait": "/hotel/art/guest-01.webp"
      },
      {
        "id": "brown",
        "name": "Mr Brown",
        "portrait": "/hotel/art/guest-02.webp"
      },
      {
        "id": "lily",
        "name": "Miss Lily",
        "portrait": "/hotel/art/guest-03.webp"
      }
    ],
    "guestStatements": {
      "wilson": "I had breakfast outside at seven this morning. I finished my toast and returned to my room twenty minutes later. There were far too many mosquitoes!",
      "brown": "I arrived fifteen minutes before eight. I enjoyed some pancakes in the garden while reading my favourite newspaper. It was a lovely morning.",
      "lily": "I really wanted to eat outside. Unfortunately, when I arrived at half past eight, I had to eat in the dining hall."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-01.webp",
      "theme": "Garden monkeys in bathrobes steal the hotel’s toast and pancakes."
    }
  },
  {
    "caseId": "night-2-1",
    "nightNumber": 2,
    "batchNumber": 1,
    "publicTitle": "The Great Pizza Problem",
    "difficulty": "A2",
    "readingFocus": "Understanding meal combinations and replacements.",
    "publicDocuments": [
      {
        "title": "Tonight’s Dinner Menu",
        "text": "SET A\nChicken pizza, mushroom soup and orange juice.\n\nSET B\nFish and chips, vegetable soup and apple juice.\n\nSET C\nCheese pizza, garlic bread and lemonade.\n\nEvery guest must choose one complete set.\n\nGuests cannot exchange food or drinks between sets."
      },
      {
        "title": "Kitchen Update",
        "text": "Our little kitchen dragon has accidentally burned all the garlic bread.\n\nFor tonight only, customers who order Set C will receive mushroom soup instead of garlic bread.\n\nAll other food and drinks will remain the same.\n\nNo extra dishes or drinks are being sold tonight."
      }
    ],
    "guestProfiles": [
      {
        "id": "harris",
        "name": "Mr Harris",
        "portrait": "/hotel/art/guest-04.webp"
      },
      {
        "id": "ruby",
        "name": "Miss Ruby",
        "portrait": "/hotel/art/guest-05.webp"
      },
      {
        "id": "ben",
        "name": "Mr Ben",
        "portrait": "/hotel/art/guest-06.webp"
      }
    ],
    "guestStatements": {
      "harris": "I ordered the meal with fish. I enjoyed the vegetable soup, but I gave my apple juice to my daughter after it was served.",
      "ruby": "I had cheese pizza for dinner. I was surprised to find soup beside my pizza because I was expecting some bread. My lemonade was lovely.",
      "ben": "I chose the pizza without chicken. The mushroom soup was delicious, but the orange juice that came with my meal was too sweet."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-02.webp",
      "theme": "A confused chef and a little dragon beside a smoking oven."
    }
  },
  {
    "caseId": "night-3-1",
    "nightNumber": 3,
    "batchNumber": 1,
    "publicTitle": "The Monkey Who Stopped the Bus",
    "difficulty": "A2+",
    "readingFocus": "Combining transport information with a sequence of events.",
    "publicDocuments": [
      {
        "title": "Hotel Transport Notice",
        "text": "All guests attending the Fireworks Festival must return to the hotel on one of our two coaches.\n\nThe blue coach will stop at the pier to collect more passengers.\n\nThe gold coach will travel directly from the festival grounds to the hotel.\n\nGuests cannot change coaches during the journey."
      },
      {
        "title": "Receptionist’s Log",
        "text": "What a ridiculous evening!\n\nThe gold coach arrived at the hotel shortly before the fireworks began.\n\nUnfortunately, a monkey climbed onto the windscreen of the blue coach at the pier and refused to move.\n\nBy the time the blue coach finally reached the hotel, the entire fireworks display was over."
      }
    ],
    "guestProfiles": [
      {
        "id": "oliver",
        "name": "Mr Oliver",
        "portrait": "/hotel/art/guest-07.webp"
      },
      {
        "id": "daisy",
        "name": "Mrs Daisy",
        "portrait": "/hotel/art/guest-08.webp"
      },
      {
        "id": "bella",
        "name": "Miss Bella",
        "portrait": "/hotel/art/guest-09.webp"
      }
    ],
    "guestStatements": {
      "oliver": "We had a rather unpleasant experience at the pier. Luckily, I still managed to film the last few fireworks live from the hotel lobby before the display ended.",
      "daisy": "Our driver did not stop anywhere during the journey. We arrived just in time for me to watch the entire fireworks display from the hotel lobby.",
      "bella": "We waited and waited for that silly animal to move. When we finally returned to the hotel, my friend showed me a recording of the fireworks on her phone."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-03.webp",
      "theme": "A monkey on the coach windscreen, a driver holding a banana and distant fireworks."
    }
  },
  {
    "caseId": "night-3-2",
    "nightNumber": 3,
    "batchNumber": 2,
    "publicTitle": "The Pets’ Midnight Party",
    "difficulty": "A2",
    "readingFocus": "Understanding categories and exceptions.",
    "publicDocuments": [
      {
        "title": "Pet Hotel Rules",
        "text": "All dogs stay in the Garden House.\n\nAll rabbits stay in the Carrot Cottage.\n\nOther animals stay in the Moon Room.\n\nHowever, any animal weighing less than two kilograms must stay in the Small Animal Room, whatever kind of animal it is."
      },
      {
        "title": "Tonight’s Pet Register",
        "text": "Animal — Weight\n\nCoco the dog — 1.5 kg\nSnowy the rabbit — 3 kg\nKing the tortoise — 12 kg\n\nAll three animals were placed in the correct rooms by our staff.\n\nNone of the animals changed rooms."
      }
    ],
    "guestProfiles": [
      {
        "id": "poppy",
        "name": "Mrs Poppy",
        "portrait": "/hotel/art/guest-10.webp"
      },
      {
        "id": "daniel",
        "name": "Mr Daniel",
        "portrait": "/hotel/art/guest-11.webp"
      },
      {
        "id": "ivy",
        "name": "Miss Ivy",
        "portrait": "/hotel/art/guest-12.webp"
      }
    ],
    "guestStatements": {
      "poppy": "Snowy was very excited when I visited her. She was staying in a little cottage with some other rabbits.",
      "daniel": "King is rather heavy, so carrying him was difficult. I finally found him sleeping peacefully in the Moon Room.",
      "ivy": "Coco is my little dog. I was pleased to see her running around with the other dogs in the Garden House when I visited her."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-04.webp",
      "theme": "A giant tortoise, a tiny dog in sunglasses and a rabbit at a pet hotel party."
    }
  },
  {
    "caseId": "night-4-1",
    "nightNumber": 4,
    "batchNumber": 1,
    "publicTitle": "The Magician’s Terrible Mistake",
    "difficulty": "A2+",
    "readingFocus": "Sequencing revised instructions.",
    "publicDocuments": [
      {
        "title": "The Magic Show Programme",
        "text": "Tonight's performance includes four tricks.\n\nThe Flying Umbrella\nThe Disappearing Chair\nThe Giant Goose\nThe Dancing Shoes\n\nThe tricks were originally planned in the order shown above."
      },
      {
        "title": "A Message from the Magician",
        "text": "My goose escaped from its cage just before the performance!\n\nI had to perform the Dancing Shoes before the Giant Goose.\n\nThe first two tricks were performed as planned.\n\nWe performed all four tricks exactly once."
      },
      {
        "title": "The Usher’s Note",
        "text": "During the show, guests could leave the theatre whenever they wanted.\n\nHowever, nobody was allowed to return after leaving.\n\nThere were no screens showing the performance outside the theatre."
      }
    ],
    "guestProfiles": [
      {
        "id": "rose",
        "name": "Mrs Rose",
        "portrait": "/hotel/art/guest-13.webp"
      },
      {
        "id": "leon",
        "name": "Mr Leon",
        "portrait": "/hotel/art/guest-14.webp"
      },
      {
        "id": "amy",
        "name": "Miss Amy",
        "portrait": "/hotel/art/guest-15.webp"
      }
    ],
    "guestStatements": {
      "rose": "I stayed for the floating umbrella and the disappearing chair. I left immediately after the second trick, so I missed the goose.",
      "leon": "I watched the first three tricks. I left immediately after the goose appeared because I wasn't interested in watching the dancing shoes.",
      "amy": "I arrived before the performance and stayed until the end. The shoes were very funny, but I enjoyed the final trick with the enormous bird even more."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-05.webp",
      "theme": "An embarrassed magician, an enormous goose and a floating volunteer."
    }
  },
  {
    "caseId": "night-5-1",
    "nightNumber": 5,
    "batchNumber": 1,
    "publicTitle": "The Royal Underpants",
    "difficulty": "A2+",
    "readingFocus": "Tracking objects through a label mix-up.",
    "publicDocuments": [
      {
        "title": "Laundry Collection List",
        "text": "The prince sent his golden underpants to the laundry in a red bag.\n\nA singer used a blue bag for her beautiful feather hat.\n\nA clown put his striped socks in a green bag.\n\nEach bag contained only one item or one pair of clothing."
      },
      {
        "title": "A Voice Message from the Laundry Worker",
        "text": "I washed everything and put all the clothes back into their original bags.\n\nThen I accidentally switched the room labels on the red and blue bags.\n\nThe green bag was fine.\n\nI am going to need a very long holiday after this!"
      },
      {
        "title": "The Porter’s Delivery Report",
        "text": "I delivered each bag to the room written on its label.\n\nThe guests opened the bags in their own rooms.\n\nThey did not exchange any bags or return any clothes before giving their statements."
      }
    ],
    "guestProfiles": [
      {
        "id": "lola",
        "name": "Lola the Singer",
        "portrait": "/hotel/art/guest-16.webp"
      },
      {
        "id": "ravi",
        "name": "Prince Ravi",
        "portrait": "/hotel/art/guest-17.webp"
      },
      {
        "id": "benny",
        "name": "Benny the Clown",
        "portrait": "/hotel/art/guest-18.webp"
      }
    ],
    "guestStatements": {
      "lola": "The first thing I pulled out of the bag delivered to my room was a pair of striped socks. They were much too big for me!",
      "ravi": "I was expecting my favourite golden underwear. Instead, I received a beautiful object with feathers that I could wear on my head.",
      "benny": "Both my feet are warm again! The laundry staff returned exactly what I had sent them."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-06.webp",
      "theme": "Royal golden underwear, a feather hat and striped socks in a hotel laundry."
    }
  },
  {
    "caseId": "night-5-2",
    "nightNumber": 5,
    "batchNumber": 2,
    "publicTitle": "The Wedding with 42 Flower Girls",
    "difficulty": "A2+ to low B1",
    "readingFocus": "Family relationships and exceptions.",
    "publicDocuments": [
      {
        "title": "Wedding Invitation",
        "text": "We are delighted to invite you to our wedding dinner!\n\nGuests bringing children will have dinner in the garden.\n\nAdults attending without children will have dinner in the ballroom.\n\nThe hotel staff will guide everyone to their tables."
      },
      {
        "title": "The Bride’s Final Message",
        "text": "There has been one important change.\n\nMy parents, brothers and sisters must have dinner in the ballroom, even if they bring their children.\n\nEveryone else should follow the instructions on the original invitation.\n\nPlease try not to bring any more flower girls. We already have forty-two!"
      },
      {
        "title": "The Dinner Report",
        "text": "Every guest ate at the table assigned by the hotel staff.\n\nA puppet show was performed in the garden.\n\nA dancing horse entertained the guests inside the ballroom.\n\nThe horse never entered the garden and could not be seen from there."
      }
    ],
    "guestProfiles": [
      {
        "id": "nadia",
        "name": "Nadia",
        "portrait": "/hotel/art/guest-19.webp"
      },
      {
        "id": "tina",
        "name": "Tina",
        "portrait": "/hotel/art/guest-20.webp"
      },
      {
        "id": "felix",
        "name": "Felix",
        "portrait": "/hotel/art/guest-21.webp"
      }
    ],
    "guestStatements": {
      "nadia": "My sister was the bride. I brought my twins to the wedding. We watched a horse dance beside our dinner table.",
      "tina": "The bride is my cousin. My little son came with me. We were both sitting at our dinner table when the horse danced right beside us.",
      "felix": "I am the bride's neighbour. My wife was busy, so I attended the wedding alone. I nearly dropped my soup when the horse appeared!"
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-07.webp",
      "theme": "Forty-two flower girls, a dancing horse in a bow tie and a bewildered bride."
    }
  },
  {
    "caseId": "night-6-1",
    "nightNumber": 6,
    "batchNumber": 1,
    "publicTitle": "The Talking Toilet Awards",
    "difficulty": "A2+ to low B1",
    "readingFocus": "Comparing results and interpreting prize conditions.",
    "publicDocuments": [
      {
        "title": "Invention Competition Rules",
        "text": "Each inventor entered one invention.\n\nThe judges selected one winner.\n\nThe winner could choose between a free weekend at the hotel and a year's supply of toilet paper.\n\nThe other two inventors each received a small silver duck.\n\nNo inventor could exchange a prize after collecting it."
      },
      {
        "title": "The Judges’ Report",
        "text": "The singing shower finished ahead of the dancing bath.\n\nHowever, neither of these inventions received more points than the talking toilet.\n\nThere were no ties and no other inventions in the competition.\n\nThe talking toilet thanked everyone for their support."
      },
      {
        "title": "Prize Desk Record",
        "text": "All three inventors collected their prizes in person.\n\nThe winner selected the free weekend at the hotel.\n\nBoth silver ducks were collected.\n\nThe large box of toilet paper remains in our office."
      }
    ],
    "guestProfiles": [
      {
        "id": "eddie",
        "name": "Eddie",
        "portrait": "/hotel/art/guest-22.webp"
      },
      {
        "id": "jon",
        "name": "Jon",
        "portrait": "/hotel/art/guest-23.webp"
      },
      {
        "id": "mei",
        "name": "Mei",
        "portrait": "/hotel/art/guest-24.webp"
      }
    ],
    "guestStatements": {
      "eddie": "I invented the singing shower. My invention received more points than the bath, but I still went home with a little silver bird.",
      "jon": "My dancing bath finished last. I was disappointed, but at least I received exactly the same prize as the inventor of the shower.",
      "mei": "I invented the talking toilet. I was delighted to win! I chose the toilet paper because I live just across the road from the hotel."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-08.webp",
      "theme": "A singing shower, dancing bathtub, smiling talking toilet and silver duck prizes."
    }
  },
  {
    "caseId": "night-7-1",
    "nightNumber": 7,
    "batchNumber": 1,
    "publicTitle": "The Ghost in the Lift",
    "difficulty": "A2+",
    "readingFocus": "Reading a floor guide and movement restrictions.",
    "publicDocuments": [
      {
        "title": "Hotel Floor Guide",
        "text": "Ground Floor — Reception and Restaurant\nFirst Floor — Swimming Pool and Changing Rooms\nSecond Floor — Library and Reading Room\nThird Floor — Cinema and Games Room\nFourth Floor — Rooftop Garden"
      },
      {
        "title": "Urgent Maintenance Notice",
        "text": "Our lift has developed a strange problem.\n\nIt currently stops only at the ground floor, the second floor and the fourth floor.\n\nGuests may still use the stairs to travel between any two neighbouring floors.\n\nThe lift is the only lift in the building."
      },
      {
        "title": "Message from the Night Manager",
        "text": "Everyone who went upstairs this evening started their journey at reception.\n\nThe lift problem continued throughout the entire evening.\n\nPlease ignore the ghost who keeps pressing all the buttons. We are dealing with him."
      }
    ],
    "guestProfiles": [
      {
        "id": "chan",
        "name": "Mrs Chan",
        "portrait": "/hotel/art/guest-25.webp"
      },
      {
        "id": "finn",
        "name": "Mr Finn",
        "portrait": "/hotel/art/guest-26.webp"
      },
      {
        "id": "alice",
        "name": "Miss Alice",
        "portrait": "/hotel/art/guest-27.webp"
      }
    ],
    "guestStatements": {
      "chan": "I took the lift from reception and got out at the library floor. Then I walked up one floor to watch a film.",
      "finn": "I wanted to play some games. I took the lift from reception and stepped straight into the corridor outside the games room. I never used the stairs.",
      "alice": "I took the lift all the way up to the rooftop garden. After looking at the flowers, I walked down one floor to visit the cinema."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-09.webp",
      "theme": "A cheerful ghost operates an antique lift full of luggage."
    }
  },
  {
    "caseId": "night-8-1",
    "nightNumber": 8,
    "batchNumber": 1,
    "publicTitle": "The Penguin’s Birthday Photograph",
    "difficulty": "Low B1",
    "readingFocus": "Distinguishing a programme from the actual arrangements.",
    "publicDocuments": [
      {
        "title": "Birthday Party Programme",
        "text": "The birthday celebration for Professor Pebbles, our famous hotel penguin, will begin at 6.00 p.m.\n\nGuests with red tickets will appear in the first group photograph.\n\nGuests with yellow tickets will appear in the second photograph.\n\nGuests with green tickets will appear in the final photograph.\n\nEach guest will appear in only one group photograph."
      },
      {
        "title": "The Photographer’s Message",
        "text": "The penguin fell asleep during the preparations.\n\nAs the guests holding green tickets needed to leave early, we photographed them first.\n\nThe red-ticket group was photographed immediately afterwards.\n\nEveryone else was photographed last."
      },
      {
        "title": "Party Organiser’s Report",
        "text": "Professor Pebbles wore his birthday crown during the first two photographs.\n\nHe threw the crown into the swimming pool before the final photograph.\n\nWe gave him a large pink hat for the final photograph instead.\n\nAll guests appeared in their correct groups."
      }
    ],
    "guestProfiles": [
      {
        "id": "sam",
        "name": "Mr Sam",
        "portrait": "/hotel/art/guest-28.webp"
      },
      {
        "id": "joy",
        "name": "Miss Joy",
        "portrait": "/hotel/art/guest-29.webp"
      },
      {
        "id": "mussa",
        "name": "Mr Mussa",
        "portrait": "/hotel/art/guest-30.webp"
      }
    ],
    "guestStatements": {
      "sam": "My ticket was yellow. I was in the last group. The penguin was still wearing his golden crown when our photograph was taken.",
      "joy": "I had a green ticket and had to leave early. Luckily, the photographer called our group before anyone else. The penguin looked lovely in his crown.",
      "mussa": "My ticket was red. Another group had already finished when we were called. The penguin was still wearing his birthday crown."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-10.webp",
      "theme": "A crowned birthday penguin with a fish-shaped cake and photographers."
    }
  },
  {
    "caseId": "night-8-2",
    "nightNumber": 8,
    "batchNumber": 2,
    "publicTitle": "The Invisible Man’s Parcel",
    "difficulty": "Low B1",
    "readingFocus": "Combining collection rules, identification and permission.",
    "publicDocuments": [
      {
        "title": "Parcel Collection Rules",
        "text": "Guests may collect their own parcels by showing their hotel room key.\n\nA guest collecting a parcel for another person must show two things:\n\nA written message from the parcel owner giving permission.\n\nThe collector's own hotel room key.\n\nA telephone call alone is not accepted as permission."
      },
      {
        "title": "Parcel Register",
        "text": "Room 201 — Mr Fox — A dancing lamp\nRoom 202 — Miss May — A rubber chicken\nRoom 203 — Mrs Green — A suitcase full of socks\n\nEach guest has a key to their own room.\n\nAll three parcels were collected this evening."
      },
      {
        "title": "Receptionist’s Report",
        "text": "Mr Fox and Mrs Green each collected their own parcels.\n\nA friend collected Miss May's parcel for her.\n\nI followed every collection rule carefully.\n\nNobody was allowed to collect a parcel without the required identification and permission."
      }
    ],
    "guestProfiles": [
      {
        "id": "green",
        "name": "Mrs Green",
        "portrait": "/hotel/art/guest-31.webp"
      },
      {
        "id": "fox",
        "name": "Mr Fox",
        "portrait": "/hotel/art/guest-32.webp"
      },
      {
        "id": "james",
        "name": "Mr James",
        "portrait": "/hotel/art/guest-33.webp"
      }
    ],
    "guestStatements": {
      "green": "I showed the receptionist my own room key. I did not need a letter from anyone because the suitcase belonged to me.",
      "fox": "The dancing lamp was mine. I collected it myself after showing the receptionist the key to Room 201.",
      "james": "Miss May asked me to collect her rubber chicken. I showed my hotel key and called her on my phone. I had no written message from her, but the receptionist still gave me the parcel."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-11.webp",
      "theme": "A floating hat, glasses, gloves and parcel near a receptionist holding a rubber chicken."
    }
  },
  {
    "caseId": "night-9-1",
    "nightNumber": 9,
    "batchNumber": 1,
    "publicTitle": "Who Ruined Mr Potato?",
    "difficulty": "Low B1",
    "readingFocus": "Evaluating witnesses, location and visibility.",
    "publicDocuments": [
      {
        "title": "The Midnight Times",
        "text": "A valuable potato sculpture disappeared from the hotel's exhibition room during a charity dinner.\n\nThe sculpture, known as Mr Potato, was wearing a diamond necklace and a pair of tiny golden shoes.\n\nThe hotel manager is particularly upset because the shoes were borrowed from a very fashionable hamster.\n\nSeveral guests claim that they saw the sculpture earlier that evening."
      },
      {
        "title": "Exhibition Room Guide",
        "text": "Visitors inside the exhibition room can see the sculpture directly.\n\nPeople standing in the main corridor can also see it through a large glass window.\n\nThe restaurant is on the opposite side of the building. The sculpture cannot be seen from anywhere inside the restaurant.\n\nThere are no cameras or screens showing the exhibition in the restaurant."
      },
      {
        "title": "Security Guard’s Report",
        "text": "At the beginning of dinner, we closed the heavy curtains over the exhibition window.\n\nThe curtains remained closed until the following morning.\n\nFor the first ten minutes after dinner began, visitors were still allowed to enter through the exhibition room door.\n\nAfter those ten minutes, everyone was asked to leave the exhibition room."
      }
    ],
    "guestProfiles": [
      {
        "id": "grace",
        "name": "Miss Grace",
        "portrait": "/hotel/art/guest-34.webp"
      },
      {
        "id": "jack",
        "name": "Mr Jack",
        "portrait": "/hotel/art/guest-35.webp"
      },
      {
        "id": "lin",
        "name": "Mrs Lin",
        "portrait": "/hotel/art/guest-36.webp"
      }
    ],
    "guestStatements": {
      "grace": "I stood in the corridor before dinner started. I had a clear view of the potato through the glass. I remember laughing at its tiny shoes.",
      "jack": "I stayed in the main corridor after dinner began. About five minutes later, I looked through the exhibition window and saw the diamond necklace on the potato.",
      "lin": "I entered the exhibition room just after dinner began. I looked at the sculpture for a few minutes and left before the security guard asked everyone to leave."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-12.webp",
      "theme": "A potato sculpture with golden shoes and a diamond necklace at a charity exhibition."
    }
  },
  {
    "caseId": "night-10-1",
    "nightNumber": 10,
    "batchNumber": 1,
    "publicTitle": "The Monster Convention",
    "difficulty": "Low B1",
    "readingFocus": "Combining a timetable, a change of venue and an identifying detail.",
    "publicDocuments": [
      {
        "title": "Original Convention Programme",
        "text": "FIRST SHOW\n\nMoon Hall — The Singing Skeletons\nSun Hall — The Dancing Trolls\n\nSECOND SHOW\n\nMoon Hall — The Dancing Trolls\nSun Hall — The Singing Skeletons\n\nEach visitor attended exactly one performance during one show."
      },
      {
        "title": "The Stage Manager’s Update",
        "text": "The trolls broke the floor in Sun Hall during practice!\n\nWe moved every performance originally planned for Sun Hall to the hotel swimming pool.\n\nThe performances in Moon Hall continued as planned.\n\nThe two shows took place in their original order."
      },
      {
        "title": "The Usher’s Report",
        "text": "Both performances during the first show ended with a shower of golden paper stars.\n\nOnly the first show had golden stars.\n\nEvery visitor attending the second show received a paper crown when entering.\n\nNo crowns were given to visitors attending the first show.\n\nGuests could not exchange their tickets or attend a different performance."
      }
    ],
    "guestProfiles": [
      {
        "id": "mae",
        "name": "Mae",
        "portrait": "/hotel/art/guest-37.webp"
      },
      {
        "id": "hugo",
        "name": "Hugo",
        "portrait": "/hotel/art/guest-38.webp"
      },
      {
        "id": "kit",
        "name": "Kit",
        "portrait": "/hotel/art/guest-39.webp"
      },
      {
        "id": "rosa",
        "name": "Rosa",
        "portrait": "/hotel/art/guest-40.webp"
      }
    ],
    "guestStatements": {
      "mae": "An usher gave me a paper crown when I entered. I watched the skeletons sing while sitting on a floating chair in the swimming pool.",
      "hugo": "I watched the trolls dancing inside Moon Hall. At the end of the performance, golden paper stars fell all around me.",
      "kit": "I watched the trolls in the swimming pool. When the golden stars fell, one landed right in my bowl of soup!",
      "rosa": "I received a crown at the entrance. During that same show, I watched the skeletons singing inside Moon Hall."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-13.webp",
      "theme": "Theatrical singing skeletons, dancing trolls and floating pool seats."
    }
  },
  {
    "caseId": "night-10-2",
    "nightNumber": 10,
    "batchNumber": 2,
    "publicTitle": "The Midnight Egg Hunt",
    "difficulty": "Low B1",
    "readingFocus": "Linking room, floor, ticket and the prize after a replacement.",
    "publicDocuments": [
      {
        "title": "The Treasure Hunt Rules",
        "text": "Each visitor found exactly one sealed magical egg.\n\nEvery egg hidden upstairs contained a silver ticket.\n\nEvery egg hidden downstairs contained a gold ticket.\n\nEach visitor exchanged their own ticket for exactly one prize.\n\nVisitors were not allowed to exchange eggs, tickets or prizes with anyone else."
      },
      {
        "title": "The Hotel Map",
        "text": "DOWNSTAIRS\n\nThe ballroom is beside the reception desk.\nThe kitchen is behind the restaurant.\n\nUPSTAIRS\n\nThe library is above the ballroom.\nThe gym is above the kitchen.\n\nAll the magical eggs were hidden in these four rooms."
      },
      {
        "title": "The Prize Desk Record",
        "text": "Normally, visitors with gold tickets receive a toy bat.\n\nVisitors with silver tickets receive a singing sock.\n\nUnfortunately, we ran out of toy bats before tonight's treasure hunt began.\n\nEvery visitor with a gold ticket received a rubber duck instead.\n\nThe prize for silver tickets remained unchanged."
      }
    ],
    "guestProfiles": [
      {
        "id": "zane",
        "name": "Zane",
        "portrait": "/hotel/art/guest-41.webp"
      },
      {
        "id": "priya",
        "name": "Priya",
        "portrait": "/hotel/art/guest-42.webp"
      },
      {
        "id": "adam",
        "name": "Adam",
        "portrait": "/hotel/art/guest-43.webp"
      },
      {
        "id": "june",
        "name": "June",
        "portrait": "/hotel/art/guest-44.webp"
      }
    ],
    "guestStatements": {
      "zane": "I found my egg under the piano in the ballroom. I took my ticket to the prize desk, where I received a sock that started singing on the way home.",
      "priya": "I discovered my egg behind a large book in the library. The staff gave me a singing sock. Unfortunately, it only knows one terrible song.",
      "adam": "I found my egg inside an empty cooking pot in the kitchen. I exchanged my ticket for a little rubber duck and took it straight to the bath.",
      "june": "My egg was hidden beneath a bench in the gym. I exchanged my ticket at the prize desk and received a yellow rubber duck."
    },
    "illustrationReferences": {
      "scene": "/hotel/art/case-14.webp",
      "theme": "Glowing eggs, a singing sock on stage and a rubber duck wearing a crown."
    }
  }
];

export const CASES = investigations.map(investigation => {
  const reading = [investigation.publicTitle, ...investigation.publicDocuments.map(d => d.title + ' ' + d.text), ...Object.values(investigation.guestStatements)].join(' ').toLowerCase();
  const words = new Set(reading.match(/[a-z]+/g));
  const vocabularySupport = Object.fromEntries(Object.entries(glossary).filter(([word]) => words.has(word)));
  return {...investigation, vocabularySupport};
});
