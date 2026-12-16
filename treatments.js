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

};
