const BreakTypesEnums = [
  "Team Break",
  "Division Break",
  "Character Break",
  "Random Break",
];
const LiveBreakCategoriesAndSubCategories = {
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
    breakTypes: ["Random Break"],
    subCategory: ["Celebrity", "Culture"],
  },
  "Trading Cards": {
    breakTypes: ["Character Break", "Random Break"],
    subCategory: ["Pokemon", "Magic The Gathering"],
  },
};

//get all subcategories of all categories
const getAllSubCategories = () => {
  let subCategories = [];
  for (let category in LiveBreakCategoriesAndSubCategories) {
    subCategories.push(
      ...LiveBreakCategoriesAndSubCategories[category].subCategory
    );
  }
  return subCategories;
};

module.exports = {
  BreakTypesEnums,
  LiveBreakCategoriesAndSubCategories,
  getAllSubCategories,
};
