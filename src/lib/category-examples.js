// Accepted-waste examples are derived from the backend category name/description.
// The category schema does not store an examples field, so these hints stay
// generic for each material type and never replace category data from the API.
const EXAMPLE_RULES = [
  {
    pattern: /\b(e-waste|electronic|electronics|electrical|appliances?|gadgets?)\b/i,
    examples: [
      "Old phones, chargers and cables",
      "Small household appliances",
      "Keyboards, mice and accessories",
      "Circuit boards and adapters",
    ],
  },
  {
    pattern: /\b(batter(y|ies)|accumulators?)\b/i,
    examples: [
      "Used household batteries",
      "Rechargeable batteries",
      "Button cell batteries",
      "Laptop and phone battery packs",
    ],
  },
  {
    pattern: /\b(textile|textiles|cloth|clothes|clothing|fabric|garments?)\b/i,
    examples: [
      "Clean clothing and uniforms",
      "Bedding, towels and curtains",
      "Fabric scraps and offcuts",
      "Clean shoes and bags",
    ],
  },
  {
    pattern: /\b(plastic|plastics)\b/i,
    examples: [
      "Plastic bottles and containers",
      "Clean plastic packaging and bags",
      "Plastic caps and lids",
      "Rigid plastic household items",
    ],
  },
  {
    pattern: /\b(paper|cardboard|cartons?|newspapers?|magazines?)\b/i,
    examples: [
      "Newspapers, magazines and office paper",
      "Cardboard boxes and paper packaging",
      "Paper bags and envelopes",
      "Clean, dry food and drink cartons",
    ],
  },
  {
    pattern: /\bglass\b/i,
    examples: [
      "Glass bottles and jars",
      "Clean glass food containers",
      "Intact glassware and drinkware",
      "Empty cosmetic glass bottles",
    ],
  },
  {
    pattern: /\b(metal|metals|aluminium|aluminum|tin|steel|iron|copper|scrap)\b/i,
    examples: [
      "Aluminium drink cans",
      "Tin and steel food cans",
      "Clean metal lids and foil",
      "Small metal household items",
    ],
  },
  {
    pattern: /\b(organic|food|kitchen|compost|biodegradable|garden|green waste)\b/i,
    examples: [
      "Fruit and vegetable scraps",
      "Food leftovers and peels",
      "Garden trimmings and leaves",
      "Paper tea bags and coffee grounds",
    ],
  },
  {
    pattern: /\b(tyre|tyres|tire|tires|rubber)\b/i,
    examples: [
      "Used tyres",
      "Rubber offcuts and mats",
      "Rubber hoses and seals",
      "Rubber toys and small items",
    ],
  },
  {
    pattern: /\b(wood|timber|pallets?)\b/i,
    examples: [
      "Untreated wood offcuts",
      "Wooden pallets and crates",
      "Timber boards and planks",
      "Clean wooden furniture parts",
    ],
  },
  {
    pattern: /\b(construction|demolition|debris|rubble|masonry)\b/i,
    examples: [
      "Broken bricks and concrete",
      "Tiles and ceramic offcuts",
      "Small renovation debris",
      "Clean rubble in bags or boxes",
    ],
  },
  {
    pattern: /\b(hazardous|chemical|chemicals|paint|solvent)\b/i,
    examples: [
      "Leftover household paint",
      "Solvents and thinners",
      "Garden chemicals and pesticides",
      "Sealed containers of chemicals",
    ],
  },
  {
    pattern: /\b(medical|clinical|pharmaceutical)\b/i,
    examples: [
      "Expired medicines",
      "Used medical consumables",
      "Clinical waste in sealed containers",
      "Medical packaging and supplies",
    ],
  },
  {
    pattern: /\b(cooking oil|used oil|motor oil|lubricant)\b/i,
    examples: [
      "Used cooking oil in sealed bottles",
      "Motor and lubricant oil",
      "Oil filters and absorbent pads",
      "Empty oil containers",
    ],
  },
  {
    pattern: /\b(foam|styrofoam)\b/i,
    examples: [
      "Clean foam packaging",
      "Styrofoam boxes and trays",
      "Foam inserts and loose fill",
      "Rigid foam offcuts",
    ],
  },
  {
    pattern: /\b(ceramic|ceramics|pottery)\b/i,
    examples: [
      "Broken ceramic plates and mugs",
      "Ceramic tiles and offcuts",
      "Pottery and clay items",
      "Ceramic plant pots",
    ],
  },
  {
    pattern: /\b(leather|footwear|shoes?)\b/i,
    examples: [
      "Old leather bags and belts",
      "Clean shoes and sandals",
      "Leather offcuts and scraps",
      "Leather jackets and accessories",
    ],
  },
  {
    pattern: /\b(dry (recyclables?|waste)|mixed recyclables?|recyclables?)\b/i,
    examples: [
      "Clean paper and cardboard",
      "Rinsed plastic bottles and containers",
      "Empty glass jars and bottles",
      "Clean aluminium and tin cans",
    ],
  },
  {
    pattern: /\b(general waste|non[- ]?recyclable|residual|mixed waste)\b/i,
    examples: [
      "Non-recyclable household waste",
      "Soiled or unrecyclable packaging",
      "Broken mixed-material items",
      "Bagged residual waste",
    ],
  },
];

export function getAcceptedWasteExamples(category) {
  if (!category) return [];

  const text = `${category.name || ""} ${category.description || ""}`.trim();
  const examples = [];

  for (const rule of EXAMPLE_RULES) {
    if (!rule.pattern.test(text)) continue;

    for (const example of rule.examples) {
      if (examples.length >= 4) break;
      if (!examples.includes(example)) examples.push(example);
    }

    if (examples.length >= 4) break;
  }

  if (examples.length > 0) return examples;

  const name = String(category.name || "waste").trim() || "waste";
  return [
    `Clean, sorted ${name} items`,
    `Household or business ${name} accepted for collection`,
    `Clean and separate ${name} in reusable bags or containers`,
  ];
}
