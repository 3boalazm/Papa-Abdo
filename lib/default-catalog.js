// Seed catalog used until the dashboard saves its first version.
export default {
 "settings": {
  "name": "بابا عبده",
  "tagline": "وجهتك لعالم اللحوم",
  "bio": "متخصصون في اللحوم المستوردة ومصنعاتها",
  "wa": "201008572062",
  "phones": [
   "01008572062",
   "01093513695"
  ],
  "b2bPhone": "01117766414",
  "city": "المحلة الكبرى",
  "address": "شارع سكة زفتى العمومي، أمام صيدلية فتحي الكاشوري، بجوار مسجد الروضة",
  "fee": 30,
  "freeOver": 1000,
  "pay": [
   "كاش عند الاستلام",
   "فودافون كاش",
   "إنستاباي"
  ],
  "ann": [
   "توصيل لحد باب البيت في أي مكان في المحلة الكبرى",
   "لحوم برازيلي متنضفة ومتفصّلة من المجزر",
   "توصيل ببلاش للطلبات فوق 1000 ج",
   "للطلب واتساب أو اتصال: 01008572062"
  ],
  "open": true,
  "closedMsg": "استلام الطلبات من الموقع متوقف مؤقتًا، تقدر تكلمنا واتساب",
  "fb": "https://www.facebook.com/profile.php?id=61584259801298",
  "boxes": [
   {
    "id": "s",
    "n": "بوكس صغير",
    "cap": 3,
    "off": 0.03
   },
   {
    "id": "m",
    "n": "بوكس العيلة",
    "cap": 5,
    "off": 0.05
   },
   {
    "id": "l",
    "n": "بوكس العزومة",
    "cap": 10,
    "off": 0.08
   }
  ]
 },
 "cats": [
  {
   "id": "meat",
   "n": "لحوم",
   "ic": "steak",
   "img": "steak",
   "ord": 1
  },
  {
   "id": "offal",
   "n": "كبدة وكوارع",
   "ic": "liver",
   "img": "liverbr",
   "ord": 2
  },
  {
   "id": "grill",
   "n": "مشويات ومصنعات",
   "ic": "sausage",
   "img": "koftam",
   "ord": 3
  },
  {
   "id": "chicken",
   "n": "فراخ",
   "ic": "chicken",
   "img": "m_pane",
   "ord": 4
  },
  {
   "id": "pastry",
   "n": "معجنات",
   "ic": "samosa",
   "img": "m_sambousa",
   "ord": 5
  }
 ],
 "products": [
  {
   "id": "shank",
   "n": "لحم موزة",
   "c": "meat",
   "p": 350,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "cook",
   "z": "raw",
   "im": [
    "shank",
    "m_shank"
   ],
   "d": "موزة طرية مليانة طعم، أحسن اختيار للطواجن والفتة والسلق على نار هادية.",
   "uses": [
    "طاجن",
    "فتة",
    "سلق",
    "شوربة"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 1
  },
  {
   "id": "steak",
   "n": "استيك",
   "c": "meat",
   "p": 350,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "grill",
   "z": "raw",
   "im": [
    "steak",
    "m_steak",
    "post_steak"
   ],
   "d": "استيك برازيلي متعرق، يتشوي على الجريل أو يتشوّح في الزبدة ويفضل محتفظ بعصارته.",
   "uses": [
    "جريل",
    "طاسة بالزبدة",
    "فرن"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": true,
   "ord": 2
  },
  {
   "id": "fillet",
   "n": "بفتيك",
   "c": "meat",
   "p": 350,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "fast",
   "z": "raw",
   "im": [
    "fillet",
    "m_fillet",
    "post_fillet"
   ],
   "d": "شرائح متقطعة جاهزة للبفتيك البانيه والشاورما والفاهيتا، من غير دهن ولا عصب.",
   "uses": [
    "بانيه",
    "شاورما",
    "فاهيتا"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 3
  },
  {
   "id": "cubes",
   "n": "لحم قطع",
   "c": "meat",
   "p": 320,
   "sale": 294.99,
   "saleEnd": null,
   "u": "kg",
   "t": "cook",
   "z": "raw",
   "im": [
    "cubes",
    "m_cubes"
   ],
   "d": "مكعبات لحم متنضفة وجاهزة، من الكيس للحلة على طول.",
   "uses": [
    "كباب حلة",
    "خضار",
    "فتة",
    "رز"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": true,
   "ord": 4
  },
  {
   "id": "mince",
   "n": "لحم مفروم",
   "c": "meat",
   "p": 310,
   "sale": 254.99,
   "saleEnd": null,
   "u": "kg",
   "t": "cook",
   "z": "raw",
   "im": [
    "mince",
    "m_mince",
    "post_mince"
   ],
   "d": "مفروم طازة للمحشي والمكرونة بشاميل والحواوشي والكفتة البيتي.",
   "uses": [
    "محشي",
    "بشاميل",
    "حواوشي",
    "كفتة"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": true,
   "ord": 5
  },
  {
   "id": "lamb",
   "n": "ضاني بلدي",
   "c": "meat",
   "p": 440,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "oven",
   "z": "raw",
   "im": [
    "lamb",
    "lamb2",
    "post_lamb",
    "post_leg"
   ],
   "d": "ضاني بلدي على حق، مخدوم صح، لأحلى صينية في الفرن أو مشاوي تشرفك في العزومات. الكمية محدودة.",
   "uses": [
    "صينية فرن",
    "مشاوي",
    "فتة",
    "عزومات"
   ],
   "cuts": [
    "ريش",
    "كتف",
    "فخدة"
   ],
   "flag": "",
   "stock": "low",
   "hidden": false,
   "featured": true,
   "ord": 6
  },
  {
   "id": "akawi",
   "n": "عكاوي",
   "c": "offal",
   "p": 200,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "cook",
   "z": "raw",
   "im": [
    "m_akawi"
   ],
   "d": "عكاوي للطواجن والشوربة، طعمها غني وتستاهل الصبر.",
   "uses": [
    "طاجن",
    "شوربة",
    "فتة"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 7
  },
  {
   "id": "kawareh",
   "n": "كوارع بلدي",
   "c": "offal",
   "p": 200,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "cook",
   "z": "raw",
   "im": [
    "kawareh",
    "m_kawareh",
    "post_kawareh"
   ],
   "d": "كوارع بلدي متنضفة بعناية، طعم زمان لشوربة الكوارع والفتة.",
   "uses": [
    "شوربة",
    "فتة",
    "سلق"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": true,
   "ord": 8
  },
  {
   "id": "kalawi",
   "n": "كلاوي",
   "c": "offal",
   "p": 200,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "fast",
   "z": "raw",
   "im": [
    "m_kalawi"
   ],
   "d": "كلاوي للتشويح بالفلفل والتوابل، وسندوتشات الكبدة والكلاوي.",
   "uses": [
    "تشويح",
    "سندوتشات"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 9
  },
  {
   "id": "liverbr",
   "n": "كبدة برازيلي",
   "c": "offal",
   "p": 200,
   "sale": 169.99,
   "saleEnd": null,
   "u": "kg",
   "t": "fast",
   "z": "raw",
   "im": [
    "liverbr",
    "m_liverbr"
   ],
   "d": "كبدة بقري برازيلي بتدوب، للإسكندراني على الصاج بالفلفل والتوم.",
   "uses": [
    "إسكندراني",
    "سندوتشات",
    "تشويح"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": true,
   "ord": 10
  },
  {
   "id": "liveram",
   "n": "كبدة أمريكي",
   "c": "offal",
   "p": 220,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "fast",
   "z": "raw",
   "im": [
    "m_liveram"
   ],
   "d": "كبدة أمريكي طرية، تتقطع شرائح أو تتعمل إسكندراني.",
   "uses": [
    "شرائح",
    "إسكندراني",
    "بانيه"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 11
  },
  {
   "id": "burger",
   "n": "برجر",
   "c": "grill",
   "p": 280,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "grill",
   "z": "fry",
   "im": [
    "m_burger"
   ],
   "d": "أقراص برجر لحم جاهزة للفحم أو الجريل أو الطاسة، عشا الأولاد في ربع ساعة.",
   "uses": [
    "جريل",
    "طاسة",
    "سندوتشات"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 12
  },
  {
   "id": "tarb",
   "n": "طرب",
   "c": "grill",
   "p": 300,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "grill",
   "z": "raw",
   "im": [
    "tarb",
    "m_tarb",
    "post_tarb"
   ],
   "d": "لفايف طرب جاهزة للشوي على الفحم، نجم أي عزومة مشويات.",
   "uses": [
    "فحم",
    "فرن"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": true,
   "ord": 13
  },
  {
   "id": "koftam",
   "n": "كفتة لحم",
   "c": "grill",
   "p": 280,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "grill",
   "z": "raw",
   "im": [
    "koftam",
    "m_koftam",
    "post_kofta"
   ],
   "d": "أصابع كفتة لحم متبلة وجوسي، على الفحم أو في الفرن أو الطاسة.",
   "uses": [
    "فحم",
    "فرن",
    "صينية",
    "طاسة"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": true,
   "ord": 14
  },
  {
   "id": "sausage",
   "n": "سجق",
   "c": "grill",
   "p": 220,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "fast",
   "z": "raw",
   "im": [
    "m_sausage"
   ],
   "d": "سجق شرقي متبل، للتشويح بالفلفل والطماطم أو السندوتشات.",
   "uses": [
    "تشويح",
    "سندوتشات",
    "بيتزا"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 15
  },
  {
   "id": "koftac",
   "n": "كفتة فراخ",
   "c": "chicken",
   "p": 220,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "grill",
   "z": "raw",
   "im": [
    "m_koftac"
   ],
   "d": "كفتة فراخ متبلة، أخف وأسرع، تتشوي أو تتحمر.",
   "uses": [
    "شوي",
    "فرن",
    "طاسة"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 16
  },
  {
   "id": "cookie",
   "n": "كوكي",
   "c": "chicken",
   "p": 250,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "fast",
   "z": "fry",
   "im": [
    "m_cookie"
   ],
   "d": "قطع كوكي مقرمشة جاهزة للقلي أو الإير فراير، والأطفال بيحبوها.",
   "uses": [
    "قلي",
    "إير فراير",
    "لانش بوكس"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 17
  },
  {
   "id": "pane",
   "n": "بانيه توابل شرقية",
   "c": "chicken",
   "p": 170,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "fast",
   "z": "fry",
   "im": [
    "m_pane"
   ],
   "d": "بانيه فراخ بتتبيلة توابل شرقية، من الفريزر للطاسة على طول.",
   "uses": [
    "قلي",
    "فرن",
    "سندوتشات"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": true,
   "ord": 18
  },
  {
   "id": "strips",
   "n": "استربس",
   "c": "chicken",
   "p": 220,
   "sale": null,
   "saleEnd": null,
   "u": "kg",
   "t": "fast",
   "z": "fry",
   "im": [
    "m_strips"
   ],
   "d": "استربس فراخ مقرمش للسندوتشات والوجبات السريعة.",
   "uses": [
    "قلي",
    "إير فراير",
    "سندوتشات"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 19
  },
  {
   "id": "sambousa",
   "n": "سمبوسة",
   "c": "pastry",
   "p": 35,
   "sale": null,
   "saleEnd": null,
   "u": "pk",
   "t": "fast",
   "z": "fry",
   "im": [
    "m_sambousa"
   ],
   "d": "سمبوسة جاهزة للقلي أو الإير فراير، سناك السهرة وسفرة رمضان.",
   "uses": [
    "قلي",
    "إير فراير"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 20
  },
  {
   "id": "gollash",
   "n": "جلاش",
   "c": "pastry",
   "p": 25,
   "sale": null,
   "saleEnd": null,
   "u": "pk",
   "t": "oven",
   "z": "dough",
   "im": [
    "m_gollash"
   ],
   "d": "رقائق جلاش لجلاش اللحمة والجبنة والحلويات.",
   "uses": [
    "جلاش لحمة",
    "جبنة",
    "حلويات"
   ],
   "cuts": [],
   "flag": "",
   "stock": "in",
   "hidden": false,
   "featured": false,
   "ord": 21
  }
 ],
 "bundles": [
  {
   "id": "b1",
   "n": "صينية المشكل الملكية",
   "d": "كبدة برازيلي وكفتة وسجق شرقي، الميكس اللي مبيختلفش عليه اتنين",
   "a": "rgba(224,40,31,.9)",
   "items": [
    [
     "liverbr",
     1
    ],
    [
     "koftam",
     1
    ],
    [
     "sausage",
     1
    ]
   ],
   "on": true
  },
  {
   "id": "b2",
   "n": "عزومة مشويات",
   "d": "للعيلة والصحاب على الفحم",
   "a": "rgba(255,140,60,.8)",
   "items": [
    [
     "koftam",
     1
    ],
    [
     "burger",
     1
    ],
    [
     "tarb",
     1
    ],
    [
     "koftac",
     1
    ]
   ],
   "on": true
  },
  {
   "id": "b3",
   "n": "طبيخ الأسبوع",
   "d": "أساسيات المطبخ لأسبوع كامل",
   "a": "rgba(255,205,87,.8)",
   "items": [
    [
     "cubes",
     1
    ],
    [
     "mince",
     1
    ],
    [
     "shank",
     1
    ]
   ],
   "on": true
  },
  {
   "id": "b4",
   "n": "أكلة الشتا",
   "d": "شوربة وفتة زي ما بتحبها",
   "a": "rgba(174,233,255,.7)",
   "items": [
    [
     "kawareh",
     1
    ],
    [
     "akawi",
     1
    ],
    [
     "cubes",
     0.5
    ]
   ],
   "on": true
  },
  {
   "id": "b5",
   "n": "سهرة وسناكس",
   "d": "للماتشات والسهرات وسفرة رمضان",
   "a": "rgba(90,198,240,.8)",
   "items": [
    [
     "sambousa",
     3
    ],
    [
     "gollash",
     2
    ],
    [
     "strips",
     1
    ],
    [
     "cookie",
     0.5
    ]
   ],
   "on": true
  },
  {
   "id": "b6",
   "n": "عشا فراخ سريع",
   "d": "من الفريزر للطاسة في ربع ساعة",
   "a": "rgba(255,170,90,.8)",
   "items": [
    [
     "pane",
     1
    ],
    [
     "strips",
     1
    ],
    [
     "koftac",
     1
    ]
   ],
   "on": true
  }
 ]
};
