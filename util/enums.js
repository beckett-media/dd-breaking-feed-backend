const BreakTypesEnums = {
  TeamBreak: "Team Break",
  DivisionBreak: "Division Break",
  CharacterBreak: "Character Break",
  RandomBreak: "Random Break",
}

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

const LiveBreakCategoriesWithBreakTypesMobileFormat = {
  categories: [
    {
      category: "Sports Cards",
      breakTypes: ["Team Break", "Division Break", "Random Break"],
    },
    {
      category: "Non-Sports Cards",
      breakTypes: ["Random Break"],
    },
    {
      category: "Trading Cards",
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

const brainTreeErrorMessages = {
  93107: "Already added payment method using this card.",
  93108: "Please try again, or your card is expired",
  93117: "This payment method is not longer supported anymore.",
};

module.exports = {
  BreakTypesEnums,
  LiveBreakCategoriesAndSubCategories,
  getAllSubCategories,
  LiveBreakCategoriesWithBreakTypesMobileFormat,
  brainTreeErrorMessages,
};
