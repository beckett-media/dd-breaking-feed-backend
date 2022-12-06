module.exports = {
  BreakTypesEnums: [
    "Team Break",
    "Division Break",
    "Character Break",
    "Random Break",
  ],
  LiveBreakCategoriesAndSubCategories: {
    "Sports Cards": {
      breakTypes: ["Team Break", "Division Break", "Random Break"],
      subCategory: [
        "Baseball",
        "Hockey",
        "Football",
        "Basketball",
        "Soccer",
        "F1",
      ],
    },
    "Non-Sports Cards": {
      breakTypes: [],
      subCategory: ["Celebrity", "Culture"],
    },
    "Trading Cards": {
      breakTypes: ["Character Break", "Random Break"],
      subCategory: ["Pokemon", "Magic The Gathering"],
    },
  },
};
