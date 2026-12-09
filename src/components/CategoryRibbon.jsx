import { CATEGORIES } from "../data/products";
import "./CategoryRibbon.css";

export default function CategoryRibbon({ onSelectCategory }) {
  return (
    <nav className="category-ribbon" aria-label="Product categories">
      <button onClick={() => onSelectCategory("all")}>All</button>

      {CATEGORIES.map((category) => (
        <button key={category} onClick={() => onSelectCategory(category)}>
          {category}
        </button>
      ))}
    </nav>
  );
}
