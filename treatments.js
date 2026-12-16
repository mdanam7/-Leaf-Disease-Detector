/**
 * Smart Care & Treatment Lookup for all 10 TomatoCare AI classes.
 * Keys match the model's exact output labels.
 */

export const DISEASE_TREATMENTS = {
  "Bacterial spot": {
    displayName: "Bacterial Spot",
    category: "Bacterial Infection",
    summary:
      "Caused by Xanthomonas bacteria, producing small, dark, water-soaked spots with yellow halos on leaves and scabby lesions on fruit.",
    immediateActions: [
      "Prune and discard heavily spotted lower leaves using sanitized shears.",
      "Apply a copper-based bactericide (or copper + mancozeb where approved) early in the outbreak.",
      "Avoid working among plants while foliage is wet to stop rapid spread."
    ],
    prevention: [
      "Water strictly at the soil base with drip irrigation instead of overhead sprinklers.",
      "Rotate out of tomatoes and peppers for 2–3 seasons and use certified disease-free seed.",
      "Mulch beneath plants to prevent rain-splashed soil bacteria from reaching leaves."
    ]
  },

  "Early blight": {
    displayName: "Early Blight",
    category: "Fungal Disease (Alternaria)",
    summary:
      "Caused by Alternaria solani, creating dark brown bullseye-like concentric rings on older lower leaves that gradually yellow and drop.",
    immediateActions: [
      "Remove infected lower leaves immediately and dispose of them away from compost piles.",
      "Spray affected foliage with copper fungicide, chlorothalonil, or bio-fungicides like Bacillus subtilis.",
      "Stake or cage plants to lift branches off damp soil."
    ],
    prevention: [
      "Maintain steady nitrogen and potassium nutrition so plants resist foliar stress.",
      "Apply 2–3 inches of organic straw mulch to block fungal spores in soil.",
      "Space plants widely to encourage brisk airflow and faster morning leaf drying."
    ]
  },

  "Late blight": {
    displayName: "Late Blight",
    category: "Oomycete (High Urgency)",
    summary:
      "Caused by Phytophthora infestans, forming large, irregular dark green-to-brown water-soaked patches with white fuzzy mold underneath during cool, wet weather.",
    immediateActions: [
      "Act immediately: remove and bag severely infected plants so spores do not blow to neighboring crops.",
      "Protect remaining healthy plants with targeted fungicides (copper, mancozeb, or specific oomycete sprays).",
      "Inspect nearby potato and tomato plants daily during humid, overcast spells."
    ],
    prevention: [
      "Avoid evening overhead watering and maximize row spacing for rapid leaf drying.",
      "Plant blight-resistant tomato varieties (e.g., Mountain Magic, Defiant, Iron Lady).",
      "Destroy volunteer potato and tomato sprouts early each spring."
    ]
  },

  "Leaf Mold": {
    displayName: "Leaf Mold",
    category: "Fungal Disease (Passalora fulva)",
    summary:
      "Thrives in high humidity and greenhouses, causing pale green or yellow patches on upper leaf surfaces and olive-green velvety mold beneath.",
    immediateActions: [
      "Increase ventilation immediately by opening greenhouse vents, doors, or running circulation fans.",
      "Remove and bag infected leaves carefully without shaking spores onto adjacent foliage.",
      "Treat with a labeled copper or potassium bicarbonate fungicide if humidity stays high."
    ],
    prevention: [
      "Keep relative humidity below 85% and avoid crowding plants inside tunnels or greenhouses.",
      "Water only in the morning so excess moisture evaporates before nightfall.",
      "Choose leaf-mold-resistant cultivars when growing in protected structures."
    ]
  },

  "Septoria leaf spot": {
    displayName: "Septoria Leaf Spot",
    category: "Fungal Disease (Septoria)",
    summary:
      "Produces numerous small circular spots with dark brown borders and tan-gray centers dotted with tiny black fruiting bodies, starting on bottom leaves.",
    immediateActions: [
      "Strip off spotted lower leaves up to the first healthy fruit cluster and discard them.",
      "Apply protective organic copper, sulfur, or chlorothalonil fungicide every 7–10 days during wet weather.",
      "Disinfect stakes, cages, and pruning tools with 70% alcohol or a mild bleach solution."
    ],
    prevention: [
      "Mulch heavily around the root zone to stop rain splash from transferring overwintered spores.",
      "Control nightshade weeds (horsenettle, black nightshade) that harbor the fungus.",
      "Practice a 3-year crop rotation away from solanaceous crops."
    ]
  },

  "Spider mites Two-spotted spider mite": {
    displayName: "Two-Spotted Spider Mite",
    category: "Pest Infestation",
    summary:
      "Tiny sap-sucking arachnids thriving in hot, dry conditions, causing fine yellow stippling on leaves, bronzing, and delicate webbing underneath.",
    immediateActions: [
      "Blast the undersides of leaves with a firm stream of water early in the day to dislodge mites.",
      "Apply insecticidal soap, horticultural oil, or cold-pressed neem oil thoroughly under leaves.",
      "For persistent outbreaks, release beneficial predatory mites (Phytoseiulus persimilis)."
    ],
    prevention: [
      "Keep plants evenly watered during heatwaves—drought-stressed tomatoes attract mites.",
      "Avoid broad-spectrum insecticides that wipe out natural mite predators.",
      "Rinse dusty garden foliage occasionally to discourage mite colonization."
    ]
  },

  "Target Spot": {
    displayName: "Target Spot",
    category: "Fungal Disease (Corynespora)",
    summary:
      "Caused by Corynespora cassiicola, creating small brown lesions that expand into target-shaped necrotic spots, leading to premature leaf drop.",
    immediateActions: [
      "Prune densely shaded lower shoots and remove visibly necrotic leaves.",
      "Apply recommended broad-spectrum fungicides (such as copper or azoxystrobin rotations) as needed.",
      "Reduce canopy wetness by adjusting irrigation timing to early morning."
    ],
    prevention: [
      "Space plants generously and prune suckers lightly to open the inner canopy to airflow.",
      "Clear all crop residue promptly after harvest to reduce overwintering inoculum.",
      "Rotate fields with non-host crops like corn, beans, or brassicas."
    ]
  },

  "Tomato Yellow Leaf Curl Virus": {
    displayName: "Tomato Yellow Leaf Curl Virus",
    category: "Viral Disease (Whitefly-Transmitted)",
    summary:
      "Transmitted by silverleaf whiteflies, causing upward curling of leaf margins, bright yellowing, stunted shoots, and sharp drops in flower/fruit set.",
    immediateActions: [
      "Uproot and bag severely infected young plants immediately—viral infections cannot be cured with sprays.",
      "Control whitefly vectors using yellow sticky traps, insecticidal soap, or neem oil on leaf undersides.",
      "Inspect surrounding plants closely for whitefly nymphs and early leaf cupping."
    ],
    prevention: [
      "Use fine insect-exclusion netting over seedlings and reflective silver mulch to deter whiteflies.",
      "Plant TYLCV-resistant tomato hybrids in regions with seasonal whitefly pressure.",
      "Remove weeds and old tomato debris between plantings to break the virus cycle."
    ]
  },

  "Tomato mosaic virus": {
    displayName: "Tomato Mosaic Virus",
    category: "Viral Disease (Contact-Transmitted)",
    summary:
      "Highly contagious virus causing light-and-dark green mottled mosaic patterns, fern-like leaf narrowing, and uneven fruit ripening.",
    immediateActions: [
      "Remove and destroy infected plants without placing them in home compost.",
      "Wash hands thoroughly with soap and water (or milk solution) before touching healthy plants.",
      "Sterilize pruning blades, stakes, and pots in 10% household bleach or trisodium phosphate."
    ],
    prevention: [
      "Avoid handling tomato plants after using tobacco products, which can carry mosaic viruses.",
      "Select ToMV-resistant tomato varieties and source heat-treated commercial seeds.",
      "Sanitize greenhouse benches and trays between every crop cycle."
    ]
  },

  "healthy": {
    displayName: "Healthy Leaf",
    category: "Optimal Foliage Health",
    summary:
      "No fungal lesions, bacterial spotting, viral mottling, or mite stippling detected. Leaf color and surface texture look vigorous and well-balanced.",
    immediateActions: [
      "Keep up your current watering and feeding routine—your foliage shows strong vigor.",
      "Continue inspecting leaf undersides once or twice a week for early signs of pests or spots.",
      "Prune low suckers gently as plants grow to maintain clean airflow around the stem."
    ],
    prevention: [
      "Water deeply at the base in the morning rather than wetting foliage in the evening.",
      "Maintain organic mulch around roots to stabilize soil moisture and block soil splash.",
      "Feed balanced tomato nutrients and calcium steadily as fruit clusters develop."
    ]
  }
};

/**
 * Resolves treatment metadata for a predicted class name, supporting exact
 * matches and graceful normalization if formatting varies slightly.
 */
export function getTreatmentInfo(diseaseName) {
  if (!diseaseName) {
    return DISEASE_TREATMENTS.healthy;
  }

  if (DISEASE_TREATMENTS[diseaseName]) {
    return DISEASE_TREATMENTS[diseaseName];
  }

  const normalized = String(diseaseName).trim().toLowerCase();
  const matchedKey = Object.keys(DISEASE_TREATMENTS).find(
    (key) => key.toLowerCase() === normalized
  );

  if (matchedKey) {
    return DISEASE_TREATMENTS[matchedKey];
  }

  // Fallback for unexpected class labels
  return {
    displayName: diseaseName,
    category: "Detected Condition",
    summary:
      "The model flagged potential stress or disease symptoms on this tomato leaf. Isolate heavily affected foliage and monitor nearby plants closely.",
    immediateActions: [
      "Prune severely discolored or spotted leaves with clean shears.",
      "Check leaf undersides for insects, webbing, or spore growth.",
      "Avoid overhead watering until the plant stabilizes."
    ],
    prevention: [
      "Improve spacing and airflow around tomato stems.",
      "Apply clean organic mulch beneath the plant canopy.",
      "Consult your local agricultural extension service if symptoms spread."
    ]
  };
}
