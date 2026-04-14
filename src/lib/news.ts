export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  image: string;
  author: string;
  category: string;
  timestamp: string;
}

export const getCategoryColor = (category: string) => {
  switch (category) {
    case "transfer":
      return "bg-green-600 text-white";
    case "faction":
      return "bg-blue-600 text-white";
    case "event":
      return "bg-purple-600 text-white";
    case "general":
      return "bg-gray-600 text-white";
    default:
      return "bg-gray-600 text-white";
  }
};

export const getCategoryLabel = (category: string) => {
  switch (category) {
    case "transfer":
      return "Transfer";
    case "faction":
      return "Fraksi";
    case "event":
      return "Event";
    case "general":
      return "Umum";
    default:
      return category;
  }
};
