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

const LiveBreakCategoriesAndSubCategoriesMobileFormat = {
  categories: [
    {
      category: "Sports Cards",
      subCategory: [
        "Baseball",
        "Hockey",
        "Football",
        "Basketball",
        "Soccer",
        "F1",
      ],
      breakTypes: ["Team Break", "Division Break", "Random Break"],
    },
    {
      category: "Non-Sports Cards",
      subCategory: ["Celebrity", "Culture"],
      breakTypes: ["Random Break"],
    },
    {
      category: "Trading Cards",
      subCategory: ["Pokemon", "Magic The Gathering"],
      breakTypes: ["Character Break", "Random Break"],
    },
  ],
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
  LiveBreakCategoriesAndSubCategoriesMobileFormat,
};
