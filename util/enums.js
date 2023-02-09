const BreakTypesEnums = {
  TeamBreak: "Team Break",
  DivisionBreak: "Division Break",
  CharacterBreak: "Character Break",
  RandomBreak: "Random Break",
};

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

const liveBreakPublicFields =
  "scheduledDateTime,title,category,breakType,description,isBuyIn,playbackUrl,streamKey,ingestServer,arn,isLive,soldItems,addedItems,createdAt,updatedAt,startTime,stopTime,image";
const saleItemLiveBreakPublicFields =
  "liveBreak.scheduledDateTime,liveBreak.title,liveBreak.category,liveBreak.breakType,liveBreak.description,liveBreak.isBuyIn,liveBreak.playbackUrl,liveBreak.streamKey,liveBreak.ingestServer,liveBreak.arn,liveBreak.isLive,liveBreak.soldItems,liveBreak.addedItems,liveBreak.createdAt,liveBreak.updatedAt,liveBreak.image";
const userPublicFields =
  "userInfo.firstName,userInfo.lastName,userInfo.email,userInfo.profilePicture,userInfo.username";
const saleItemPublicFields =
  "team,itemName,price,itemCategory,description,quantity,available,createdAt,updatedAt,image";
const teamPublicFields =
  "longTeamName,teamName,fullTeamName,logoImage,category,division,updatedAt,createdAt";
const saleItemTeamPublicFields =
  "team.longTeamName,team.teamName,team.fullTeamName,team.logoImage,team.category,team.division,team.updatedAt,team.createdAt";
const saleItemDivisionPublicFields =
  "division.name,division.lowerCasedName,division.updatedAt,division.createdAt";
const chatPublicFields =
  "message,messageType,profilePicture,username,createdAt,userId";

module.exports = {
  BreakTypesEnums,
  LiveBreakCategoriesAndSubCategories,
  getAllSubCategories,
  LiveBreakCategoriesWithBreakTypesMobileFormat,
  brainTreeErrorMessages,
  liveBreakPublicFields,
  userPublicFields,
  saleItemPublicFields,
  saleItemLiveBreakPublicFields,
  teamPublicFields,
  saleItemTeamPublicFields,
  chatPublicFields,
  saleItemDivisionPublicFields,
};
